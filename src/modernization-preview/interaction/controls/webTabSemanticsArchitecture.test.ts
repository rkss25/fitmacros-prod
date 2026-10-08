import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), 'utf8');

describe('MP-IH7 web tab selected-state runtime boundary', () => {
  it('emits explicit web aria-selected for the authenticated Bottom Nav', () => {
    const shells = read('src/modernization-preview/components/Shells.tsx');
    expect(shells).toContain("Platform.OS === 'web' ? ({ 'aria-selected': active } as any) : {}");
    expect(shells).toContain('accessibilityState={{ selected: active }}');
  });

  it('emits explicit web aria-selected from every shared tab/segmented path', () => {
    const controls = read('src/modernization-preview/components/Controls.tsx');
    expect(controls).toContain('function webTabSelectedProps(selected: boolean)');
    expect(controls).toContain("{ 'aria-selected': selected }");
    expect(controls).toContain('{...webTabSelectedProps(selected)}');
    expect(controls).toContain("{...(accessibilityRole === 'tab' ? webTabSelectedProps(selected) : {})}");
    expect(controls).toContain('{...webTabSelectedProps(customSelected || calendarActive)}');
  });
});
