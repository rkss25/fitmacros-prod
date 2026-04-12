import AppCrashScreen from './AppCrashScreen';

export default function RuntimeFallbackScreen({
  issue,
  onRetry,
  onResetLocalState,
  onReload,
}) {
  const attempts = Math.max(Number(issue?.recoveryAttempts || 0), 0);
  const supportingText =
    attempts > 0
      ? `Recovery attempts in this tab: ${attempts}. Reset only clears approved client-side state and never removes server-backed logs, templates, billing, or premium entitlement data.`
      : 'Reset only clears approved client-side state and never removes server-backed logs, templates, billing, or premium entitlement data.';

  return (
    <AppCrashScreen
      scope="app"
      title={issue?.title || 'fitmacros could not recover safely'}
      description={
        issue?.description ||
        'A runtime safeguard stopped the app from failing silently. Try recovery options below before using a full reload.'
      }
      supportingText={supportingText}
      onRetry={onRetry}
      primaryActionLabel="Retry startup"
      onSecondaryAction={onResetLocalState}
      secondaryActionLabel="Reset unstable local state"
      onTertiaryAction={onReload}
      tertiaryActionLabel="Reload app"
    />
  );
}
