import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

const requiredFiles = [
  'README.md',
  'CHANGELOG.md',
  'DELETIONS.md',
  'docs/README.md',
  'docs/dev-rule/development-session-rules.md',
  'docs/dev-rule/development-workflows.md',
  'docs/updates/repo-baseline-cleanup.md',
  'docs/updates/brain/status.md',
  'docs/updates/redesign/status.md',
  'docs/updates/mobile/pwa-screen-finalization-and-native-mobile-plan.md',
  'docs/updates/mobile/pwa-installability-and-offline-shell.md',
  'docs/updates/mobile/auth-provider-foundation-hardening.md',
  'docs/updates/mobile/native-auth-provider-readiness.md',
  'docs/updates/mobile/native-release-readiness.md',
  'docs/updates/firebase/firebase-operation-inventory.md',
  'docs/updates/firebase/google-auth-redirect-domain.md',
  'public/og-image.svg',
  'src/app/+html.tsx',
  'src/web/seo/routeManifest.js',
  'vitest.config.js',
];

const forbiddenPaths = [
  'index.html',
  'vite.config.js',
  'src/main.jsx',
  'src/legacy-app',
  'capacitor.config.json',
  'src/components/layout/AppShell.jsx',
  'DELETE_MANIFEST.md',
  'docs/brain',
  'docs/firebase',
  'docs/redesign',
  'src/components/layout/SectionHeaderBlock.jsx',
  'src/components/layout/SectionHeaderBlock.module.css',
  'src/components/ui/LogInfoPopup.jsx',
  'src/components/ui/LogInfoPopup.module.css',
  'src/features/public/components/PublicFormSubmitState.jsx',
  'src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx',
  'src/features/dashboard/components/hero/MacroTrendHeroCard.jsx',
  'src/features/dashboard/components/hero/heroCardPrimitives.js',
  'src/features/dashboard/components/hero/DashboardHeroCards.module.css',
  'src/legacy-app/AuthenticatedShell.module.css',
  'src/components/ui/AnalyticsSectionFrame.module.css',
  'src/features/history/components/HistoryCustomRangeModal.module.css',
  'src/features/insights/components/InsightsHighlightsSection.module.css',
  'src/features/more/MoreScreen.module.css',
  'src/core/engine/memory/memoryVersioning.js',
  'src/lib/firebase/dailyLogs/index.js',
];

const staleTextPatterns = [
  {
    file: 'scripts/generate-og-image.mjs',
    pattern: 'og-image.png',
    reason: 'The OG generator currently owns the committed SVG asset and must not describe a missing PNG output.',
  },
];

function resolveRepoPath(repoPath) {
  return path.join(root, repoPath);
}

function exists(repoPath) {
  return fs.existsSync(resolveRepoPath(repoPath));
}

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

for (const repoPath of requiredFiles) {
  if (!exists(repoPath)) {
    fail(`Missing required baseline file: ${repoPath}`);
  }
}

for (const repoPath of forbiddenPaths) {
  if (exists(repoPath)) {
    fail(`Stale baseline cleanup path still exists: ${repoPath}`);
  }
}

for (const { file, pattern, reason } of staleTextPatterns) {
  const absolutePath = resolveRepoPath(file);
  if (!fs.existsSync(absolutePath)) {
    fail(`Missing file for baseline text check: ${file}`);
    continue;
  }

  const content = fs.readFileSync(absolutePath, 'utf8');
  if (content.includes(pattern)) {
    fail(`${file} still contains stale text "${pattern}". ${reason}`);
  }
}


const allowedDevRuleFiles = new Set([
  'development-session-rules.md',
  'development-workflows.md',
]);
const devRuleDir = resolveRepoPath('docs/dev-rule');
if (fs.existsSync(devRuleDir)) {
  for (const entry of fs.readdirSync(devRuleDir, { withFileTypes: true })) {
    if (entry.isFile() && !allowedDevRuleFiles.has(entry.name)) {
      fail(`docs/dev-rule must contain durable rules/standards only. Unexpected file: docs/dev-rule/${entry.name}`);
    }
  }
}

if (process.exitCode) {
  process.exit();
}

console.log('Baseline cleanup validation passed.');
