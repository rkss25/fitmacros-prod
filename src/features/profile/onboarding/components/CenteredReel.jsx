import { useRef } from 'react';

import { REEL_ITEM_HEIGHT, clampNumber } from '../utils';
import {
  reelBandStyle,
  reelGhostItemStyle,
  reelItemStyle,
  reelShellStyle,
} from '../styles';

export default function CenteredReel({ options, value, onChange, width = 220 }) {
  const selectedIndex = Math.max(
    options.findIndex((option) => String(option.value) === String(value)),
    0
  );
  const touchRef = useRef({ startY: 0, locked: false });

  function moveSelection(direction) {
    const nextIndex = clampNumber(selectedIndex + direction, 0, options.length - 1);
    onChange(options[nextIndex].value);
  }

  const visibleItems = [-2, -1, 0, 1, 2].map((offset) => {
    const index = selectedIndex + offset;
    const option = options[index];
    return {
      option,
      offset,
      index,
      isMissing: !option,
    };
  });

  return (
    <div
      style={{ ...reelShellStyle, width }}
      onWheel={(event) => {
        event.preventDefault();
        moveSelection(event.deltaY > 0 ? 1 : -1);
      }}
      onTouchStart={(event) => {
        touchRef.current = {
          startY: event.touches[0]?.clientY || 0,
          locked: false,
        };
      }}
      onTouchMove={(event) => {
        const currentY = event.touches[0]?.clientY || 0;
        const deltaY = touchRef.current.startY - currentY;
        if (Math.abs(deltaY) < 14 || touchRef.current.locked) return;
        moveSelection(deltaY > 0 ? 1 : -1);
        touchRef.current = { startY: currentY, locked: true };
      }}
      onTouchEnd={() => {
        touchRef.current = { startY: 0, locked: false };
      }}
      role="listbox"
      aria-activedescendant={`reel-option-${selectedIndex}`}
    >
      <div style={reelBandStyle} />
      {visibleItems.map(({ option, offset, index, isMissing }) => {
        if (isMissing) {
          return (
            <div
              key={`empty-${offset}`}
              style={{ ...reelGhostItemStyle, transform: `translateY(${offset * REEL_ITEM_HEIGHT}px)` }}
            />
          );
        }
        const isActive = offset === 0;
        const scale = offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.92 : 0.82;
        const opacity = offset === 0 ? 1 : Math.abs(offset) === 1 ? 0.46 : 0.16;
        return (
          <button
            key={`${option.value}-${index}`}
            id={`reel-option-${index}`}
            type="button"
            style={{
              ...reelItemStyle,
              transform: `translateY(${offset * REEL_ITEM_HEIGHT}px) scale(${scale})`,
              opacity,
              fontWeight: isActive ? 650 : 500,
            }}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
