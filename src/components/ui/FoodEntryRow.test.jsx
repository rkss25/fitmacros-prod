import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import FoodEntryRow from './FoodEntryRow';

const originalInnerWidth = window.innerWidth;
const originalInnerHeight = window.innerHeight;
const originalRequestAnimationFrame = window.requestAnimationFrame;
const originalCancelAnimationFrame = window.cancelAnimationFrame;

function makeRect({ left = 0, top = 0, width = 0, height = 0 } = {}) {
  return {
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  };
}

function renderFoodEntryRow() {
  return render(
    <FoodEntryRow
      name="Grilled salmon"
      category="Dinner"
      description="Pan-seared salmon with lemon and greens."
      foodIconId="salmon-fillet"
      kcal={430}
      proteinG={38}
      carbsG={18}
      fatG={21}
    />
  );
}

describe('FoodEntryRow', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 800,
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: 640,
    });
    Object.defineProperty(window, 'requestAnimationFrame', {
      configurable: true,
      writable: true,
      value: (callback) => {
        callback(0);
        return 1;
      },
    });
    Object.defineProperty(window, 'cancelAnimationFrame', {
      configurable: true,
      writable: true,
      value: () => {},
    });

    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function getMockRect() {
      const className = String(this.className || '');

      if (className.includes('triggerInnerWrap')) {
        return makeRect({ left: 64, top: 80, width: 296, height: 40 });
      }

      if (className.includes('popupPanel')) {
        return makeRect({ left: 0, top: 0, width: 292, height: 180 });
      }

      return makeRect();
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: originalInnerWidth,
    });
    Object.defineProperty(window, 'innerHeight', {
      configurable: true,
      writable: true,
      value: originalInnerHeight,
    });
    Object.defineProperty(window, 'requestAnimationFrame', {
      configurable: true,
      writable: true,
      value: originalRequestAnimationFrame,
    });
    Object.defineProperty(window, 'cancelAnimationFrame', {
      configurable: true,
      writable: true,
      value: originalCancelAnimationFrame,
    });
  });

  it('opens food details from the shared food icon trigger', async () => {
    renderFoodEntryRow();

    fireEvent.click(screen.getByRole('img', { name: /grilled salmon icon/i }));

    expect(await screen.findByRole('dialog', { name: /grilled salmon details/i })).toBeInTheDocument();
  });

  it('opens food details from the shared food name trigger', async () => {
    renderFoodEntryRow();

    fireEvent.click(screen.getByText('Grilled salmon'));

    expect(await screen.findByRole('dialog', { name: /grilled salmon details/i })).toBeInTheDocument();
  });

  it('renders food details inside the shared composer sheet', async () => {
    renderFoodEntryRow();

    fireEvent.click(screen.getByRole('img', { name: /grilled salmon icon/i }));

    expect(await screen.findByRole('dialog', { name: /grilled salmon details/i })).toBeInTheDocument();
    expect(screen.getByText('Pan-seared salmon with lemon and greens.')).toBeInTheDocument();
    expect(screen.getByText(/38g \(37%\)/i)).toBeInTheDocument();
  });
});
