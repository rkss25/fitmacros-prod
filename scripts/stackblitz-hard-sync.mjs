import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function runGit(args, { allowFailure = false } = {}) {
  const result = spawnSync('git', args, {
    cwd: process.cwd(),
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  if (result.status !== 0 && !allowFailure) {
    const detail = (result.stderr || result.stdout || '').trim();
    throw new Error(`git ${args.join(' ')} failed${detail ? `: ${detail}` : ''}`);
  }

  return {
    ok: result.status === 0,
    stdout: (result.stdout || '').trim(),
    stderr: (result.stderr || '').trim(),
  };
}

function removeVisibleUntracked(repoRoot) {
  const status = runGit(['status', '--short']).stdout;
  const untracked = status
    .split('\n')
    .filter(Boolean)
    .filter((line) => line.startsWith('?? '))
    .map((line) => line.slice(3));

  for (const relativePath of untracked) {
    if (!relativePath || relativePath.startsWith('"')) {
      throw new Error(`Cannot safely remove quoted/unusual untracked path: ${relativePath || '(empty)'}`);
    }

    const target = path.resolve(repoRoot, relativePath);
    const rootWithSep = `${repoRoot}${path.sep}`;
    if (target === repoRoot || !target.startsWith(rootWithSep) || target === path.join(repoRoot, '.git') || target.startsWith(`${path.join(repoRoot, '.git')}${path.sep}`)) {
      throw new Error(`Refusing to remove unsafe path: ${relativePath}`);
    }

    fs.rmSync(target, { recursive: true, force: true });
    console.log(`Removed untracked: ${relativePath}`);
  }
}

try {
  const repoRoot = path.resolve(process.cwd());

  console.log('DESTRUCTIVE STACKBLITZ HARD SYNC');
  console.log('GitHub origin/main wins.');
  console.log('Tracked local modifications will be discarded.');
  console.log('Git-visible untracked files/directories will be removed.');
  console.log('No commit, push, tag, or recovery branch will be created.');
  console.log('');

  runGit(['fetch', 'origin']);
  const originMain = runGit(['rev-parse', 'origin/main']).stdout;
  console.log(`Target: origin/main @ ${originMain}`);

  // Discard tracked edits on the current checkout without moving its branch tip.
  runGit(['reset', '--hard', 'HEAD']);
  removeVisibleUntracked(repoRoot);

  const checkout = runGit(['checkout', 'main'], { allowFailure: true });
  if (!checkout.ok) {
    throw new Error(`Unable to checkout existing local main branch. Hard sync stopped: ${checkout.stderr || checkout.stdout || 'git checkout main failed.'}`);
  }

  runGit(['reset', '--hard', 'origin/main']);
  removeVisibleUntracked(repoRoot);

  const branch = runGit(['branch', '--show-current']).stdout;
  const localHead = runGit(['rev-parse', 'HEAD']).stdout;
  const finalOriginMain = runGit(['rev-parse', 'origin/main']).stdout;
  const status = runGit(['status', '--short']).stdout;

  if (branch !== 'main' || localHead !== finalOriginMain || status.length !== 0) {
    throw new Error('Hard sync did not finish in the required clean main == origin/main state.');
  }

  console.log('');
  console.log('StackBlitz hard sync complete.');
  console.log(`Branch: ${branch}`);
  console.log(`HEAD: ${localHead}`);
  console.log('Working tree: clean');
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
