const SPACING_CLASS_NAMES = {
  default: '',
  publicHero: 'fm-public-page-shell--public-hero',
};

export default function PublicPageShell({ children, spacing = 'default' }) {
  const spacingClassName = SPACING_CLASS_NAMES[spacing] || SPACING_CLASS_NAMES.default;
  const className = ['fm-public-page-shell', spacingClassName].filter(Boolean).join(' ');

  return (
    <div className={className}>
      {children}
    </div>
  );
}
