import PublicPageShell from './PublicPageShell';

export default function PublicAuthShell({ children, labelledBy = undefined }) {
  return (
    <PublicPageShell>
      <section className="fm-public-auth-shell" aria-labelledby={labelledBy}>
        <div className="fm-public-auth-shell__card">{children}</div>
      </section>
    </PublicPageShell>
  );
}
