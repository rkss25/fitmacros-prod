import { useEffect, useMemo, useState } from 'react';
import Text from '../../../components/ui/Text';

function readReducedMotionPreference() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function AnimatedTextBlock({
  lines = [],
  variant = 'pageTitle',
  lineVariant = 'body',
  staggerMs = 420,
  leadVariant = null,
  onComplete = null,
  align = 'left',
}) {
  const [visibleCount, setVisibleCount] = useState(readReducedMotionPreference() ? lines.length : 0);
  const reducedMotion = useMemo(() => readReducedMotionPreference(), []);

  useEffect(() => {
    if (reducedMotion) {
      setVisibleCount(lines.length);
      onComplete?.();
      return undefined;
    }

    setVisibleCount(0);
    const timers = lines.map((_, index) =>
      window.setTimeout(() => {
        setVisibleCount(index + 1);
        if (index === lines.length - 1) {
          onComplete?.();
        }
      }, 180 + index * staggerMs)
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [lines, onComplete, reducedMotion, staggerMs]);

  return (
    <div style={{ ...wrapStyle, alignItems: align === 'center' ? 'center' : 'flex-start', textAlign: align }}>
      {lines.map((line, index) => {
        const textVariant = index === 0 && leadVariant ? leadVariant : index === 0 ? variant : lineVariant;
        return (
          <Text
            key={`${line}-${index}`}
            as="div"
            variant={textVariant}
            style={{
              ...lineStyle,
              opacity: index < visibleCount ? 1 : 0,
              transform: index < visibleCount ? 'translateY(0)' : 'translateY(6px)',
            }}
          >
            {line}
          </Text>
        );
      })}
    </div>
  );
}

const wrapStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const lineStyle = {
  transition: 'opacity 260ms ease, transform 260ms ease',
};
