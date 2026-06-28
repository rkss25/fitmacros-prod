import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

const requiredFiles = [
  'README.md',
  'CHANGELOG.md',
  'DELETIONS.md',
  'docs/README.md',
  'docs/dev-rule/development-session-rules.md',
  'docs/dev-rule/pwa-screen-finalization-and-native-mobile-plan.md',
  'docs/dev-rule/pwa-installability-and-offline-shell.md',
  'docs/dev-rule/auth-provider-foundation-hardening.md',
  'docs/dev-rule/firebase-operation-inventory.md',
  'public/og-image.svg',
];

const forbiddenPaths = [
  'DELETE_MANIFEST.md',
  'src/components/layout/SectionHeaderBlock.jsx',
  'src/components/layout/SectionHeaderBlock.module.css',
  'src/components/ui/LogInfoPopup.jsx',
  'src/components/ui/LogInfoPopup.module.css',
  'src/features/public/components/PublicFormSubmitState.jsx',
  'src/features/dashboard/components/hero/CalorieHistoryHeroCard.jsx',
  'src/features/dashboard/components/hero/MacroTrendHeroCard.jsx',
  'src/features/dashboard/components/hero/heroCardPrimitives.js',
  'src/features/dashboard/components/hero/DashboardHeroCards.module.css',
  'src/app/AuthenticatedShell.module.css',
  'src/components/ui/AnalyticsSectionFrame.module.css',
  'src/features/history/components/HistoryCustomRangeModal.module.css',
  'src/features/insights/components/InsightsHighlightsSection.module.css',
  'src/features/more/MoreScreen.module.css',
];

const staleTextPatterns = [
  {
    file: 'index.html',
    pattern: 'og-image.png',
    reason: 'Open Graph/Twitter metadata must point to the committed SVG asset unless a real PNG is added in the same change.',
  },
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

if (process.exitCode) {
  process.exit();
}

console.log('Baseline cleanup validation passed.');
