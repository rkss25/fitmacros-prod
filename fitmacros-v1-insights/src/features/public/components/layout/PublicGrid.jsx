/**
 * PublicGrid — responsive column grid.
 * All breakpoint logic for public page layouts lives here.
 *
 * Props:
 *   cols       — 1 | 2 | 3   (default: 1)
 *   divided    — bool — uses internal border lines between cells instead of gap
 *   children
 */
export default function PublicGrid({ cols = 1, divided = false, children, style = {} }) {
  const gridId = `fg-${cols}${divided ? 'd' : ''}`;

  return (
    <div data-fm-grid={gridId} style={{ ...gridBaseStyle, ...style }}>
      <style>{buildCSS(cols, divided, gridId)}</style>
      {children}
    </div>
  );
}

function buildCSS(cols, divided, gridId) {
  const sel = `[data-fm-grid="${gridId}"]`;
  const gap = divided ? 0 : 12;

  const desktopCols =
    cols === 3 ? 'repeat(3, 1fr)' :
    cols === 2 ? 'repeat(2, 1fr)' :
    '1fr';

  // 3-col goes to 2-col at tablet, everything goes 1-col at mobile
  const tabletCols = cols === 3 ? 'repeat(2, 1fr)' : '1fr';
  const mobileCols = '1fr';

  const dividerCSS = divided ? `
    /* Desktop: right border on all cells, remove on last in each row */
    ${sel} > * {
      border-right: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
    }
    ${sel} > *:nth-child(${cols}n) {
      border-right: none;
    }
    /* Remove bottom border from last row */
    ${sel} > *:nth-last-child(-n+${cols}) {
      border-bottom: none;
    }

    /* Tablet: 3-col grids become 2-col */
    @media (max-width: 768px) and (min-width: 481px) {
      ${cols === 3 ? `
        ${sel} > * {
          border-right: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }
        ${sel} > *:nth-child(2n) {
          border-right: none;
        }
        ${sel} > *:nth-last-child(-n+2) {
          border-bottom: none;
        }
        /* Restore bottom on items that aren't actually in the last row */
        ${sel} > *:nth-last-child(2):nth-child(odd):not(:nth-last-child(1)) {
          border-bottom: 1px solid var(--border);
        }
      ` : `
        ${sel} > * {
          border-right: none;
          border-bottom: 1px solid var(--border);
        }
        ${sel} > *:last-child {
          border-bottom: none;
        }
      `}
    }

    /* Mobile: all single column, only bottom borders */
    @media (max-width: 480px) {
      ${sel} > * {
        border-right: none !important;
        border-bottom: 1px solid var(--border) !important;
      }
      ${sel} > *:last-child {
        border-bottom: none !important;
      }
    }
  ` : '';

  return `
    ${sel} {
      grid-template-columns: ${desktopCols};
      gap: ${gap}px;
    }
    @media (max-width: 768px) {
      ${sel} {
        grid-template-columns: ${tabletCols};
      }
    }
    @media (max-width: 480px) {
      ${sel} {
        grid-template-columns: ${mobileCols};
      }
    }
    ${dividerCSS}
  `;
}

const gridBaseStyle = {
  display: 'grid',
  width: '100%',
};
