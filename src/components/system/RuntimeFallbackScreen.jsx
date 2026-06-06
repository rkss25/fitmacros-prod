import AppCrashScreen from './AppCrashScreen';
import useNetworkStatus from '../../lib/hooks/useNetworkStatus';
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
  const { offline } = useNetworkStatus();

  if (isDeploymentUpdateIssue(issue)) {
    const title = offline ? 'You’re offline' : issue?.title || 'fitmacros was updated';
    const description = offline
      ? 'Reconnect to finish loading the latest fitmacros files. Nothing is queued while offline.'
      : issue?.description ||
        'Reload fitmacros to continue with the latest version. Your saved data is safe.';
    const supportingText = offline
      ? 'This can happen when a deployment finishes while the installed app is offline. Reloading is available after your connection returns.'
      : 'This usually happens when a deployment finishes while the app is already open. Reloading is the safest way to reconnect to the current app files.';

    return (
      <AppCrashScreen
        scope="app"
        eyebrow={offline ? 'Offline recovery' : 'Update needed'}
        title={title}
        description={description}
        supportingText={supportingText}
        onRetry={onReload}
        primaryActionLabel={offline ? 'Reconnect to reload' : 'Reload fitmacros'}
        primaryActionDisabled={offline}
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
