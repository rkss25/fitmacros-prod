import { afterEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import TodaySurface, { type TodaySurfaceProps } from './TodaySurface';

vi.mock('@/lib/firebase/foodImageRepo', () => ({ getFoodImageDownloadUrl: vi.fn(async () => '') }));
const entry = { id: 'food-1', templateId: 'meal-1', templateName: 'Avocado toast', description: 'Wholegrain toast', servings: 1, kcal: 400, proteinG: 15, carbsG: 40, fatG: 20 };
const props = (): TodaySurfaceProps => ({
  dateLabel: 'Thursday, Sep 24', totals: { kcal: 400, proteinG: 15, carbsG: 40, fatG: 20 }, target: { kcal: 2000, proteinG: 120, carbsG: 240, fatG: 60 }, remainingCalories: 1600,
  groups: [{ key: 'breakfast', label: 'Breakfast', totals: { kcal: 400 }, itemCount: 1, entries: [entry] }, { key: 'lunch', label: 'Lunch', totals: { kcal: 0 }, itemCount: 0, entries: [] }],
  guidance: [{ id: 'g1', title: 'A steady start', description: 'Your logged breakfast is included in today’s totals.' }, { id: 'g2', title: 'Next meal', description: 'Additional guidance.' }],
  templatesById: { 'meal-1': { id: 'meal-1', favorite: false } }, onAddFood: vi.fn(), onDelete: vi.fn(), onFavorite: vi.fn(),
});
afterEach(cleanup);
describe('shared React Native Today surface', () => {
  it('uses provided engine totals and exposes the progress value', () => {
    render(<TodaySurface {...props()} />);
    expect(screen.getByText('1,600')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Daily calories' })).toHaveAttribute('aria-valuenow', '20');
    expect(screen.getByText('kcal remaining')).toBeInTheDocument();
  });
  it('preserves signed over-target meaning and caps only the visual track', () => {
    render(<TodaySurface {...props()} totals={{ kcal: 2200 }} remainingCalories={-200} />);
    expect(screen.getByText('kcal over target')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '2,200 of 2,000 kcal');
  });
  it('does not present loading or missing-target values as remaining calories', () => {
    const { rerender } = render(<TodaySurface {...props()} pending />);
    expect(screen.getByText('Loading your day')).toBeInTheDocument();
    expect(screen.queryByText('1,600')).not.toBeInTheDocument();
    rerender(<TodaySurface {...props()} target={{}} />);
    expect(screen.getByText('Set your daily target')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow');
  });
  it('opens food logging from primary and meal actions', () => {
    const p = props(); render(<TodaySurface {...p} />);
    fireEvent.click(screen.getByRole('button', { name: /Add food$/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Add food from Lunch' }));
    expect(p.onAddFood).toHaveBeenCalledTimes(2);
  });
  it('expands all guidance and toggles meal rows without deleting them', () => {
    const p = props(); render(<TodaySurface {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'Expand guidance' }));
    expect(screen.getByText('Additional guidance.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Collapse Breakfast' }));
    expect(screen.queryByRole('button', { name: 'View Avocado toast' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand Breakfast' }));
    expect(screen.getByRole('button', { name: 'View Avocado toast' })).toBeInTheDocument();
    expect(p.onDelete).not.toHaveBeenCalled();
  });
  it('keeps detail, favorite and confirmed-delete actions attached to the correct records', async () => {
    const p = props(); render(<TodaySurface {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'View Avocado toast' }));
    await waitFor(() => expect(screen.getByText('Wholegrain toast')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Add to favorites' }));
    expect(p.onFavorite).toHaveBeenCalledWith(p.templatesById!['meal-1']);
    fireEvent.click(screen.getByRole('button', { name: 'Delete food' }));
    expect(p.onDelete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Keep food' }));
    expect(p.onDelete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Delete food' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));
    expect(p.onDelete).toHaveBeenCalledWith(entry);
  });
  it('keeps a failed deletion visible and prevents a repeated in-flight action', async () => {
    const p = props(); const { rerender } = render(<TodaySurface {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'View Avocado toast' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Delete food' }));
    rerender(<TodaySurface {...p} busyEntryId="food-1" />);
    expect(screen.getByRole('button', { name: 'Deleting…' })).toHaveAttribute('aria-disabled', 'true');
    rerender(<TodaySurface {...p} error="Unable to delete." />);
    expect(screen.getAllByText('Unable to delete.').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Confirm delete' })).not.toHaveAttribute('aria-disabled', 'true');
  });
  it('dismisses stale details when the record disappears after a successful deletion', async () => {
    const p = props(); const { rerender } = render(<TodaySurface {...p} />);
    fireEvent.click(screen.getByRole('button', { name: 'View Avocado toast' }));
    await screen.findByRole('button', { name: 'Delete food' });
    rerender(<TodaySurface {...p} groups={p.groups.map((g) => ({ ...g, entries: [], itemCount: 0 }))} />);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Delete food' })).not.toBeInTheDocument());
  });
});
