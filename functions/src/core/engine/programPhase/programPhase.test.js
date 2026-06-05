import { buildEngineProgramPhaseState } from './programPhase';

describe('engine program phase state', () => {
  it('resolves active program phase for the engine day', () => {
    const state = buildEngineProgramPhaseState({
      todayKey: '2026-05-15',
      programPhases: [
        {
          phaseType: 'cut',
          status: 'active',
          startDayKey: '2026-01-01',
          endDayKey: '2026-04-30',
        },
        {
          phaseType: 'maintenance',
          status: 'active',
          startDayKey: '2026-05-01',
          endDayKey: '',
        },
      ],
    });

    expect(state.hasActivePhase).toBe(true);
    expect(state.active).toMatchObject({
      phaseType: 'maintenance',
      startDayKey: '2026-05-01',
    });
    expect(state.phases).toHaveLength(2);
  });
});
