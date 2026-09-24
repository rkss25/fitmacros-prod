import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const filesWithPassiveReadUi = [
  'src/stores/dailyLogStore.readActions.js',
  'src/stores/templateStore.readActions.js',
  'src/features/history/lib/useHistoryScreenController.js',
  'src/features/quick-log/useFoodLogController.js',
];

const noisyPassiveReadCopy = [
  'Unable to load entries for the selected day.',
  'Unable to load day entries.',
  'Unable to load the day summary.',
  'Unable to load history.',
  'Unable to load more history.',
  'Unable to load your meal library right now.',
  'Missing or insufficient permissions.',
];

describe('passive read UX source guards', () => {
  it('does not contain noisy passive-read copy in the touched read surfaces', () => {
    const combinedSource = filesWithPassiveReadUi
      .map((filePath) => fs.readFileSync(filePath, 'utf8'))
      .join('\n');

    noisyPassiveReadCopy.forEach((copy) => {
      expect(combinedSource).not.toContain(copy);
    });
  });

  it('marks History and Quick Log hydration reads as quiet prefetches', () => {
    const historyController = fs.readFileSync(
      'src/features/history/lib/useHistoryScreenController.js',
      'utf8'
    );
    const quickLogScreen = fs.readFileSync(
      'src/features/quick-log/useFoodLogController.js',
      'utf8'
    );

    expect(historyController).toContain(
      'loadHistoryEntries(user.uid, dayId, { prefetch: true })'
    );
    expect(quickLogScreen).toContain(
      'loadHistoryEntries(user.uid, day.dayId, { prefetch: true })'
    );
  });

  it('keeps passive screen errors out of inline app-card notice surfaces', () => {
    const dashboardScreen = fs.readFileSync(
      'src/features/dashboard/DashboardScreen.jsx',
      'utf8'
    );
    const historyScreen = fs.readFileSync(
      'src/features/history/HistoryScreen.jsx',
      'utf8'
    );
    const networkBanner = fs.readFileSync(
      'src/components/system/NetworkStatusBanner.jsx',
      'utf8'
    );

    expect(dashboardScreen).not.toContain('InlineNotice');
    expect(historyScreen).not.toContain('InlineNotice');
    expect(networkBanner).not.toContain('NetworkStatusBanner.module.css');
    expect(networkBanner).toContain('showFeedbackToast');
  });
});
