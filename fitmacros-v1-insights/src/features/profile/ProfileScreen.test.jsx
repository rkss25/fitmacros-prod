import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const projectRoot = process.cwd();
const profileScreenPath = path.join(
  projectRoot,
  'src',
  'features',
  'profile',
  'ProfileScreen.jsx'
);

describe('ProfileScreen guidance surface', () => {
  it('does not render shared target guidance in update mode anymore', () => {
    const sourceText = fs.readFileSync(profileScreenPath, 'utf8');

    expect(sourceText).not.toContain('TARGET GUIDANCE');
    expect(sourceText).not.toContain('EngineGuidanceSection');
    expect(sourceText).not.toContain('useCoreEngineInsights');
  });
});
