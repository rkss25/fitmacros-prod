import { forwardRef } from 'react';

import styles from './Card.module.css';

const VARIANT_CLASSES = {
  default: styles.default,
  subtle: styles.subtle,
  flat: styles.flat,
  hero: styles.hero,
  soft: styles.soft,
  dashed: styles.dashed,
  outline: styles.outline,
};

const Card = forwardRef(function Card(
  {
    children,
    style = {},
    variant = 'default',
    padding = 'var(--card-padding-lg)',
    className = '',
    ...restProps
  },
  ref
) {
  const variantClassName = VARIANT_CLASSES[variant] || styles.default;
  const cardClassName = [
    styles.card,
    variantClassName,
    className,
  ].filter(Boolean).join(' ');

  return (
    <div
      ref={ref}
      {...restProps}
      data-uiux-card={variant}
      className={cardClassName}
      style={{
        '--card-padding': padding,
        ...style,
      }}
    >
      {children}
    </div>
  );
});

export default Card;
