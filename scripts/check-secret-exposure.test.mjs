import test from 'node:test';
import assert from 'node:assert/strict';
import { isForbiddenTrackedPath, scanContent } from './check-secret-exposure.mjs';

test('real environment files and credential paths cannot be committed', () => {
  for (const name of ['.env','.env.development','functions/.env','nested/.env.production','credentials.json','private/admin.p8','prod-service-account.json']) assert.equal(isForbiddenTrackedPath(name),true,name);
  for (const name of ['.env.example','functions/.env.example','config/firebase/development/google-services.json']) assert.equal(isForbiddenTrackedPath(name),false,name);
});
test('private token signatures are detected without blocking public client config', () => {
  for (const token of ['ghp_'+'a'.repeat(36),'github_pat_'+'b'.repeat(32),'sk-proj-'+'c'.repeat(38),'pdl_live_apikey_'+'d'.repeat(30),'re_'+'e'.repeat(29),'whsec_'+'f'.repeat(29),'-----BEGIN '+'PRIVATE KEY-----']) assert.ok(scanContent('value='+token).length);
  assert.deepEqual(scanContent('VITE_FIREBASE_API_KEY=AIzaPublicFirebaseWebConfig'),[]);
  assert.deepEqual(scanContent('EXPO_PUBLIC_PADDLE_CLIENT_TOKEN=public_paddle_client_token'),[]);
});
test('sensitive variables cannot be introduced to public client configuration', () => {
  assert.ok(scanContent('EXPO_PUBLIC_'+'RESEND_SECRET_KEY').length);
  assert.ok(scanContent('VITE_'+'PADDLE_WEBHOOK_SECRET').length);
});
test('known environment secrets cannot appear in bundles or diagnostic messages', () => {
  const secret='secret-'+'g'.repeat(28);
  const findings=scanContent('window.value='+secret,[secret]);
  assert.deepEqual(findings,['known private environment value embedded in output']);
  assert.equal(findings.join(' ').includes(secret),false);
});
