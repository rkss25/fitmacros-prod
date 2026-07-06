import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

const source = readFileSync(resolve(process.cwd(), 'src/components/ui/DisclosureMotion.jsx'), 'utf8');
const hook = readFileSync(resolve(process.cwd(), 'src/components/ui/useDisclosurePresence.js'), 'utf8');
const css = readFileSync(resolve(process.cwd(), 'src/components/ui/DisclosureMotion.module.css'), 'utf8');
const logSection = readFileSync(resolve(process.cwd(), 'src/components/ui/LogSectionCard.jsx'), 'utf8');
const guidanceCard = readFileSync(resolve(process.cwd(), 'src/components/ui/GuidanceSummaryCard.jsx'), 'utf8');
const insightsList = readFileSync(resolve(process.cwd(), 'src/components/ui/EngineSmartInsightsList.jsx'), 'utf8');
const historyCard = readFileSync(resolve(process.cwd(), 'src/features/history/components/HistoryResultsDayCard.jsx'), 'utf8');
const wikiScreen = readFileSync(resolve(process.cwd(), 'src/features/wiki/FitmacrosWikiScreen.jsx'), 'utf8');

describe('DisclosureMotion shared expand/collapse contract', () => {
  it('keeps expand/collapse motion centralized and token-driven', () => {
    expect(source).toContain('useDisclosurePresence');
    expect(source).toContain('data-disclosure-motion="true"');
    expect(source).toContain('data-motion-state={motionState}');
    expect(hook).toContain('shouldRender');
    expect(hook).toContain('motionState');
    expect(hook).toContain('scheduleFrame');
    expect(hook).toContain('cancelFrame');
    expect(hook).toContain('clearScheduledWork');
    expect(css).toContain('grid-template-rows');
    expect(css).toContain('var(--motion-duration-disclosure-enter');
    expect(css).toContain('var(--motion-duration-disclosure-exit');
    expect(css).toContain('var(--motion-distance-disclosure');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  });

  it('uses DisclosureMotion from shared expandable/dropdown-like surfaces', () => {
    expect(logSection).toContain('<DisclosureMotion open={expanded}');
    expect(guidanceCard).toContain('<DisclosureMotion open={expanded && canExpand}');
    expect(insightsList).toContain('<DisclosureMotion open={expanded}');
    expect(historyCard).toContain('<DisclosureMotion open={isExpanded}');
    expect(wikiScreen).toContain('<DisclosureMotion open={expanded}');
  });
});
