import { describe, expect, it } from 'vitest';

import { getNativeInputIntentDefaults } from './nativeInputIntent';

describe('getNativeInputIntentDefaults', () => {
  it('maps email fields to native email/autofill semantics', () => {
    expect(getNativeInputIntentDefaults('email')).toMatchObject({
      autoCapitalize: 'none',
      autoComplete: 'email',
      inputMode: 'email',
      keyboardType: 'email-address',
      returnKeyType: 'next',
      textContentType: 'emailAddress',
    });
  });

  it('maps numeric intents to purpose-built native keyboards', () => {
    expect(getNativeInputIntentDefaults('decimal')).toMatchObject({
      inputMode: 'decimal',
      keyboardType: 'decimal-pad',
    });
    expect(getNativeInputIntentDefaults('integer')).toMatchObject({
      inputMode: 'numeric',
      keyboardType: 'number-pad',
    });
  });

  it('keeps password entry secure by default', () => {
    expect(getNativeInputIntentDefaults('password')).toMatchObject({
      autoComplete: 'current-password',
      secureTextEntry: true,
      textContentType: 'password',
    });
  });
});
