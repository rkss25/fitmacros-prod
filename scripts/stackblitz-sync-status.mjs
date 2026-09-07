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

try {
  const fetch = runGit(['fetch', 'origin'], { allowFailure: true });
  if (!fetch.ok) {
    console.error('fitmacros StackBlitz sync status could not refresh origin.');
    console.error(fetch.stderr || fetch.stdout || 'git fetch origin failed.');
    console.error('No repository files or refs were intentionally changed by this helper beyond the attempted fetch.');
    process.exit(1);
  }

  const branch = runGit(['branch', '--show-current']).stdout || '(detached/unknown)';
  const localHead = runGit(['rev-parse', 'HEAD']).stdout;
  const originMain = runGit(['rev-parse', 'origin/main']).stdout;
  const status = runGit(['status', '--short']).stdout;
  const clean = status.length === 0;
  const onMain = branch === 'main';
  const sameCommit = localHead === originMain;

  console.log('fitmacros StackBlitz sync status');
  console.log('');
  console.log(`Current branch: ${branch}`);
  console.log(`Local HEAD: ${localHead}`);
  console.log(`GitHub origin/main: ${originMain}`);
  console.log(`Working tree: ${clean ? 'clean' : 'has local changes'}`);
  console.log('');

  if (onMain && sameCommit && clean) {
    console.log('Result: IN SYNC');
    console.log('StackBlitz main matches GitHub origin/main.');
  } else if (!onMain) {
    console.log('Result: DIFFERENT BRANCH');
    console.log('No changes were made. This checkout is not on main, so it is not treated as synchronized with origin/main.');
  } else if (!sameCommit) {
    console.log('Result: OUT OF SYNC');
    console.log('No changes were made. Local main and GitHub origin/main point to different commits.');
  } else {
    console.log('Result: LOCAL CHANGES');
    console.log('No changes were made. Local main matches origin/main, but the working tree contains local changes.');
  }

  if (!clean) {
    console.log('');
    console.log('Working-tree changes:');
    console.log(status);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
