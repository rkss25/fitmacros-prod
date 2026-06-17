import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockState = {
  activeTarget: null,
  targetLoading: false,
  targetSaving: false,
  targetError: '',
};

function useTargetStore(selector) {
  return selector(mockState);
}

useTargetStore.getState = () => mockState;

vi.mock('./targetStore', () => ({
  useTargetStore,
}));

import { buildSelectedEngineTargetState, selectEngineTargetState } from './targetStore.selectors';

describe('targetStore.selectors', () => {
  beforeEach(() => {
    mockState.activeTarget = null;
    mockState.targetLoading = false;
    mockState.targetSaving = false;
    mockState.targetError = '';
  });

  it('builds engine target state from supplied profile and active target', () => {
    const result = buildSelectedEngineTargetState(
      { sex: 'male', currentWeightKg: 80, goal: 'cut' },
      { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 }
    );

    expect(result.active.kcal).toBe(2200);
    expect(result.recommended).toBeTruthy();
    expect(result.alignment).toBeTruthy();
  });


  it('keeps persisted active target separate from derived recommendation state', () => {
    const result = buildSelectedEngineTargetState(
      { sex: 'male', currentWeightKg: 80, goal: 'cut' },
      { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 }
    );

    expect(result.active.kcal).toBe(2200);
    expect(result.recommended).toBeTruthy();
    expect(result.recommended).not.toBe(result.active);
  });

  it('selects engine target state from the live store', () => {
    mockState.activeTarget = { kcal: 2100, proteinG: 150, carbsG: 200, fatG: 65 };

    const result = selectEngineTargetState({ sex: 'female', currentWeightKg: 65, goal: 'maintain' });

    expect(result.active.kcal).toBe(2100);
    expect(result.recommended).toBeTruthy();
  });
});
