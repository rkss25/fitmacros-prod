import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'src');

const INCLUDED_EXTENSIONS = new Set(['.jsx', '.js']);
const IGNORED_PARTS = new Set(['node_modules', 'dist', 'coverage']);

function walk(dir) {
  const results = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_PARTS.has(entry.name)) continue;

    const absolutePath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(absolutePath));
      continue;
    }

    if (INCLUDED_EXTENSIONS.has(path.extname(entry.name))) {
      results.push(absolutePath);
    }
  }

  return results;
}

function toRepoPath(absolutePath) {
  return absolutePath
    .replaceAll('\\', '/')
    .replace(`${ROOT.replaceAll('\\', '/')}/`, '');
}

function countMatches(source, pattern) {
  return [...source.matchAll(pattern)].length;
}

function classifyFile(repoPath) {
  if (repoPath.includes('/components/ui/')) return 'shared-ui';
  if (repoPath.includes('/components/layout/')) return 'layout';
  if (repoPath.includes('/features/public/')) return 'public-page';
  if (repoPath.includes('/features/')) return 'feature';
  if (repoPath.includes('/styles/')) return 'style-system';
  return 'other';
}

const files = walk(SRC_DIR);
const inventory = [];

for (const absolutePath of files) {
  const source = fs.readFileSync(absolutePath, 'utf8');
  const repoPath = toRepoPath(absolutePath);

  const stylePropCount = countMatches(source, /\sstyle=\{/g);
  const styleObjectCount = countMatches(source, /\bconst\s+\w*Style\w*\s*=\s*\{/g);
  const styleMapCount = countMatches(source, /\bconst\s+\w*Styles\w*\s*=\s*(?:Object\.freeze\()?[\s\n]*\{/g);
  const styleTagCount = countMatches(source, /<style[\s>]/g);
  const classNameCount = countMatches(source, /\sclassName=/g);

  if (stylePropCount || styleObjectCount || styleMapCount || styleTagCount) {
    inventory.push({
      file: repoPath,
      area: classifyFile(repoPath),
      styleProps: stylePropCount,
      styleObjects: styleObjectCount + styleMapCount,
      styleTags: styleTagCount,
      classNames: classNameCount,
    });
  }
}

inventory.sort((a, b) => {
  const weightA = a.styleTags * 100 + a.styleProps * 10 + a.styleObjects;
  const weightB = b.styleTags * 100 + b.styleProps * 10 + b.styleObjects;
  return weightB - weightA || a.file.localeCompare(b.file);
});

const totals = inventory.reduce(
  (acc, item) => {
    acc.files += 1;
    acc.styleProps += item.styleProps;
    acc.styleObjects += item.styleObjects;
    acc.styleTags += item.styleTags;
    acc.classNames += item.classNames;
    acc.byArea[item.area] = (acc.byArea[item.area] || 0) + 1;
    return acc;
  },
  {
    files: 0,
    styleProps: 0,
    styleObjects: 0,
    styleTags: 0,
    classNames: 0,
    byArea: {},
  },
);

console.log('Style ownership readiness inventory');
console.log('-----------------------------------');
console.log(`Files with JS-owned styling: ${totals.files}`);
console.log(`Inline style props: ${totals.styleProps}`);
console.log(`Static style objects/maps: ${totals.styleObjects}`);
console.log(`Inline <style> tags: ${totals.styleTags}`);
console.log(`ClassName usages in those files: ${totals.classNames}`);
console.log('');

console.log('Files by area:');
for (const [area, count] of Object.entries(totals.byArea).sort((a, b) => a[0].localeCompare(b[0]))) {
  console.log(`- ${area}: ${count}`);
}
console.log('');

console.log('Top files to consider during Phase 3 CSS ownership migration:');
for (const item of inventory.slice(0, 20)) {
  console.log(
    `- ${item.file} `
      + `(area=${item.area}, styleProps=${item.styleProps}, `
      + `styleObjects=${item.styleObjects}, styleTags=${item.styleTags}, classNames=${item.classNames})`,
  );
}

console.log('');
console.log('This inventory is informational and does not fail CI.');
