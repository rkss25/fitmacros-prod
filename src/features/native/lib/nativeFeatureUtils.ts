export function parseIsoDate(value: unknown, fallback = new Date(2000, 0, 1)): Date {
  const text = String(value || '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return fallback;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  return Number.isNaN(date.getTime()) ? fallback : date;
}

export function formatIsoDate(value: Date): string {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDayLabel(dayId: unknown): string {
  const text = String(dayId || '').trim();
  const date = parseIsoDate(text, new Date());
  if (!text) return 'Day';
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
  });
}

export function toNumberText(value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  return String(value);
}

export function toFiniteNumber(value: unknown, fallback = 0): number {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
}

export function formatMacroSummary(record: Record<string, unknown> | null | undefined): string {
  const value = record || {};
  return `${Math.round(toFiniteNumber(value.kcal))} kcal · ${Math.round(toFiniteNumber(value.proteinG))}g P · ${Math.round(toFiniteNumber(value.carbsG))}g C · ${Math.round(toFiniteNumber(value.fatG))}g F`;
}
