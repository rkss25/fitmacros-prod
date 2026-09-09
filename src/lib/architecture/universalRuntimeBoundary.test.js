import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const projectRoot = process.cwd();
const runtimeRoots = ['brain', 'domain', 'state'].map((segment) => path.join(projectRoot, 'src', 'runtime', segment));
const sourceExtensions = new Set(['.js', '.jsx', '.ts', '.tsx']);

function walkSourceFiles(directory) {
  const files = [];

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkSourceFiles(entryPath));
    } else if (sourceExtensions.has(path.extname(entry.name)) && !entry.name.includes('.test.')) {
      files.push(entryPath);
    }
  }

  return files;
}

describe('universal Brain/domain runtime boundary', () => {
  it('keeps Brain/domain/state compatibility code free of UI, store, provider and browser/native SDK ownership', () => {
    const forbiddenTokens = [
      '@/features/',
      '@/components/',
      '@/stores/',
      '@/platform/',
      '@/data/firebase/',
      '@/lib/firebase/',
      '@capacitor/',
      '@revenuecat/purchases-capacitor',
      '@react-native-firebase/',
      'expo-camera',
      'expo-haptics',
      'expo-notifications',
      'window.',
      'document.',
      'navigator.',
      'Platform.OS',
    ];
    const violations = [];

    for (const runtimeRoot of runtimeRoots) {
      for (const filePath of walkSourceFiles(runtimeRoot)) {
        const source = fs.readFileSync(filePath, 'utf8');
        for (const token of forbiddenTokens) {
          if (source.includes(token)) {
            violations.push({
              file: path.relative(projectRoot, filePath),
              token,
            });
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('keeps the Brain runtime on the existing public engine boundary', () => {
    const source = fs.readFileSync(
      path.join(projectRoot, 'src', 'runtime', 'brain', 'brainRuntime.ts'),
      'utf8'
    );

    expect(source).toContain("from '@/core/engine/publicRuntime'");
    expect(source).not.toMatch(/@\/core\/engine\/(?!publicRuntime)/);
  });
});
