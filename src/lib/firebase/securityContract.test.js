import { describe, expect, it } from 'vitest';
import {
  buildActiveTargetPatch,
  buildCanonicalUserDocument,
  buildTargetDocumentPayload,
  buildWeightLogDocumentPayload,
  buildProgramPhaseDocumentPayload,
  buildUserBootstrapDocument,
  CLIENT_MUTATION_SCOPES,
} from './securityContract';

describe('buildCanonicalUserDocument', () => {
  it('uses the path/auth uid instead of preserving a stale legacy root uid', () => {
    const document = buildCanonicalUserDocument({
      uid: 'current-auth-uid',
      existingUser: {
        uid: 'legacy-stale-uid',
        email: 'legacy@test.com',
        displayName: 'Legacy User',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
        },
      },
      writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    });

    expect(document.uid).toBe('current-auth-uid');
  });


  it('clamps legacy root text fields to the Firestore rule limits', () => {
    const document = buildCanonicalUserDocument({
      uid: 'current-auth-uid',
      existingUser: {
        email: `${'a'.repeat(330)}@test.com`,
        displayName: 'x'.repeat(150),
        photoURL: 'h'.repeat(800050),
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
        },
      },
      writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    });

    expect(document.email).toHaveLength(320);
    expect(document.displayName).toHaveLength(120);
    expect(document.photoURL).toHaveLength(800000);
  });


  it('does not copy the Google auth display name into canonical root user identity', () => {
    const document = buildCanonicalUserDocument({
      uid: 'current-auth-uid',
      existingUser: null,
      authUser: {
        email: 'user@test.com',
        displayName: 'Google Account Name',
        photoURL: 'https://example.com/photo.png',
      },
      writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    });

    expect(document.email).toBe('user@test.com');
    expect(document.displayName).toBe('');
  });

  it('does not copy the Google auth display name during clean user bootstrap', () => {
    const document = buildUserBootstrapDocument({
      uid: 'current-auth-uid',
      email: 'user@test.com',
      displayName: 'Google Account Name',
      photoURL: 'https://example.com/photo.png',
    });

    expect(document.displayName).toBe('');
  });

  it('does not write optional autoLog during clean user bootstrap or fresh profile create', () => {
    const document = buildCanonicalUserDocument({
      uid: 'current-auth-uid',
      existingUser: null,
      profile: {
        sex: 'male',
        dateOfBirth: '1990-01-01',
        heightCm: 175,
        weightKg: 80,
        currentWeightKg: 80,
        targetWeightKg: 75,
        goalWeightKg: 75,
        activityLevel: 'moderate',
        goal: 'lose',
      },
      writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    });

    expect(document).not.toHaveProperty('autoLog');
    expect(document.profile).toEqual({
      sex: 'male',
      dateOfBirth: '1990-01-01',
      heightCm: 175,
      weightKg: 80,
      currentWeightKg: 80,
      targetWeightKg: 75,
      goalWeightKg: 75,
      activityLevel: 'moderate',
      goal: 'lose',
    });
  });

  it('preserves existing valid autoLog state on canonical user writes', () => {
    const document = buildCanonicalUserDocument({
      uid: 'current-auth-uid',
      existingUser: {
        uid: 'current-auth-uid',
        email: 'user@test.com',
        displayName: 'User',
        photoURL: '',
        onboardingCompleted: true,
        preferences: {
          unitSystem: 'metric',
        },
        autoLog: {
          lastAutoLogCheckDayKey: '2026-04-30',
          lastEntitlementSyncDayKey: '2026-04-30',
          lastPremiumState: 'premium',
          lastTemplateStateSignature: 'abc',
          lastActiveDayKey: '2026-04-30',
          pendingDayKeys: ['2026-05-01'],
          unresolvedDayKeys: [],
        },
      },
      writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    });

    expect(document.autoLog).toEqual({
      lastAutoLogCheckDayKey: '2026-04-30',
      lastEntitlementSyncDayKey: '2026-04-30',
      lastPremiumState: 'premium',
      lastTemplateStateSignature: 'abc',
      lastActiveDayKey: '2026-04-30',
      pendingDayKeys: ['2026-05-01'],
      unresolvedDayKeys: [],
    });
  });


  it('preserves existing user activity markers on canonical user writes', () => {
    const lastActiveAt = new Date('2026-06-18T08:00:00.000Z');
    const document = buildCanonicalUserDocument({
      uid: 'current-auth-uid',
      existingUser: {
        uid: 'current-auth-uid',
        email: 'user@test.com',
        displayName: 'User',
        photoURL: '',
        onboardingCompleted: true,
        preferences: {
          unitSystem: 'metric',
        },
        lastActiveAt,
        lastActiveSource: 'app_bootstrap',
      },
      writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    });

    expect(document.lastActiveAt).toBe(lastActiveAt);
    expect(document.lastActiveSource).toBe('app_bootstrap');
  });


  it('preserves effectiveFromDayKey on active target canonical writes', () => {
    const document = buildCanonicalUserDocument({
      uid: 'current-auth-uid',
      existingUser: {
        uid: 'current-auth-uid',
        email: 'user@test.com',
        displayName: 'User',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
        },
      },
      activeTarget: {
        targetId: 'target-1',
        goal: 'lose',
        proteinG: 160,
        carbsG: 180,
        fatG: 60,
        kcal: 1900,
        currentWeightKg: 82,
        targetWeightKg: 78,
        effectiveFromDayKey: '2026-05-27',
      },
      writeScope: CLIENT_MUTATION_SCOPES.USER_PROFILE,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
    });

    expect(document.activeTarget.effectiveFromDayKey).toBe('2026-05-27');
    expect(document.activeTarget.source).toBe('legacy_unspecified');
  });

  it('writes target provenance into history and active-target contracts', () => {
    const target = {
      source: 'user_override',
      goal: 'maintain',
      proteinG: 160,
      carbsG: 220,
      fatG: 65,
      kcal: 2200,
      currentWeightKg: 80,
      targetWeightKg: 80,
      effectiveFromDayKey: '2026-07-27',
    };

    expect(buildTargetDocumentPayload(target).source).toBe('user_override');
    expect(buildActiveTargetPatch('target-1', target).activeTarget.source).toBe('user_override');
  });

  it('builds weight log payloads with schema metadata', () => {
    expect(buildWeightLogDocumentPayload({
      dayId: '2026-05-28',
      weightKg: 82.4,
      source: 'profile',
      note: 'Morning weigh-in',
    })).toEqual({
      dayId: '2026-05-28',
      weightKg: 82.4,
      source: 'profile',
      note: 'Morning weigh-in',
      schemaVersion: 1,
      writeScope: CLIENT_MUTATION_SCOPES.WEIGHT_LOG,
    });
  });

  it('builds program phase payloads with schema metadata', () => {
    expect(buildProgramPhaseDocumentPayload({
      phaseType: 'cut',
      status: 'active',
      startDayKey: '2026-05-28',
      endDayKey: '',
      targetWeightKg: 78,
      targetRateKgPerWeek: -0.3,
      calorieStrategy: 'moderate deficit',
      notes: 'Summer cut',
      targetId: 'target-123',
    })).toEqual({
      phaseType: 'cut',
      status: 'active',
      startDayKey: '2026-05-28',
      endDayKey: '',
      targetWeightKg: 78,
      targetRateKgPerWeek: -0.3,
      calorieStrategy: 'moderate deficit',
      notes: 'Summer cut',
      targetId: 'target-123',
      schemaVersion: 1,
      writeScope: CLIENT_MUTATION_SCOPES.PROGRAM_PHASE,
    });
  });
});
