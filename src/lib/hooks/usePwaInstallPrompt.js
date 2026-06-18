import { useEffect, useState } from 'react';

import {
  dismissPwaInstallPrompt,
  promptPwaInstall,
  readPwaInstallPromptState,
  recordPwaInstallSurface,
  subscribePwaInstallPrompt,
} from '../pwa/installPromptStore';

export default function usePwaInstallPrompt() {
  const [state, setState] = useState(() => readPwaInstallPromptState());

  useEffect(() => subscribePwaInstallPrompt(setState), []);

  return {
    ...state,
    promptInstall: promptPwaInstall,
    dismissInstall: dismissPwaInstallPrompt,
    recordSurfaceShown: recordPwaInstallSurface,
    measurement: state.measurement,
  };
}
