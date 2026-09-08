import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const checks = [
  ['Phase 1C Brain/domain', ['./scripts/validate-phase1c-brain-domain.mjs']],
  ['Brain runtime compatibility', ['./scripts/validate-brain-runtime-compatibility.mjs']],
  ['fitmacros.app domain', ['./scripts/validate-fitmacros-app-domain.mjs']],
  ['Phase 1D data/Firebase/environment', ['./scripts/validate-phase1d-data-firebase.mjs']],
  ['Phase 1E design system', ['./scripts/validate-phase1e-design-system.mjs']],
  ['Phase 1F routing', ['./scripts/validate-phase1f-routing.mjs']],
  ['Phase 1G public web source', ['./scripts/validate-phase1g-public-web.mjs', '--source-only']],
  ['Phase 1H auth/session', ['./scripts/validate-phase1h-auth-session.mjs']],
  ['Phase 1I protected features', ['./scripts/validate-phase1i-protected-features.mjs']],
  ['Phase 1J web integrations', ['./scripts/validate-phase1j-web-integrations.mjs']],
  ['Expo routing', ['./scripts/validate-expo-routing.mjs']],
  ['Platform service adapters', ['./scripts/validate-platform-service-adapters.mjs']],
  ['Expo public assets', ['./scripts/validate-expo-public-assets.mjs']],
  ['Expo web foundation source', ['./scripts/validate-expo-web-foundation.mjs', '--source-only']],
  ['Cross-foundation integration', ['./scripts/validate-foundation-integration.mjs']],
];

for (const [label, args] of checks) {
  console.log(`\n[validation] ${label}`);
  const result = spawnSync(process.execPath, args, {
    cwd: repoRoot,
    env: process.env,
    stdio: 'inherit',
  });

  if (result.error) {
    console.error(`[validation] ${label} could not start: ${result.error.message}`);
    process.exit(1);
  }

  if (result.status !== 0) {
    console.error(`[validation] ${label} failed with exit code ${result.status ?? 'unknown'}.`);
    process.exit(result.status || 1);
  }
}

console.log('\nPhase 1C-J linear source validation passed.');
