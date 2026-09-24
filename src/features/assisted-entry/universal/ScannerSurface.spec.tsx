import { afterEach, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ScannerSurface from './ScannerSurface';
afterEach(cleanup);
it('keeps barcode lookup and result confirmation in the same shared flow', () => {
  const lookup = vi.fn(); const useResult = vi.fn();
  const { rerender } = render(<ScannerSurface open mode="barcode" onClose={() => {}} manualBarcode="1234567" onConfirm={lookup} />);
  fireEvent.click(screen.getByRole('button', { name: 'Look up' })); expect(lookup).toHaveBeenCalledOnce();
  rerender(<ScannerSurface open mode="barcode" onClose={() => {}} result={{ name: 'Oats', kcal: 330, proteinG: 20, carbsG: 40, fatG: 10 }} onConfirm={useResult} />);
  expect(useResult).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Use result' })); expect(useResult).toHaveBeenCalledOnce();
});
it('locks capture and dismissal while processing', () => {
  const close = vi.fn(); const capture = vi.fn();
  render(<ScannerSurface open mode="meal" busy onClose={close} onConfirm={capture} />);
  fireEvent.click(screen.getByRole('button', { name: 'Estimating…' }));
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(close).not.toHaveBeenCalled(); expect(capture).not.toHaveBeenCalled();
});
