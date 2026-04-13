export default function PublicPageShell({ children, width = 'var(--public-content-max-width)', style = {} }) {
  return (
    <div
      style={{
        width: '100%',
        maxWidth: width,
        margin: '0 auto',
        padding: '0 max(16px, env(safe-area-inset-right, 16px)) 0 max(16px, env(safe-area-inset-left, 16px))',
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
