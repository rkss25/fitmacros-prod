export default function StandalonePageShell({ children }) {
  return (
    <div style={shellStyle}>
      <main style={mainStyle}>{children}</main>
    </div>
  );
}

const shellStyle = {
  minHeight: 'max(100vh, var(--app-height))',
  background: 'var(--bg)',
  color: 'var(--text)',
  padding:
    'max(20px, var(--safe-area-top)) max(16px, var(--safe-area-right)) max(28px, var(--safe-area-bottom)) max(16px, var(--safe-area-left))',
  boxSizing: 'border-box',
};

const mainStyle = {
  maxWidth: 'var(--content-max-width)',
  margin: '0 auto',
};
