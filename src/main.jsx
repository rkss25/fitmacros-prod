import React from 'react';
import ReactDOM from 'react-dom/client';

import './styles/globals.css';
import ErrorBoundary from './components/system/ErrorBoundary.jsx';
import RuntimeFallbackScreen from './components/system/RuntimeFallbackScreen.jsx';
import { reportError } from './lib/observability/errorReporter';
import {
  configureWebPlatformIntegrations,
  initializeWebPlatformIntegrations,
} from './platform/web-integrations/webIntegrationRuntime.web';
import { installGlobalRuntimeGuards } from './lib/runtime/installGlobalRuntimeGuards';
import {
  buildRecoveryIssue,
  executeSafeLocalRecoveryReset,
  markRecoveryReloadRequested,
  markRecoveryRetryRequested,
} from './lib/runtime/recovery';
import { recoveryReasonCodes } from './lib/runtime/recoveryReasonCodes';
import { handleDeploymentUpdateError, requestDeploymentUpdateReload } from './lib/runtime/deploymentUpdateRecovery';
import { useRuntimeStore } from './stores/runtimeStore';
import { registerFitmacrosServiceWorker } from './lib/pwa/registerServiceWorker';

configureWebPlatformIntegrations();

const root = ReactDOM.createRoot(document.getElementById('root'));

let bootstrapInFlight = false;

function renderStartupFallback(issue) {
  root.render(
    <React.StrictMode>
      <RuntimeFallbackScreen
        issue={issue}
        autoReloadOnUpdate={issue?.reasonCode === recoveryReasonCodes.deploymentUpdateMismatch}
        onRetry={() => {
          markRecoveryRetryRequested(issue?.reasonCode);
          useRuntimeStore.getState().clearBlockingRuntimeIssue();
          void bootstrapApplication();
        }}
        onResetLocalState={async () => {
          await executeSafeLocalRecoveryReset();
          void bootstrapApplication();
        }}
        onReload={() => {
          markRecoveryReloadRequested(issue?.reasonCode);
          return requestDeploymentUpdateReload();
        }}
      />
    </React.StrictMode>
  );
}

async function bootstrapApplication() {
  if (bootstrapInFlight) {
    return;
  }

  bootstrapInFlight = true;
  installGlobalRuntimeGuards();
  void initializeWebPlatformIntegrations();

  try {
    const appModule = await import('./legacy-app/App.jsx');
    const App = appModule.default;

    root.render(
      <React.StrictMode>
        <ErrorBoundary boundaryName="app_root">
          <App />
        </ErrorBoundary>
      </React.StrictMode>
    );

    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-app-ready', 'true');
    }
  } catch (error) {
    const deploymentUpdateResult = handleDeploymentUpdateError(error, {
      source: 'startup_import_failure',
    });

    if (deploymentUpdateResult.handled) {
      reportError(error, {
        area: 'app',
        action: deploymentUpdateResult.reloading
          ? 'startup_deployment_update_safe_reload'
          : 'startup_deployment_update_reload_prompt',
        reasonCode: recoveryReasonCodes.deploymentUpdateMismatch,
        attempts: deploymentUpdateResult.attempts,
      });

      const didReload = requestDeploymentUpdateReload();

      if (didReload) {
        return;
      }

      if (deploymentUpdateResult.issue) {
        useRuntimeStore.getState().setBlockingRuntimeIssue(deploymentUpdateResult.issue);
        renderStartupFallback(deploymentUpdateResult.issue);
      }

      return;
    }

    reportError(error, {
      area: 'app',
      action: 'startup_import_failure',
      reasonCode: recoveryReasonCodes.unrecoverableStartupError,
    });

    const blockingIssue = buildRecoveryIssue({
      title: 'fitmacros could not start safely',
      description:
        'A runtime safeguard intercepted a startup failure before the app could render a blank screen. Retry startup first, or clear unstable local state if this tab keeps failing.',
      source: 'startup_import_failure',
      reasonCode: recoveryReasonCodes.unrecoverableStartupError,
    });

    useRuntimeStore.getState().setBlockingRuntimeIssue(blockingIssue);
    renderStartupFallback(blockingIssue);
  } finally {
    bootstrapInFlight = false;
  }
}

registerFitmacrosServiceWorker();

void bootstrapApplication();
