import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const projectRoot = process.cwd();
const profileScreenPath = path.join(
  projectRoot,
  'src',
  'features',
  'profile',
  'useProfileController.js'
);

describe('ProfileScreen guidance surface', () => {
  it('does not render shared target guidance in update mode anymore', () => {
    const sourceText = fs.readFileSync(profileScreenPath, 'utf8');

    expect(sourceText).not.toContain('TARGET GUIDANCE');
    expect(sourceText).not.toContain('EngineGuidanceSection');
    expect(sourceText).not.toContain('useCoreEngineInsights');
  });

  it('keeps failed onboarding baseline reads self-healing without a full refresh', () => {
    const sourceText = fs.readFileSync(profileScreenPath, 'utf8');

    expect(sourceText).toContain('ONBOARDING_RECORD_RECOVERY_RETRY_DELAYS_MS');
    expect(sourceText).toContain('onboardingRecordRetryToken');
    expect(sourceText).toContain('subscribeProfileSessionRecovery');
    const adapter = fs.readFileSync('src/features/profile/universal/profilePlatform.web.js', 'utf8');
    expect(adapter).toContain('subscribeFirebaseSession');
    expect(adapter).toContain('FIREBASE_SESSION_STATUS.firestoreReady');
    expect(sourceText).toContain('ONBOARDING_RECORD_READ_STATUS.FAILED');
  });
});
