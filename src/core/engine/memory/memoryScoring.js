import {
  clampEvidenceScore,
  getDataQualityLabelFromScore,
  normalizeBrainConfidence,
} from '../evidence/evidenceScoring.js';
import { BRAIN_MEMORY_STATUSES } from './memoryTypes.js';

function round(value, digits = 0) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  const factor = 10 ** digits;
  return Math.round(numeric * factor) / factor;
}

export function buildMemoryDataQuality({
  totalDays = 0,
  loggedDays = 0,
  coverage = 0,
  distinctWeeks = 0,
  targetChangeCount = 0,
  phaseChangeCount = 0,
} = {}) {
  const safeTotalDays = Math.max(Math.round(Number(totalDays || 0)), 0);
  const safeLoggedDays = Math.max(Math.round(Number(loggedDays || 0)), 0);
  const safeCoverage = Math.min(Math.max(Number(coverage || 0), 0), 100);
  const safeWeeks = Math.max(Math.round(Number(distinctWeeks || 0)), 0);
  const safeTargetChanges = Math.max(Math.round(Number(targetChangeCount || 0)), 0);
  const safePhaseChanges = Math.max(Math.round(Number(phaseChangeCount || 0)), 0);
  const reasons = [];

  if (safeTotalDays < 7) reasons.push('memory_window_too_short');
  if (safeLoggedDays < 5) reasons.push('memory_logged_day_volume_low');
  if (safeCoverage < 40) reasons.push('memory_logging_coverage_low');
  else if (safeCoverage < 60) reasons.push('memory_logging_coverage_limited');
  if (safeWeeks < 2) reasons.push('memory_independent_week_count_low');
  if (safeTargetChanges > 0) reasons.push('memory_target_changed_within_window');
  if (safePhaseChanges > 0) reasons.push('memory_program_phase_changed_within_window');

  const coverageScore = safeCoverage * 0.45;
  const loggedVolumeScore = Math.min(safeLoggedDays / 14, 1) * 25;
  const weekScore = Math.min(safeWeeks / 3, 1) * 20;
  const stabilityScore = Math.max(10 - safeTargetChanges * 4 - safePhaseChanges * 6, 0);
  let score = clampEvidenceScore(coverageScore + loggedVolumeScore + weekScore + stabilityScore, 0);

  if (safeTotalDays < 7) score = Math.min(score, 25);
  if (safeCoverage < 40) score = Math.min(score, 35);
  if (safeWeeks < 2) score = Math.min(score, 45);

  return {
    label: getDataQualityLabelFromScore(score),
    score: round(score),
    coverage: round(safeCoverage),
    totalDays: safeTotalDays,
    loggedDays: safeLoggedDays,
    distinctWeeks: safeWeeks,
    targetChangeCount: safeTargetChanges,
    phaseChangeCount: safePhaseChanges,
    canJudgeFoodPatterns: Boolean(
      safeTotalDays >= 7 &&
      safeLoggedDays >= 7 &&
      safeCoverage >= 60 &&
      safeWeeks >= 2
    ),
    canJudgeLoggingPattern: Boolean(safeTotalDays >= 7),
    reasons: Array.from(new Set(reasons)),
  };
}

export function scoreMemoryPattern({
  occurrences = 0,
  eligibleOccurrences = 0,
  distinctWeeks = 0,
  dataQualityScore = 0,
  recentSupporting = 0,
  recentEligible = 0,
  requiredOccurrences = 3,
  requiredWeeks = 2,
  requiredRate = 30,
  classification = 'risk',
} = {}) {
  const safeOccurrences = Math.max(Number(occurrences || 0), 0);
  const safeEligible = Math.max(Number(eligibleOccurrences || 0), 0);
  const safeWeeks = Math.max(Number(distinctWeeks || 0), 0);
  const occurrenceRate = safeEligible > 0 ? (safeOccurrences / safeEligible) * 100 : 0;
  const recentRate = recentEligible > 0 ? (recentSupporting / recentEligible) * 100 : null;
  const volumeScore = Math.min(safeOccurrences / Math.max(requiredOccurrences, 1), 1) * 20;
  const weekScore = Math.min(safeWeeks / Math.max(requiredWeeks, 1), 1) * 20;
  const rateScore = Math.min(occurrenceRate, 100) * 0.3;
  const qualityScore = clampEvidenceScore(dataQualityScore, 0) * 0.3;
  let confidenceScore = qualityScore + volumeScore + weekScore + rateScore;
  const reasons = [];

  const recentContradictionRate = recentRate === null ? 0 : 100 - recentRate;
  if (recentEligible >= 3 && recentRate !== null && recentRate <= 25 && safeOccurrences >= requiredOccurrences) {
    confidenceScore -= 20;
    reasons.push('memory_recent_evidence_contradicts_pattern');
  } else if (recentEligible >= 3 && recentRate !== null && recentRate >= 75) {
    confidenceScore += 5;
    reasons.push('memory_recent_evidence_supports_pattern');
  }

  confidenceScore = clampEvidenceScore(confidenceScore, 0);

  let status = BRAIN_MEMORY_STATUSES.insufficient;
  if (
    safeOccurrences >= requiredOccurrences &&
    safeWeeks >= requiredWeeks &&
    occurrenceRate >= requiredRate &&
    confidenceScore >= 55
  ) {
    status = BRAIN_MEMORY_STATUSES.active;
  } else if (safeOccurrences >= 2 && confidenceScore >= 30) {
    status = BRAIN_MEMORY_STATUSES.emerging;
  }

  if (
    safeOccurrences >= requiredOccurrences &&
    recentEligible >= 3 &&
    recentRate !== null &&
    recentRate <= 25
  ) {
    status = BRAIN_MEMORY_STATUSES.resolved;
  }

  let direction = 'stable';
  if (recentRate !== null && Math.abs(recentRate - occurrenceRate) >= 20) {
    if (classification === 'risk') {
      direction = recentRate < occurrenceRate ? 'improving' : 'worsening';
    } else if (classification === 'strength') {
      direction = recentRate < occurrenceRate ? 'weakening' : 'strengthening';
    }
  }

  return {
    occurrenceRate: round(occurrenceRate, 1),
    recentRate: recentRate === null ? null : round(recentRate, 1),
    recentContradictionRate: round(recentContradictionRate, 1),
    confidenceScore: round(confidenceScore),
    confidence: normalizeBrainConfidence(confidenceScore, 'none'),
    status,
    direction,
    reasons,
  };
}
