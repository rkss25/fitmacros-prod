import fs from 'node:fs';

import { describe, expect, it } from 'vitest';

const source = fs.readFileSync(new URL('./authService.native.ts', import.meta.url), 'utf8');

describe('native AuthService Phase 2B source contract', () => {
  it('activates RNFirebase Auth behind the native adapter seam', () => {
    expect(source).toContain("from '@react-native-firebase/auth'");
    expect(source).toContain("provider: 'react-native-firebase-auth'");
    expect(source).toContain("mode: 'active'");
    expect(source).toContain('observeAuthState');
    expect(source).toContain('signOutUser');
  });

  it('exchanges native Google and Apple provider tokens for Firebase credentials', () => {
    expect(source).toContain("from '@react-native-google-signin/google-signin'");
    expect(source).toContain('GoogleAuthProvider.credential');
    expect(source).toContain('AppleAuthProvider.credential');
    expect(source).toContain('signInWithCredential');
  });

  it('keeps email-link pending state native and avoids browser globals', () => {
    expect(source).toContain('@react-native-async-storage/async-storage');
    expect(source).toContain('completePendingEmailLinkSignIn');
    expect(source).not.toContain('window.');
    expect(source).not.toContain('document.');
    expect(source).not.toContain('localStorage.');
    expect(source).not.toContain('@capacitor/');
  });
});
