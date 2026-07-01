export default function LandingPill({ children, className = '' }) {
  const classes = ['fm-landing-pill', className].filter(Boolean).join(' ');
  return <div className={classes}>{children}</div>;
}
