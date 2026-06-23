import { describe, expect, it, vi } from 'vitest';

const setDocMock = vi.fn();
const getDocsMock = vi.fn();
const getDocMock = vi.fn(() => Promise.resolve({ exists: () => false }));

vi.mock('firebase/firestore/lite', () => ({
  collection: vi.fn((...parts) => ({ path: parts.join('/') })),
  doc: vi.fn((...parts) => ({ path: parts.join('/') })),
  getDoc: getDocMock,
  getDocs: getDocsMock,
  limit: vi.fn((value) => ({ type: 'limit', value })),
  orderBy: vi.fn((field, direction) => ({ type: 'orderBy', field, direction })),
  query: vi.fn((...parts) => ({ parts })),
  serverTimestamp: vi.fn(() => ({ __serverTimestamp: true })),
  setDoc: setDocMock,
}));

vi.mock('./client', () => ({
  db: {},
  auth: { currentUser: { getIdToken: vi.fn(() => Promise.resolve('token')) } },
}));

const { saveProgramPhase, listProgramPhases } = await import('./programPhaseRepo');

describe('programPhaseRepo', () => {
  it('saves program phases under the user program phase collection', async () => {
    setDocMock.mockResolvedValueOnce();

    const saved = await saveProgramPhase('user1', {
      phaseType: 'cut',
      status: 'active',
      startDayKey: '2026-05-28',
      targetWeightKg: 78,
      targetId: 'target-1',
    });

    expect(setDocMock).toHaveBeenCalledWith(
      expect.objectContaining({
        path: expect.stringContaining('users/user1/program_phases/2026-05-28__cut__target-1'),
      }),
      expect.objectContaining({
        phaseType: 'cut',
        status: 'active',
        startDayKey: '2026-05-28',
        targetWeightKg: 78,
        targetId: 'target-1',
        writeScope: 'program_phase',
      }),
      { merge: true }
    );
    expect(saved).toMatchObject({
      phaseType: 'cut',
      status: 'active',
      startDayKey: '2026-05-28',
      targetWeightKg: 78,
    });
  });

  it('normalizes listed program phase documents', async () => {
    getDocsMock.mockResolvedValueOnce({
      docs: [
        {
          id: 'phase1',
          data: () => ({
            phaseType: 'gain',
            status: 'active',
            startDayKey: '2026-05-28',
            endDayKey: '',
            targetWeightKg: 86,
            targetRateKgPerWeek: 0.25,
            calorieStrategy: '',
            notes: '',
            targetId: 'target-2',
            schemaVersion: 1,
            writeScope: 'program_phase',
          }),
        },
      ],
    });

    const phases = await listProgramPhases('user1');

    expect(phases).toHaveLength(1);
    expect(phases[0]).toMatchObject({
      id: 'phase1',
      phaseType: 'gain',
      startDayKey: '2026-05-28',
      targetId: 'target-2',
    });
  });
});
