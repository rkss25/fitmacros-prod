import process from 'node:process';
import { ESLint } from 'eslint';

async function main() {
  const rawArgs = process.argv.slice(2);

  const targets = [];
  let fix = false;
  let maxWarnings = Infinity;

  for (const argument of rawArgs) {
    if (argument === '--fix') {
      fix = true;
      continue;
    }

    if (argument.startsWith('--max-warnings=')) {
      const value = Number(argument.split('=')[1]);
      maxWarnings = Number.isFinite(value) ? value : Infinity;
      continue;
    }

    targets.push(argument);
  }

  const lintTargets = targets.length > 0 ? targets : ['.'];

  const eslint = new ESLint({
    fix,
  });

  const results = await eslint.lintFiles(lintTargets);

  if (fix) {
    await ESLint.outputFixes(results);
  }

  const formatter = await eslint.loadFormatter('stylish');
  const output = formatter.format(results);

  if (output) {
    process.stdout.write(output.endsWith('\n') ? output : `${output}\n`);
  }

  const errorCount = results.reduce(
    (total, result) => total + result.errorCount,
    0
  );
  const warningCount = results.reduce(
    (total, result) => total + result.warningCount,
    0
  );

  if (errorCount > 0) {
    process.exitCode = 1;
    return;
  }

  if (warningCount > maxWarnings) {
    process.stderr.write(
      `ESLint found ${warningCount} warning${
        warningCount === 1 ? '' : 's'
      }, which exceeds the allowed maximum of ${maxWarnings}.\n`
    );
    process.exitCode = 1;
  }
}

main().catch((error) => {
  const message =
    error instanceof Error ? error.stack || error.message : String(error);

  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});

// FILE: /scripts/run-eslint.mjs
