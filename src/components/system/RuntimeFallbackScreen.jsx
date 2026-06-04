import AppCrashScreen from './AppCrashScreen';
import { recoveryReasonCodes } from '../../lib/runtime/recoveryReasonCodes';

function isDeploymentUpdateIssue(issue) {
  return issue?.reasonCode === recoveryReasonCodes.deploymentUpdateMismatch;
}

export default function RuntimeFallbackScreen({
  issue,
  onRetry,
  onResetLocalState,
  onReload,
}) {
  if (isDeploymentUpdateIssue(issue)) {
    return (
      <AppCrashScreen
        scope="app"
        eyebrow="Update needed"
        title={issue?.title || 'fitmacros was updated'}
        description={
          issue?.description ||
          'Reload fitmacros to continue with the latest version. Your saved data is safe.'
        }
        supportingText="This usually happens when a deployment finishes while the app is already open. Reloading is the safest way to reconnect to the current app files."
        onRetry={onReload}
        primaryActionLabel="Reload fitmacros"
      />
    );
  }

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
