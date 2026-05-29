import { describe, expect, it } from 'vitest';
import {
  buildEngineBrainContext,
  buildEngineProgramPhaseContext,
  buildEngineTargetContext,
} from './engineContext';

describe('engine brain context contract', () => {
  it('builds stable range, target, and program phase context', () => {
    const context = buildEngineBrainContext({
      behavior: {
        rangeContext: {
          startDate: '2026-05-01',
          endDate: '2026-05-07',
          requestedStartDate: '2026-05-01',
          requestedEndDate: '2026-05-07',
          totalDays: 7,
          loggedDays: 5,
          skippedDays: 2,
          coverage: 71,
          confidence: 'high',
          rangeLabel: 'May 1–May 7',
          targetSnapshotCoveragePercent: 80,
        },
      },
      targets: {
        active: {
          kcal: 2100,
          proteinG: 160,
          carbsG: 220,
          fatG: 70,
          goal: 'cut',
          source: 'user_override',
          effectiveFromDayKey: '2026-05-01',
        },
        recommended: {
          kcal: 2200,
          proteinG: 165,
          carbsG: 230,
          fatG: 70,
          goal: 'cut',
        },
      },
      programPhase: {
        active: {
          phaseId: 'phase-1',
          phaseType: 'cut',
          status: 'active',
          startDayKey: '2026-05-01',
          endDayKey: '',
          targetId: 'target-1',
        },
        hasActivePhase: true,
      },
      todayKey: '2026-05-07',
    });

    expect(context.range).toMatchObject({
      totalDays: 7,
      loggedDays: 5,
      skippedDays: 2,
      confidence: 'high',
    });
    expect(context.target).toMatchObject({
      hasActiveTarget: true,
      hasRecommendedTarget: true,
      hasHistoricalSnapshots: true,
      resolutionStrategy: 'daily_snapshot_with_active_fallback',
      effectiveFromDayKey: '2026-05-01',
    });
    expect(context.programPhase).toMatchObject({
      hasActivePhase: true,
      phaseType: 'cut',
      phaseLabel: 'cut',
      expectedEnergyState: 'deficit',
      expectedWeightTrend: 'down',
      durationDaysSoFar: 7,
      confidence: 'high',
    });
  });

  it('keeps safe defaults when no target or phase exists', () => {
    const targetContext = buildEngineTargetContext();
    const phaseContext = buildEngineProgramPhaseContext({ todayKey: '2026-05-07' });

    expect(targetContext).toMatchObject({
      active: null,
      recommended: null,
      hasActiveTarget: false,
      hasHistoricalSnapshots: false,
      resolutionStrategy: 'active_target_fallback',
    });
    expect(phaseContext).toMatchObject({
      active: null,
      hasActivePhase: false,
      confidence: 'none',
      durationDaysSoFar: 0,
      expectedEnergyState: '',
      expectedWeightTrend: '',
    });
  });
});
