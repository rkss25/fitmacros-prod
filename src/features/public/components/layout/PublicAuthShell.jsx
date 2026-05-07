import PublicPageShell from './PublicPageShell';

export default function PublicAuthShell({ children }) {
  return (
    <PublicPageShell>
      <div className="fm-public-auth-shell">
        <div className="fm-public-auth-shell__card">{children}</div>
      </div>
    </PublicPageShell>
  );
}
