import PublicPageShell from './PublicPageShell';

export default function PublicSection({
  children,
  divider = false,
  tone = 'default',
  density = 'default',
  width,
  shellStyle = {},
  contentStyle = {},
}) {
  const paddingY = density === 'tight' ? '40px' : density === 'loose' ? '72px' : '56px';
  const background = tone === 'soft' ? 'color-mix(in srgb, var(--surface) 42%, transparent)' : 'transparent';

  return (
    <section
      style={{
        width: '100%',
        borderTop: divider ? '1px solid var(--border)' : 'none',
        background,
      }}
    >
      <PublicPageShell width={width} style={shellStyle}>
        <div style={{ padding: `${paddingY} 0`, ...contentStyle }}>{children}</div>
      </PublicPageShell>
    </section>
  );
}
