import React from 'react';
import AppCrashScreen from './AppCrashScreen';
import { reportError } from '../../lib/observability/errorReporter';
import {
  handleDeploymentUpdateError,
  isDeploymentUpdateError,
  requestDeploymentUpdateReload,
} from '../../lib/runtime/deploymentUpdateRecovery';
import { recoveryReasonCodes } from '../../lib/runtime/recoveryReasonCodes';

function areResetKeysDifferent(prevKeys = [], nextKeys = []) {
  if (prevKeys.length !== nextKeys.length) {
    return true;
  }

  for (let index = 0; index < prevKeys.length; index += 1) {
    if (!Object.is(prevKeys[index], nextKeys[index])) {
      return true;
    }
  }

  return false;
}

function reloadPage() {
  if (typeof window !== 'undefined') {
    return requestDeploymentUpdateReload();
  }

  return false;
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      deploymentUpdateIssue: null,
    };

    this.handleRetry = this.handleRetry.bind(this);
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    const deploymentUpdateResult = handleDeploymentUpdateError(error, {
      source: `${this.props.boundaryName || 'unknown'}_error_boundary`,
    });

    if (deploymentUpdateResult.handled) {
      reportError(error, {
        area: this.props.scope === 'screen' ? 'screen_render' : 'render',
        action: deploymentUpdateResult.reloading
          ? 'error_boundary_deployment_update_safe_reload'
          : 'error_boundary_deployment_update_reload_prompt',
        boundaryName: this.props.boundaryName || 'unknown',
        componentStack: errorInfo?.componentStack || '',
        reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
        attempts: deploymentUpdateResult.attempts,
      });

      if (deploymentUpdateResult.issue) {
        this.setState({
          deploymentUpdateIssue: deploymentUpdateResult.issue,
        });
      }

      return;
    }

    reportError(error, {
      area: this.props.scope === 'screen' ? 'screen_render' : 'render',
      action: 'error_boundary',
      boundaryName: this.props.boundaryName || 'unknown',
      componentStack: errorInfo?.componentStack || '',
    });
  }

  componentDidUpdate(prevProps) {
    const prevResetKeys = Array.isArray(prevProps.resetKeys)
      ? prevProps.resetKeys
      : [];
    const nextResetKeys = Array.isArray(this.props.resetKeys)
      ? this.props.resetKeys
      : [];

    if (
      this.state.hasError &&
      areResetKeysDifferent(prevResetKeys, nextResetKeys)
    ) {
      this.setState({
        hasError: false,
        error: null,
        deploymentUpdateIssue: null,
      });
    }
  }

  handleRetry() {
    this.setState({
      hasError: false,
      error: null,
      deploymentUpdateIssue: null,
    });

    if (typeof this.props.onRetry === 'function') {
      this.props.onRetry();
    }
  }

  render() {
    if (this.state.hasError && isDeploymentUpdateError(this.state.error)) {
      const deploymentUpdateIssue = this.state.deploymentUpdateIssue;

      return (
        <AppCrashScreen
          scope={this.props.scope || 'app'}
          eyebrow="Update needed"
          title={deploymentUpdateIssue?.title || 'fitmacros was updated'}
          description={
            deploymentUpdateIssue?.description ||
            'Reload fitmacros to continue with the latest version. Your saved data is safe.'
          }
          supportingText="This usually happens when a deployment finishes while the app is already open. Reloading reconnects this tab to the current app files."
          onRetry={reloadPage}
          primaryActionLabel="Reload"
          actionsAlign="end"
        />
      );
    }

    if (this.state.hasError) {
      return (
        <AppCrashScreen
          scope={this.props.scope || 'app'}
          title={
            this.props.title ||
            (this.props.scope === 'screen'
              ? 'This screen ran into a problem'
              : 'Something went wrong')
          }
          description={
            this.props.description ||
            (this.props.scope === 'screen'
              ? 'This part of fitmacros failed unexpectedly. Try again and keep using the rest of the app.'
              : 'fitmacros hit an unexpected problem. Try again first. If it keeps happening, reload the app.')
          }
          onRetry={this.handleRetry}
          showReload={this.props.showReload !== false}
        />
      );
    }

    return this.props.children;
  }
}
