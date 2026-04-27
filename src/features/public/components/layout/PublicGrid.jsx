/**
 * PublicGrid — responsive column grid.
 * All breakpoint logic for public page layouts lives here.
 *
 * Props:
 *   cols       — 1 | 2 | 3 | 4  (default: 1)
 *   divided    — bool — uses internal border lines between cells instead of gap
 *   gap        — number in px, only used when divided=false (default: 12)
 *   children
 */
export default function PublicGrid({ cols = 1, divided = false, gap = 12, children }) {
  const normalizedCols = [1, 2, 3, 4].includes(cols) ? cols : 1;
  const normalizedGap = [0, 8, 12, 16, 20, 24, 28, 32].includes(gap) ? gap : 12;

  const className = [
    'fm-public-grid',
    `fm-public-grid--cols-${normalizedCols}`,
    divided ? 'fm-public-grid--divided' : `fm-public-grid--gap-${normalizedGap}`,
  ].filter(Boolean).join(' ');

  return (
    <div className={className}>
      {children}
    </div>
  );
}
