import { useEffect, useRef, useState } from 'react';
import AppCrashScreen from './AppCrashScreen';
import useNetworkStatus from '../../lib/hooks/useNetworkStatus';
import { recoveryReasonCodes } from '../../lib/runtime/recoveryReasonCodes';

function isDeploymentUpdateIssue(issue) {
  return issue?.reasonCode === recoveryReasonCodes.deploymentUpdateMismatch;
}

function isStartupOfflineIssue(issue) {
  return issue?.reasonCode === 'startup_offline' || issue?.source === 'startup_offline';
}

export default function RuntimeFallbackScreen({
  issue,
  onRetry,
  onResetLocalState,
  onReload,
  autoReloadOnUpdate = false,
}) {
  const { offline } = useNetworkStatus();
  const [reloadBlockedOffline, setReloadBlockedOffline] = useState(false);
  const autoRecoveryRequestedRef = useRef(false);

  useEffect(() => {
    if (!offline) {
      setReloadBlockedOffline(false);
    }
  }, [offline]);

  const shouldShowOfflineRecovery = offline || reloadBlockedOffline || isStartupOfflineIssue(issue);
  const deploymentUpdateIssue = isDeploymentUpdateIssue(issue);
  const startupUpdateAutoApplying = Boolean(deploymentUpdateIssue && autoReloadOnUpdate && !shouldShowOfflineRecovery);

  useEffect(() => {
    if (
      !shouldShowOfflineRecovery ||
      offline ||
      autoRecoveryRequestedRef.current ||
      typeof onReload !== 'function'
    ) {
      return;
    }

    autoRecoveryRequestedRef.current = true;
    const didReload = onReload();
    if (didReload === false) {
      autoRecoveryRequestedRef.current = false;
      setReloadBlockedOffline(true);
    }
  }, [offline, onReload, shouldShowOfflineRecovery]);

  useEffect(() => {
    if (
      !deploymentUpdateIssue ||
      !autoReloadOnUpdate ||
      offline ||
      autoRecoveryRequestedRef.current ||
      typeof onReload !== 'function'
    ) {
      return;
    }

    autoRecoveryRequestedRef.current = true;
    const didReload = onReload();
    if (didReload === false) {
      autoRecoveryRequestedRef.current = false;
      setReloadBlockedOffline(true);
    }
  }, [autoReloadOnUpdate, deploymentUpdateIssue, offline, onReload]);

  if (startupUpdateAutoApplying) {
    return (
      <AppCrashScreen
        scope="app"
        eyebrow="Updating"
        title="Updating fitmacros."
        description="One moment."
        supportingText=""
        actionsAlign="end"
      />
    );
  }

  if (shouldShowOfflineRecovery) {
    return (
      <AppCrashScreen
        scope="app"
        eyebrow="Offline"
        title="You are currently offline."
        description="Reconnect and fitmacros will reload automatically."
        supportingText="Nothing is queued while offline."
        actionsAlign="end"
      />
    );
  }

  if (deploymentUpdateIssue) {
    return (
      <AppCrashScreen
        scope="app"
        eyebrow="Update needed"
        title={issue?.title || 'fitmacros was updated'}
        description="Reload fitmacros to continue."
        supportingText=""
        onRetry={() => {
          const didReload = typeof onReload === 'function' ? onReload() : false;
          if (didReload === false) {
            setReloadBlockedOffline(true);
          }
        }}
        primaryActionLabel="Reload"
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
