import { forwardRef } from 'react';

const Card = forwardRef(function Card(
  {
    children,
    style = {},
    variant = 'default',
    padding = 'var(--card-padding-lg)',
    ...restProps
  },
  ref
) {
  const variantStyle =
    variant === 'hero'
      ? heroCardStyle
      : variant === 'subtle'
        ? subtleCardStyle
        : variant === 'flat'
          ? flatCardStyle
          : defaultCardStyle;

  return (
    <div
      ref={ref}
      {...restProps}
      style={{
        ...baseCardStyle,
        ...variantStyle,
        padding,
        ...style,
      }}
    >
      {children}
    </div>
  );
});

export default Card;

const baseCardStyle = {
  width: '100%',
  maxWidth: '100%',
  borderRadius: 'var(--radius-lg)',
  boxSizing: 'border-box',
  minWidth: 0,
};

const defaultCardStyle = {
  background: 'var(--surface-elevated)',
  border: '1px solid var(--border)',
  boxShadow: 'var(--shadow-sm)',
};

const subtleCardStyle = {
  background: 'var(--surface)',
  border: '1px solid var(--divider)',
  boxShadow: 'none',
};

const flatCardStyle = {
  background: 'transparent',
  border: '1px solid var(--divider)',
  boxShadow: 'none',
};

const heroCardStyle = {
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--surface-strong) 90%, transparent) 0%, var(--surface) 100%)',
  border: '1px solid var(--border)',
  boxShadow: 'var(--shadow-md)',
};

// FILE: /src/components/ui/Card.jsx
