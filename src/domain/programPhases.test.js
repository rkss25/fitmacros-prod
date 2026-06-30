import {
  PROGRAM_PHASE_TYPES,
  buildProgramPhaseFromTarget,
  normalizeProgramPhase,
  resolveProgramPhaseForDay,
  sanitizeProgramPhaseForWrite,
  sortProgramPhases,
} from './programPhases';

describe('program phases domain', () => {
  it('normalizes a valid program phase', () => {
    expect(
      normalizeProgramPhase({
        id: 'phase-1',
        phaseType: 'bulking',
        status: 'active',
        startDayKey: '2026-05-01',
        endDayKey: '',
        targetWeightKg: '86.2',
        targetRateKgPerWeek: '0.25',
        calorieStrategy: 'small surplus',
        notes: 'lean gain',
        targetId: 'target-1',
      })
    ).toMatchObject({
      id: 'phase-1',
      phaseId: 'phase-1',
      phaseType: PROGRAM_PHASE_TYPES.GAIN,
      status: 'active',
      startDayKey: '2026-05-01',
      endDayKey: '',
      targetWeightKg: 86.2,
      targetRateKgPerWeek: 0.25,
      targetId: 'target-1',
    });
  });

  it('rejects invalid dates and invalid ranges', () => {
    expect(normalizeProgramPhase({ phaseType: 'cut', startDayKey: 'today' })).toBeNull();
    expect(
      normalizeProgramPhase({
        phaseType: 'cut',
        startDayKey: '2026-05-10',
        endDayKey: '2026-05-01',
      })
    ).toBeNull();
  });

  it('sanitizes write payloads to the persisted shape', () => {
    expect(
      sanitizeProgramPhaseForWrite({
        phaseType: 'cutting',
        status: 'active',
        startDayKey: '2026-05-01',
        targetWeightKg: 78,
        ignored: true,
      })
    ).toEqual({
      phaseType: 'cut',
      status: 'active',
      startDayKey: '2026-05-01',
      endDayKey: '',
      targetWeightKg: 78,
      targetRateKgPerWeek: 0,
      calorieStrategy: '',
      notes: '',
      targetId: '',
    });
  });

  it('sorts newest first and resolves the active phase for a day', () => {
    const phases = sortProgramPhases([
      { phaseType: 'cut', status: 'active', startDayKey: '2026-01-01', endDayKey: '2026-03-31' },
      { phaseType: 'maintenance', status: 'active', startDayKey: '2026-04-01' },
    ]);

    expect(phases.map((phase) => phase.startDayKey)).toEqual(['2026-04-01', '2026-01-01']);
    expect(resolveProgramPhaseForDay(phases, '2026-02-15')?.phaseType).toBe('cut');
    expect(resolveProgramPhaseForDay(phases, '2026-05-15')?.phaseType).toBe('maintenance');
  });

  it('builds a phase from a target goal and effective day', () => {
    expect(
      buildProgramPhaseFromTarget({
        goal: 'gain',
        effectiveFromDayKey: '2026-05-28',
        targetWeightKg: 86,
        targetId: 'target-123',
      })
    ).toMatchObject({
      phaseType: 'gain',
      status: 'active',
      startDayKey: '2026-05-28',
      targetWeightKg: 86,
      targetId: 'target-123',
    });
  });
});
