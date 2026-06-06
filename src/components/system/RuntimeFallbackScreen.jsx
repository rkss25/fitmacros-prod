import { useEffect, useState } from 'react';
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
  const [reloadBlockedOffline, setReloadBlockedOffline] = useState(false);

  useEffect(() => {
    if (!offline) {
      setReloadBlockedOffline(false);
    }
  }, [offline]);

  if (isDeploymentUpdateIssue(issue)) {
    const reloadUnavailable = offline || reloadBlockedOffline;
    const title = reloadUnavailable ? 'You’re offline' : issue?.title || 'fitmacros was updated';
    const description = reloadUnavailable
      ? 'Reconnect to finish loading the latest fitmacros files. Nothing is queued while offline.'
      : issue?.description ||
        'Reload fitmacros to continue with the latest version. Your saved data is safe.';
    const supportingText = reloadUnavailable
      ? 'Reload is available after your connection returns.'
      : 'This usually happens when a deployment finishes while the app is already open. Reloading is the safest way to reconnect to the current app files.';

    return (
      <AppCrashScreen
        scope="app"
        eyebrow={reloadUnavailable ? 'Offline recovery' : 'Update needed'}
        title={title}
        description={description}
        supportingText={supportingText}
        onRetry={() => {
          const didReload = typeof onReload === 'function' ? onReload() : false;
          if (didReload === false) {
            setReloadBlockedOffline(true);
          }
        }}
        primaryActionLabel="Reload"
        primaryActionDisabled={reloadUnavailable}
        actionsAlign="end"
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
