import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import ScannerResultSummary from './ScannerResultSummary';

describe('ScannerResultSummary', () => {
  it('renders compact name and macro summary from scanner result fields', () => {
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
    expect(screen.getByText('104 kcal · 0.3g P · 27.8g C · 0.2g F')).toBeInTheDocument();
  });

  it('formats compact scanner result names and falls back to totals fields', () => {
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
    expect(screen.getByText('220 kcal · 20g P · 24g C · 7g F')).toBeInTheDocument();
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
    expect(screen.getByText('380 kcal · 12.5g P · 78g C · 3.2g F')).toBeInTheDocument();
  });

});
