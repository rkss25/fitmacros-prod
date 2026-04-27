import PublicPageShell from './PublicPageShell';

export default function PublicSection({
  children,
  divider = false,
  tone = 'default',
  density = 'default',
}) {
  const className = [
    'fm-public-section',
    divider ? 'fm-public-section--divider' : '',
    tone === 'soft' ? 'fm-public-section--soft' : '',
  ].filter(Boolean).join(' ');

  const contentClassName = [
    'fm-public-section__content',
    density === 'tight' ? 'fm-public-section__content--tight' : '',
    density === 'loose' ? 'fm-public-section__content--loose' : '',
  ].filter(Boolean).join(' ');

  return (
    <section className={className}>
      <PublicPageShell>
        <div className={contentClassName}>{children}</div>
      </PublicPageShell>
    </section>
  );
}
