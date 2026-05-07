import {
  getScrollableListMaxHeight,
  LIST_SCROLL_CONFIG,
  VERTICAL_SCROLL_REVEAL_CLASS,
} from '../../../lib/ui/scrollBehavior';
import { formatMacroSummary } from '../../../lib/utils/format';

export const HISTORY_RESULTS_MAX_HEIGHT = getScrollableListMaxHeight(
  LIST_SCROLL_CONFIG.historyDayBlocks
);
export const HISTORY_RESULTS_EXPANDED_STORAGE_KEY =
  'fitmacros.history.resultsExpanded';
export const HISTORY_EXPANDED_DAY_STORAGE_KEY =
  'fitmacros.history.expandedDayId';

export const HISTORY_PRIMARY_RANGE_OPTIONS = [
  { value: '7', label: '1W' },
  {
    value: '30',
    label: '1M',
    locked: true,
  },
  {
    value: '6m',
    label: '6M',
    locked: true,
  },
  {
    value: '1y',
    label: '1Y',
    locked: true,
  },
];

export const HISTORY_MORE_RANGE_OPTIONS = [
  {
    value: 'custom',
    label: 'CUSTOM',
    locked: true,
  },
];

export function formatAverageMacros(historyInsights) {
  return formatMacroSummary({
    proteinG: historyInsights.averageProtein,
    carbsG: historyInsights.averageCarbs,
    fatG: historyInsights.averageFat,
  });
}

export function getHistoryResultsScrollClassName(
  shouldScrollResults,
  scrollRevealClassName
) {
  return shouldScrollResults
    ? [VERTICAL_SCROLL_REVEAL_CLASS, scrollRevealClassName]
        .filter(Boolean)
        .join(' ')
    : '';
}

export function getHistoryResultsExpandedEntriesMaxHeight() {
  return getScrollableListMaxHeight(LIST_SCROLL_CONFIG.historyDetail);
}

export const dismissButtonStyle = {
  border: 'none',
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  fontWeight: 'var(--font-weight-medium)',
  padding: 0,
};
