import PublicPageLayout from './PublicPageLayout';

export default function LandingPage({ children }) {
  return (
    <PublicPageLayout
      eyebrow="Focused macro tracking"
      title="Simple macro tracking that stays true to your routine."
      description="fitmacros is built for people who log often, eat similarly, and want a cleaner daily workflow for targets, templates, and progress."
      showLogin={false}
    >
      <div style={loginWrapStyle}>{children}</div>
    </PublicPageLayout>
  );
}

const loginWrapStyle = {
  width: '100%',
};
