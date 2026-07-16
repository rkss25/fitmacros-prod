import { describe, expect, it } from 'vitest';
import { assertBrainScenario, runBrainScenario } from './brainScenarioAssertions.js';
import { brainScenarioCatalog, brainScenarioMetadata, getBrainScenarioById } from './brainScenarioFixtures.js';

describe('Brain v2 scenario regression suite', () => {
  it('keeps the named scenario catalog stable and discoverable', () => {
    const ids = brainScenarioCatalog.map((scenario) => scenario.scenarioId);
    const uniqueIds = new Set(ids);

    expect(brainScenarioMetadata.scenarioCount).toBe(22);
    expect(uniqueIds.size).toBe(ids.length);
    expect(getBrainScenarioById('cut_low_logging_should_not_adjust_target')).toBeTruthy();
    expect(ids).toEqual([
      'cut_low_logging_should_not_adjust_target',
      'cut_strong_adherence_flat_weight_plateau_watch',
      'cut_over_target_but_still_below_tdee',
      'gain_underfueling_with_high_protein',
      'maintenance_high_variance_stable_average',
      'weekend_overshoot_good_weekdays',
      'manual_target_differs_from_recommended_but_safe',
      'manual_target_below_floor_fix_target_first',
      'protein_crowding_do_not_recommend_more_protein',
      'fat_crowding_recommend_leaner_finish',
      'carb_floor_low_carb_cut_warning',
      'target_changed_mid_range_uses_daily_snapshots',
      'active_program_phase_cut_expected_down_but_actual_up',
      'active_program_phase_gain_expected_up_but_actual_down',
      'observed_tdee_low_logging_stays_unavailable',
      'observed_tdee_stable_weight_matches_execution',
      'observed_tdee_target_change_reduces_confidence',
      'memory_repeated_weekend_drift_becomes_active',
      'memory_low_logging_separates_missing_data_from_food_behavior',
      'memory_recent_improvement_resolves_old_overshoot_pattern',
      'memory_fat_crowding_guides_today_lean_recovery',
      'projection_aggressive_timeline_flags_realism',
    ]);
  });

  brainScenarioCatalog.forEach((scenario) => {
    it(`${scenario.scenarioId}: ${scenario.description}`, () => {
      const result = runBrainScenario(scenario);

      assertBrainScenario(scenario, result);
    });
  });
});
