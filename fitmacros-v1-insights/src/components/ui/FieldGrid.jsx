export default function FieldGrid({
  children,
  minWidth = 'var(--responsive-field-min-width)',
  gap = '10px 12px',
  style = {},
}) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(auto-fit, minmax(${minWidth}, 1fr))`,
        gap,
        minWidth: 0,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
