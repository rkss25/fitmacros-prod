import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import fs from 'node:fs';
import { USER_PRIVATE_DOC_IDS } from '../../src/lib/firebase/privateContract';

let testEnv;

const PROJECT_ID = 'fitmacros-test';

async function seedPremiumEntitlement(uid, overrides = {}) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const adminDb = context.firestore();

    await setDoc(doc(adminDb, `users/${uid}/entitlements/premium`), {
      active: true,
      plan: 'premium',
      status: 'active',
      source: 'stripe',
      entitlements: {
        advancedInsights: true,
        unlimitedHistory: true,
        unlimitedTemplates: true,
        exports: true,
        aiCoaching: true,
        adFree: true,
      },
      updatedAt: new Date(),
      ...overrides,
    });
  });
}

async function seedPrivateDocument(uid, docId, payload = {}) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const adminDb = context.firestore();

    await setDoc(doc(adminDb, `users/${uid}/private/${docId}`), {
      schemaVersion: 1,
      ownerUid: uid,
      ...payload,
    });
  });
}

async function seedLegacyUserDocument(uid, payload = {}) {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const adminDb = context.firestore();

    await setDoc(doc(adminDb, `users/${uid}`), {
      uid,
      email: `${uid}@test.com`,
      displayName: 'Legacy User',
      photoURL: '',
      onboardingCompleted: false,
      preferences: {
        unitSystem: 'metric',
        consent: {
          analytics: false,
          marketing: false,
          hasInteracted: false,
          updatedAt: null,
        },
      },
      autoLog: buildAutoLogState(),
      billing: { plan: 'legacy-free' },
      createdAt: 'legacy-created-at',
      updatedAt: 'legacy-updated-at',
      ...payload,
    });
  });
}

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: fs.readFileSync('firestore.rules', 'utf8'),
    },
  });
});

afterAll(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

function authedDb(uid) {
  return testEnv.authenticatedContext(uid).firestore();
}

function adminDb(uid = 'admin1') {
  return testEnv.authenticatedContext(uid, { admin: true, adminRole: 'owner' }).firestore();
}

function buildAutoLogState(overrides = {}) {
  return {
    lastAutoLogCheckDayKey: '',
    lastEntitlementSyncDayKey: '',
    lastPremiumState: 'free',
    lastTemplateStateSignature: '',
    ...overrides,
  };
}


describe('firestore rules - admin collections', () => {
  it('allows only admin claims to read admin audit logs and job runs', async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const seededDb = context.firestore();
      await setDoc(doc(seededDb, 'adminAuditLogs/audit-1'), {
        action: 'admin.system.overview',
        status: 'success',
        createdAt: new Date(),
      });
      await setDoc(doc(seededDb, 'adminJobRuns/job-1'), {
        type: 'admin.system.overview',
        status: 'completed',
        createdAt: new Date(),
      });
    });

    await assertSucceeds(getDoc(doc(adminDb(), 'adminAuditLogs/audit-1')));
    await assertSucceeds(getDoc(doc(adminDb(), 'adminJobRuns/job-1')));
    await assertFails(getDoc(doc(authedDb('user1'), 'adminAuditLogs/audit-1')));
    await assertFails(getDoc(doc(authedDb('user1'), 'adminJobRuns/job-1')));
  });

  it('blocks client writes to admin audit logs and job runs even for admins', async () => {
    const db = adminDb();

    await assertFails(
      setDoc(doc(db, 'adminAuditLogs/audit-client'), {
        action: 'admin.client.write',
        status: 'success',
        createdAt: new Date(),
      })
    );

    await assertFails(
      setDoc(doc(db, 'adminJobRuns/job-client'), {
        type: 'admin.client.write',
        status: 'completed',
        createdAt: new Date(),
      })
    );
  });
});

describe('firestore rules - user document security', () => {
  it('allows the owner to create their own user profile', async () => {
    const db = authedDb('user1');
    const ref = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(ref, {
        uid: 'user1',
        email: 'test@test.com',
        displayName: 'Test User',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  it('denies reading another user profile', async () => {
    const ownerDb = authedDb('user1');
    const intruderDb = authedDb('user2');

    await assertSucceeds(
      setDoc(doc(ownerDb, 'users/user1'), {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertFails(getDoc(doc(intruderDb, 'users/user1')));
  });
});



describe('firestore rules - onboarding and target persistence security', () => {
  it('allows the owner to complete onboarding without writing protected fields', async () => {
    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertSucceeds(
      setDoc(
        userRef,
        {
          onboardingCompleted: true,
          schemaVersion: 1,
          writeScope: 'user_onboarding',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });


  it('allows the owner to save consent preferences inside the user profile', async () => {
    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: true,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertSucceeds(
      setDoc(
        userRef,
        {
          preferences: {
            unitSystem: 'metric',
            consent: {
              analytics: true,
              marketing: false,
              hasInteracted: true,
              updatedAt: 123,
            },
          },
          schemaVersion: 1,
          writeScope: 'user_preferences',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('denies onboarding completion writes that try to smuggle protected fields', async () => {
    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertFails(
      setDoc(
        userRef,
        {
          onboardingCompleted: true,
          private: { plan: 'premium' },
          schemaVersion: 1,
          writeScope: 'user_onboarding',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('allows the owner to write an active target with the approved persisted schema only', async () => {
    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: true,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertSucceeds(
      setDoc(
        userRef,
        {
          activeTarget: {
            targetId: 'target-1',
            source: 'user_override',
            goal: 'lose',
            proteinG: 170,
            carbsG: 210,
            fatG: 65,
            kcal: 2150,
            currentWeightKg: 82,
            targetWeightKg: 78,
            effectiveFromDayKey: '2026-03-11',
            schemaVersion: 1,
            writeScope: 'active_target',
          },
          schemaVersion: 1,
          writeScope: 'user_profile',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('allows legacy target writes during rollout, accepts recognized provenance, and rejects unsupported sources', async () => {
    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: true,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    // Backward compatibility protects an already-open web bundle and older
    // native clients during the provenance rollout. New Phase 7D writes always
    // include an explicit source and normalize missing legacy values on read.
    await assertSucceeds(
      setDoc(
        userRef,
        {
          activeTarget: {
            targetId: 'target-pre-provenance',
            goal: 'maintain',
            proteinG: 160,
            carbsG: 220,
            fatG: 65,
            kcal: 2200,
            currentWeightKg: 80,
            targetWeightKg: 80,
            effectiveFromDayKey: '2026-07-27',
            schemaVersion: 1,
            writeScope: 'active_target',
          },
          schemaVersion: 1,
          writeScope: 'user_profile',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );

    await assertSucceeds(
      setDoc(doc(db, 'users/user1/targets/target-pre-provenance'), {
        goal: 'maintain',
        proteinG: 160,
        carbsG: 220,
        fatG: 65,
        kcal: 2200,
        currentWeightKg: 80,
        targetWeightKg: 80,
        effectiveFromDayKey: '2026-07-27',
        schemaVersion: 1,
        writeScope: 'target_history',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertSucceeds(
      setDoc(
        userRef,
        {
          activeTarget: {
            targetId: 'target-legacy',
            source: 'legacy_unspecified',
            goal: 'maintain',
            proteinG: 160,
            carbsG: 220,
            fatG: 65,
            kcal: 2200,
            currentWeightKg: 80,
            targetWeightKg: 80,
            effectiveFromDayKey: '2026-07-27',
            schemaVersion: 1,
            writeScope: 'active_target',
          },
          schemaVersion: 1,
          writeScope: 'user_profile',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );

    await assertFails(
      setDoc(
        userRef,
        {
          activeTarget: {
            targetId: 'target-invalid',
            source: 'untrusted_import',
            goal: 'maintain',
            proteinG: 160,
            carbsG: 220,
            fatG: 65,
            kcal: 2200,
            currentWeightKg: 80,
            targetWeightKg: 80,
            effectiveFromDayKey: '2026-07-27',
            schemaVersion: 1,
            writeScope: 'active_target',
          },
          schemaVersion: 1,
          writeScope: 'user_profile',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('allows owner-safe profile patches on legacy malformed user documents', async () => {
    await seedLegacyUserDocument('user1');

    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(
        userRef,
        {
          profile: {
            sex: 'male',
            dateOfBirth: '1990-05-15',
            heightCm: 180,
            weightKg: 82,
            currentWeightKg: 82,
            targetWeightKg: 78,
            goalWeightKg: 78,
            activityLevel: 'moderate',
            goal: 'lose',
          },
          schemaVersion: 1,
          writeScope: 'user_profile',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });


  it('allows owner-safe profile patches even when a legacy root uid is stale', async () => {
    await seedLegacyUserDocument('user1', { uid: 'legacy-stale-uid' });

    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(
        userRef,
        {
          profile: {
            sex: 'male',
            dateOfBirth: '1990-05-15',
            heightCm: 180,
            weightKg: 82,
            currentWeightKg: 82,
            targetWeightKg: 78,
            goalWeightKg: 78,
            activityLevel: 'moderate',
            goal: 'cut',
          },
          schemaVersion: 1,
          writeScope: 'user_profile',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('allows canonical user writes to repair a stale legacy root uid', async () => {
    await seedLegacyUserDocument('user1', { uid: 'legacy-stale-uid' });

    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
          heroWidgets: [],
          highlightWidgets: [],
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState({
          lastActiveDayKey: '',
          pendingDayKeys: [],
          unresolvedDayKeys: [],
        }),
        profile: {
          sex: 'male',
          dateOfBirth: '1990-05-15',
          heightCm: 180,
          weightKg: 82,
          currentWeightKg: 82,
          targetWeightKg: 78,
          goalWeightKg: 78,
          activityLevel: 'moderate',
          goal: 'cut',
        },
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  it('allows owner-safe active target patches on legacy malformed user documents', async () => {
    await seedLegacyUserDocument('user1');

    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(
        userRef,
        {
          activeTarget: {
            targetId: 'target-1',
            source: 'user_override',
            goal: 'lose',
            proteinG: 170,
            carbsG: 210,
            fatG: 65,
            kcal: 2150,
            currentWeightKg: 82,
            targetWeightKg: 78,
            effectiveFromDayKey: '2026-03-11',
            schemaVersion: 1,
            writeScope: 'active_target',
          },
          schemaVersion: 1,
          writeScope: 'user_profile',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('allows owner-safe onboarding completion patches on legacy malformed user documents', async () => {
    await seedLegacyUserDocument('user1');

    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(
        userRef,
        {
          onboardingCompleted: true,
          schemaVersion: 1,
          writeScope: 'user_onboarding',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('denies legacy compatibility patches that try to change protected user-root fields', async () => {
    await seedLegacyUserDocument('user1');

    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertFails(
      setDoc(
        userRef,
        {
          onboardingCompleted: true,
          premium: true,
          schemaVersion: 1,
          writeScope: 'user_onboarding',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('denies active target writes when the nested persisted schema drifts', async () => {
    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: true,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertFails(
      setDoc(
        userRef,
        {
          activeTarget: {
            targetId: 'target-1',
            source: 'user_override',
            goal: 'lose',
            proteinG: 170,
            carbsG: 210,
            fatG: 65,
            kcal: 2150,
            currentWeightKg: 82,
            targetWeightKg: 78,
            engineAlignment: 'recommended',
            schemaVersion: 1,
            writeScope: 'active_target',
          },
          schemaVersion: 1,
          writeScope: 'user_profile',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('allows the owner to create the onboarding record with the approved schema only', async () => {
    const db = authedDb('user1');

    await assertSucceeds(
      setDoc(doc(db, 'users/user1/onboarding_records/initial_profile'), {
        startDate: '2026-03-20',
        displayName: 'Ronel',
        sex: 'male',
        dateOfBirth: '1990-05-15',
        heightCm: 180,
        currentWeightKg: 82,
        targetWeightKg: 78,
        activityLevel: 'moderate',
        goal: 'lose',
        age: 35,
        bmr: 1800,
        tdee: 2500,
        kcal: 2150,
        proteinG: 170,
        carbsG: 210,
        fatG: 65,
        schemaVersion: 1,
        writeScope: 'onboarding_record',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  it('denies onboarding record writes when extra engine-only fields leak into persistence', async () => {
    const db = authedDb('user1');

    await assertFails(
      setDoc(doc(db, 'users/user1/onboarding_records/initial_profile'), {
        startDate: '2026-03-20',
        sex: 'male',
        dateOfBirth: '1990-05-15',
        heightCm: 180,
        currentWeightKg: 82,
        targetWeightKg: 78,
        activityLevel: 'moderate',
        goal: 'lose',
        age: 35,
        bmr: 1800,
        tdee: 2500,
        kcal: 2150,
        proteinG: 170,
        carbsG: 210,
        fatG: 65,
        adaptiveScore: 88,
        schemaVersion: 1,
        writeScope: 'onboarding_record',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });
});

describe('firestore rules - template security', () => {
  it('denies direct client template creation because template mutations are server-owned', async () => {
    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertFails(
      setDoc(doc(db, 'users/user1/templates/template1'), {
        name: 'Chicken Rice',
        category: 'meal',
        favorite: false,
        defaultServings: 1,
        proteinG: 40,
        carbsG: 50,
        fatG: 10,
        kcal: 450,
        recurringLog: {
          enabled: false,
          isInfinite: true,
          startDate: '',
          endDate: '',
          daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
        },
        schemaVersion: 1,
        writeScope: 'template_library',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  it('denies creating a template in another user account', async () => {
    const db = authedDb('user2');

    await assertFails(
      setDoc(doc(db, 'users/user1/templates/template1'), {
        name: 'Hack Template',
        category: 'meal',
        favorite: false,
        defaultServings: 1,
        proteinG: 10,
        carbsG: 10,
        fatG: 10,
        kcal: 100,
        schemaVersion: 1,
        writeScope: 'template_library',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });
});

describe('firestore rules - daily log security', () => {
  it('denies direct client day summary creation because daily logs are server-owned', async () => {
    const db = authedDb('user1');

    await assertFails(
      setDoc(doc(db, 'users/user1/daily_logs/2026-03-11'), {
        dayId: '2026-03-11',
        totals: {
          proteinG: 20,
          carbsG: 30,
          fatG: 10,
          kcal: 250,
        },
        entryCount: 1,
        contextSnapshot: {
          targetSnapshot: {
            targetId: 'target-1',
            goal: 'lose',
            proteinG: 170,
            carbsG: 210,
            fatG: 65,
            kcal: 2150,
            currentWeightKg: 82,
            targetWeightKg: 78,
            effectiveFromDayKey: '2026-03-11',
          },
          physiologySnapshot: {
            bmr: 1800,
            tdee: 2500,
            currentWeightKg: 82,
            activityLevel: 'moderate',
            goal: 'lose',
          },
        },
        schemaVersion: 1,
        writeScope: 'daily_log_summary',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  it('denies direct client daily log entry creation because daily logs are server-owned', async () => {
    const db = authedDb('user1');
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const seededDb = context.firestore();
      await setDoc(doc(seededDb, 'users/user1/daily_logs/2026-03-11'), {
        dayId: '2026-03-11',
        totals: {
          proteinG: 20,
          carbsG: 30,
          fatG: 10,
          kcal: 250,
        },
        entryCount: 1,
        schemaVersion: 1,
        writeScope: 'daily_log_summary',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    });

    await assertFails(
      setDoc(doc(db, 'users/user1/daily_logs/2026-03-11/entries/entry1'), {
        templateId: null,
        templateName: 'Test Food',
        category: 'meal',
        foodIconId: '',
        servings: 1,
        proteinG: 20,
        carbsG: 30,
        fatG: 10,
        kcal: 250,
        source: 'manual',
        autoLogSlotKey: '',
        autoLoggedForDayKey: '',
        templateSnapshot: null,
        schemaVersion: 1,
        writeScope: 'daily_log_entry',
        loggedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });


  it('denies direct signed adjustment entry writes because daily logs are server-owned', async () => {
    const db = authedDb('user1');

    await assertFails(
      setDoc(doc(db, 'users/user1/daily_logs/2026-03-11/entries/daily-adjustment'), {
        templateId: null,
        templateName: 'Adjustment',
        category: '',
        foodIconId: '',
        servings: 1,
        proteinG: -10,
        carbsG: -15,
        fatG: -5,
        kcal: -150,
        source: 'adjustment',
        autoLogSlotKey: '',
        autoLoggedForDayKey: '',
        templateSnapshot: null,
        adjustmentMeta: {
          targetTotals: {
            proteinG: 90,
            carbsG: 120,
            fatG: 40,
            kcal: 1400,
          },
          baseTotals: {
            proteinG: 100,
            carbsG: 135,
            fatG: 45,
            kcal: 1550,
          },
        },
        schemaVersion: 1,
        writeScope: 'daily_log_entry',
        loggedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });

  it('denies direct strict summary updates because daily logs are server-owned', async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const adminDb = context.firestore();

      await setDoc(doc(adminDb, 'users/user1/daily_logs/2026-03-11'), {
        dayId: '2026-03-11',
        totals: {
          proteinG: 20,
          carbsG: 30,
          fatG: 10,
          kcal: 250,
        },
        entryCount: 1,
        schemaVersion: 1,
        writeScope: 'daily_log_summary',
        updatedAt: new Date(),
      });
    });

    const db = authedDb('user1');

    await assertFails(
      setDoc(
        doc(db, 'users/user1/daily_logs/2026-03-11'),
        {
          dayId: '2026-03-11',
          totals: {
            proteinG: 30,
            carbsG: 45,
            fatG: 15,
            kcal: 375,
          },
          entryCount: 2,
          schemaVersion: 1,
          writeScope: 'daily_log_summary',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('denies creating a log entry in another user account', async () => {
    const intruderDb = authedDb('user2');

    await assertFails(
      setDoc(
        doc(intruderDb, 'users/user1/daily_logs/2026-03-11/entries/entry1'),
        {
          templateId: null,
          templateName: 'Intruder Food',
          category: 'meal',
          foodIconId: '',
          servings: 1,
          proteinG: 20,
          carbsG: 30,
          fatG: 10,
          kcal: 250,
          source: 'manual',
          autoLogSlotKey: '',
          autoLoggedForDayKey: '',
          templateSnapshot: null,
          schemaVersion: 1,
          writeScope: 'daily_log_entry',
          loggedAt: new Date(),
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      )
    );
  });
});

describe('firestore rules - premium entitlement security', () => {
  it('allows the owner to read their premium entitlement', async () => {
    await seedPremiumEntitlement('user1');
    const ownerDb = authedDb('user1');

    await assertSucceeds(
      getDoc(doc(ownerDb, 'users/user1/entitlements/premium'))
    );
  });

  it('denies another user from reading the entitlement', async () => {
    await seedPremiumEntitlement('user1');
    const intruderDb = authedDb('user2');

    await assertFails(
      getDoc(doc(intruderDb, 'users/user1/entitlements/premium'))
    );
  });

  it('denies the owner from writing the entitlement document directly', async () => {
    const ownerDb = authedDb('user1');

    await assertFails(
      setDoc(doc(ownerDb, 'users/user1/entitlements/premium'), {
        active: true,
        plan: 'premium',
        status: 'active',
        source: 'client',
        updatedAt: new Date(),
      })
    );
  });
});

describe('firestore rules - private subtree security', () => {
  it('denies the owner from reading backend-owned private documents', async () => {
    await seedPrivateDocument('user1', 'billing', {
      plan: 'premium',
      status: 'active',
    });
    const ownerDb = authedDb('user1');

    await assertFails(getDoc(doc(ownerDb, 'users/user1/private/billing')));
  });

  it('denies the owner from writing backend-owned private documents', async () => {
    const ownerDb = authedDb('user1');

    await assertFails(
      setDoc(doc(ownerDb, 'users/user1/private/billing'), {
        plan: 'premium',
        status: 'active',
        schemaVersion: 1,
      })
    );
  });

  it('denies owner reads for all reserved private document ids', async () => {
    const ownerDb = authedDb('user1');

    for (const documentId of Object.values(USER_PRIVATE_DOC_IDS)) {
      await seedPrivateDocument('user1', documentId, {
        marker: documentId,
      });

      await assertFails(
        getDoc(doc(ownerDb, `users/user1/private/${documentId}`))
      );
    }
  });

  it('denies owner writes for all reserved private document ids', async () => {
    const ownerDb = authedDb('user1');

    for (const documentId of Object.values(USER_PRIVATE_DOC_IDS)) {
      await assertFails(
        setDoc(doc(ownerDb, `users/user1/private/${documentId}`), {
          schemaVersion: 1,
          marker: documentId,
        })
      );
    }
  });
});

describe('firestore rules - auto-log security', () => {
  it('allows the owner to update auto-log checkpoint state on the user document', async () => {
    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertSucceeds(
      setDoc(
        userRef,
        {
          autoLog: buildAutoLogState({
            lastAutoLogCheckDayKey: '2026-03-20',
            lastEntitlementSyncDayKey: '2026-03-20',
          }),
          schemaVersion: 1,
          writeScope: 'user_auto_log',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('denies auto-log checkpoint updates when the premium state is outside the approved schema', async () => {
    const db = authedDb('user1');
    const userRef = doc(db, 'users/user1');

    await assertSucceeds(
      setDoc(userRef, {
        uid: 'user1',
        email: 'user1@test.com',
        displayName: 'User One',
        photoURL: '',
        onboardingCompleted: false,
        preferences: {
          unitSystem: 'metric',
          consent: {
            analytics: false,
            marketing: false,
            hasInteracted: false,
            updatedAt: null,
          },
        },
        autoLog: buildAutoLogState(),
        schemaVersion: 1,
        writeScope: 'user_profile',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    await assertFails(
      setDoc(
        userRef,
        {
          autoLog: buildAutoLogState({
            lastAutoLogCheckDayKey: '2026-03-20',
            lastEntitlementSyncDayKey: '2026-03-20',
            lastPremiumState: 'trial',
          }),
          schemaVersion: 1,
          writeScope: 'user_auto_log',
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('denies direct client auto-log slot creation because auto-log slots are server-owned', async () => {
    const db = authedDb('user1');

    await assertFails(
      setDoc(doc(db, 'users/user1/auto_log_slots/template1__2026-03-20'), {
        templateId: 'template1',
        dayId: '2026-03-20',
        status: 'logged',
        entryId: 'template1__2026-03-20',
        schemaVersion: 1,
        writeScope: 'auto_log_slot',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });
});


describe('firestore rules - weight log persistence security', () => {
  it('allows the owner to create and update their own weight log', async () => {
    const db = authedDb('user1');
    const ref = doc(db, 'users/user1/weight_logs/2026-05-28');
    const createdAt = new Date('2026-05-28T00:00:00.000Z');

    await assertSucceeds(
      setDoc(ref, {
        dayId: '2026-05-28',
        weightKg: 82.4,
        source: 'profile',
        note: '',
        schemaVersion: 1,
        writeScope: 'weight_log',
        createdAt,
        updatedAt: new Date(),
      })
    );

    await assertSucceeds(
      setDoc(
        ref,
        {
          dayId: '2026-05-28',
          weightKg: 82.1,
          source: 'profile',
          note: 'Updated from profile',
          schemaVersion: 1,
          writeScope: 'weight_log',
          createdAt,
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('denies weight logs for another user and mismatched day ids', async () => {
    const intruderDb = authedDb('user2');

    await assertFails(
      setDoc(doc(intruderDb, 'users/user1/weight_logs/2026-05-28'), {
        dayId: '2026-05-28',
        weightKg: 82.4,
        source: 'profile',
        note: '',
        schemaVersion: 1,
        writeScope: 'weight_log',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    const ownerDb = authedDb('user1');
    await assertFails(
      setDoc(doc(ownerDb, 'users/user1/weight_logs/2026-05-28'), {
        dayId: '2026-05-27',
        weightKg: 82.4,
        source: 'profile',
        note: '',
        schemaVersion: 1,
        writeScope: 'weight_log',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });
});


describe('firestore rules - program phase persistence security', () => {
  it('allows the owner to create and update their own program phase', async () => {
    const db = authedDb('user1');
    const ref = doc(db, 'users/user1/program_phases/2026-05-28__cut__target-1');
    const createdAt = new Date('2026-05-28T00:00:00.000Z');

    await assertSucceeds(
      setDoc(ref, {
        phaseType: 'cut',
        status: 'active',
        startDayKey: '2026-05-28',
        endDayKey: '',
        targetWeightKg: 78,
        targetRateKgPerWeek: -0.3,
        calorieStrategy: 'moderate deficit',
        notes: '',
        targetId: 'target-1',
        schemaVersion: 1,
        writeScope: 'program_phase',
        createdAt,
        updatedAt: new Date(),
      })
    );

    await assertSucceeds(
      setDoc(
        ref,
        {
          phaseType: 'cut',
          status: 'active',
          startDayKey: '2026-05-28',
          endDayKey: '',
          targetWeightKg: 77,
          targetRateKgPerWeek: -0.25,
          calorieStrategy: 'slower deficit',
          notes: 'Updated phase',
          targetId: 'target-1',
          schemaVersion: 1,
          writeScope: 'program_phase',
          createdAt,
          updatedAt: new Date(),
        },
        { merge: true }
      )
    );
  });

  it('denies program phases for another user and invalid phase payloads', async () => {
    const intruderDb = authedDb('user2');

    await assertFails(
      setDoc(doc(intruderDb, 'users/user1/program_phases/2026-05-28__cut'), {
        phaseType: 'cut',
        status: 'active',
        startDayKey: '2026-05-28',
        endDayKey: '',
        targetWeightKg: 78,
        targetRateKgPerWeek: -0.3,
        calorieStrategy: '',
        notes: '',
        targetId: '',
        schemaVersion: 1,
        writeScope: 'program_phase',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );

    const ownerDb = authedDb('user1');
    await assertFails(
      setDoc(doc(ownerDb, 'users/user1/program_phases/invalid'), {
        phaseType: 'crash-diet',
        status: 'active',
        startDayKey: '2026-05-28',
        endDayKey: '',
        targetWeightKg: 78,
        targetRateKgPerWeek: -0.3,
        calorieStrategy: '',
        notes: '',
        targetId: '',
        schemaVersion: 1,
        writeScope: 'program_phase',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    );
  });
});


describe('firestore rules - persisted Brain memory', () => {
  function buildMemoryPattern(overrides = {}) {
    return {
      id: 'memory.recurring_protein_miss',
      type: 'recurring_protein_miss',
      classification: 'risk',
      status: 'active',
      direction: 'stable',
      occurrences: 5,
      eligibleOccurrences: 10,
      occurrenceRate: 50,
      distinctWeeks: 3,
      confidence: 'moderate',
      confidenceScore: 70,
      evidenceWindow: {
        startDate: '2026-06-01',
        endDate: '2026-06-21',
        label: '21 days',
        days: 21,
      },
      evidenceIds: ['evidence.memory.recurring_protein_miss'],
      signalIds: ['signal.memory.recurring_protein_miss'],
      supportingDayKeys: ['2026-06-03', '2026-06-10', '2026-06-17'],
      contradictingDayKeys: [],
      reasons: ['memory_repeated_pattern'],
      durability: {
        source: 'computed',
        firstSupportedDayKey: '2026-06-03',
        lastSupportedDayKey: '2026-06-17',
        lastContradictedDayKey: '',
        supportingWindowCount: 1,
        carriedAtDayKey: '',
      },
      canInformFutureGuidance: true,
      canInfluenceGuidance: true,
      canTriggerTargetChangeAlone: false,
      ...overrides,
    };
  }

  function buildMemoryDocument(overrides = {}) {
    return {
      schemaVersion: 1,
      memoryVersion: 'brain_memory_v1',
      durabilityVersion: 'brain_memory_durable_v1',
      guidanceVersion: 'brain_memory_guidance_v1',
      sourceFingerprint: 'brain-memory-test',
      generatedAtMs: 1782000000000,
      lastReconciledDayKey: '2026-06-21',
      evidenceWindow: {
        startDate: '2026-06-01',
        endDate: '2026-06-21',
        label: '21 days',
        days: 21,
      },
      dataQuality: {
        label: 'good',
        score: 78,
        coverage: 85,
        totalDays: 21,
        loggedDays: 18,
        distinctWeeks: 3,
        targetChangeCount: 0,
        phaseChangeCount: 0,
        canJudgeFoodPatterns: true,
        canJudgeLoggingPattern: true,
        reasons: [],
      },
      patterns: [buildMemoryPattern()],
      updatedAt: new Date(),
      ...overrides,
    };
  }

  it('allows the owner to read and write one bounded current checkpoint', async () => {
    const ownerDb = authedDb('user1');
    const ref = doc(ownerDb, 'users/user1/brain_memory/current');

    await assertSucceeds(setDoc(ref, buildMemoryDocument()));
    await assertSucceeds(getDoc(ref));
  });

  it('allows the maximum 12 normalized patterns without exceeding the rules expression limit', async () => {
    const ownerDb = authedDb('user1');
    const ref = doc(ownerDb, 'users/user1/brain_memory/current');
    const types = [
      'recurring_weekend_drift',
      'recurring_calorie_overshoot',
      'recurring_protein_miss',
      'recurring_fat_crowding',
      'recurring_logging_gap',
      'stable_target_execution',
      'consistent_protein_execution',
      'observed_tdee_pattern',
      'program_phase_response',
    ];
    const patterns = Array.from({ length: 12 }, (_, index) => buildMemoryPattern({
      id: `memory.max_${index}`,
      type: types[index % types.length],
      classification: index % 3 === 0 ? 'strength' : index % 3 === 1 ? 'risk' : 'context',
    }));

    await assertSucceeds(setDoc(ref, buildMemoryDocument({ patterns })));
  });

  it('blocks cross-user access and client deletion', async () => {
    const ownerDb = authedDb('user1');
    const intruderDb = authedDb('user2');
    const ownerRef = doc(ownerDb, 'users/user1/brain_memory/current');

    await assertSucceeds(setDoc(ownerRef, buildMemoryDocument()));
    await assertFails(getDoc(doc(intruderDb, 'users/user1/brain_memory/current')));
    await assertFails(setDoc(
      doc(intruderDb, 'users/user1/brain_memory/current'),
      buildMemoryDocument()
    ));
    await assertFails(deleteDoc(ownerRef));
  });

  it('rejects incompatible or unbounded checkpoint envelopes', async () => {
    const ownerDb = authedDb('user1');
    const ref = doc(ownerDb, 'users/user1/brain_memory/current');

    await assertFails(setDoc(ref, buildMemoryDocument({ schemaVersion: 2 })));
    await assertFails(setDoc(ref, buildMemoryDocument({ memoryVersion: 'brain_memory_v2' })));
    await assertFails(setDoc(ref, buildMemoryDocument({ sourceFingerprint: '' })));
    await assertFails(setDoc(ref, buildMemoryDocument({
      patterns: Array.from({ length: 13 }, () => buildMemoryPattern()),
    })));
    await assertFails(setDoc(ref, buildMemoryDocument({ patterns: { invalid: true } })));
    await assertFails(setDoc(ref, buildMemoryDocument({ unexpectedTopLevelField: true })));
    await assertFails(setDoc(
      doc(ownerDb, 'users/user1/brain_memory/archive'),
      buildMemoryDocument()
    ));
  });
});
