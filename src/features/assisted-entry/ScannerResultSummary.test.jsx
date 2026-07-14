import { readFileSync } from 'node:fs';

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import ScannerResultSummary from './ScannerResultSummary';

afterEach(() => {
  cleanup();
});

function metricCard(label) {
  return screen.getByText(label).closest('[class*="metricCard"]');
}

function metricIcon(card) {
  return card.querySelector('[class*="metricIcon"] svg');
}

function metricCorners(card) {
  return card.querySelectorAll('[class*="metricCorner"]');
}

describe('ScannerResultSummary', () => {
  it('renders the scanner result name and four metric cards from direct fields', () => {
    render(
      <ScannerResultSummary
        result={{
          name: 'apple',
          kcal: 104.4,
          proteinG: 0.3,
          carbsG: 27.8,
          fatG: 0.2,
        }}
      />
    );

    expect(screen.getByText('Apple')).toBeInTheDocument();
    expect(metricCard('Calorie')).toHaveTextContent('104');
    expect(metricCard('Protein')).toHaveTextContent('0.3g');
    expect(metricCard('Carbs')).toHaveTextContent('27.8g');
    expect(metricCard('Fat')).toHaveTextContent('0.2g');
    expect(metricCard('Calorie')).toHaveAttribute('data-tone', 'calories');
    expect(metricCard('Protein')).toHaveAttribute('data-tone', 'protein');
    expect(metricIcon(metricCard('Carbs'))).toBeInTheDocument();
    expect(metricCorners(metricCard('Calorie'))).toHaveLength(4);
    expect(screen.getByLabelText('Apple. 104 calories, 0.3g protein, 27.8g carbs, 0.2g fat.')).toBeInTheDocument();
  });

  it('formats scanner result names and falls back to totals fields', () => {
    render(
      <ScannerResultSummary
        result={{
          productName: 'protein bar',
          totals: {
            calories: 220,
            protein: 20,
            carbs: 24,
            fat: 7,
          },
        }}
      />
    );

    expect(screen.getByText('Protein Bar')).toBeInTheDocument();
    expect(metricCard('Calorie')).toHaveTextContent('220');
    expect(metricCard('Protein')).toHaveTextContent('20g');
    expect(metricCard('Carbs')).toHaveTextContent('24g');
    expect(metricCard('Fat')).toHaveTextContent('7g');
  });

  it('uses component foods for generic multi-food scanner names', () => {
    render(
      <ScannerResultSummary
        result={{
          type: 'food_photo',
          estimatedFoodName: 'Scanned meal',
          foods: [
            { name: 'apple' },
            { name: 'century tuna caldereta' },
            { name: 'white rice' },
          ],
          totals: {
            calories: 380,
            protein: 12.5,
            carbs: 78,
            fat: 3.2,
          },
        }}
      />
    );

    expect(screen.getByText('Apple + Century Tuna Caldereta + 1 more')).toBeInTheDocument();
    expect(metricCard('Calorie')).toHaveTextContent('380');
    expect(metricCard('Protein')).toHaveTextContent('12.5g');
    expect(metricCard('Carbs')).toHaveTextContent('78g');
    expect(metricCard('Fat')).toHaveTextContent('3.2g');
  });
  it('keeps the whole scanner status surface and metric corners on shared rounded radius tokens', () => {
    const summaryCss = readFileSync('src/features/assisted-entry/ScannerResultSummary.module.css', 'utf8');
    const cameraCss = readFileSync('src/components/ui/InAppCameraPanel.module.css', 'utf8');

    expect(summaryCss).toContain('--scanner-result-radius: var(--radius-app-card, var(--radius-lg));');
    expect(summaryCss).toContain('--scanner-metric-corner-radius: var(--radius-sm);');
    expect(summaryCss).toContain('border-radius: var(--scanner-result-radius);');
    expect(summaryCss).toContain('border-top-left-radius: var(--scanner-metric-corner-radius);');
    expect(summaryCss).toContain('border-top-right-radius: var(--scanner-metric-corner-radius);');
    expect(summaryCss).toContain('border-bottom-left-radius: var(--scanner-metric-corner-radius);');
    expect(summaryCss).toContain('border-bottom-right-radius: var(--scanner-metric-corner-radius);');
    expect(summaryCss).not.toContain('border-radius: 0;');
    expect(summaryCss).not.toContain('border-radius: 999px;');
    expect(cameraCss).toContain('--camera-status-radius: var(--radius-app-card, var(--radius-lg));');
    expect(cameraCss).toContain('--camera-status-background: color-mix(in srgb, #101010 64%, transparent);');
    expect(cameraCss).toContain('border-radius: var(--camera-status-radius);');
    expect(cameraCss).toContain(".statusOverlay[data-busy='true']");
    expect(cameraCss).not.toContain("border-radius: 20px;");
  });

});
