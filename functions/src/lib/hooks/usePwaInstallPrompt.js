import { useEffect, useState } from 'react';

import {
  dismissPwaInstallPrompt,
  promptPwaInstall,
  readPwaInstallPromptState,
  subscribePwaInstallPrompt,
} from '../pwa/installPromptStore';

export default function usePwaInstallPrompt() {
  const [state, setState] = useState(() => readPwaInstallPromptState());

  useEffect(() => subscribePwaInstallPrompt(setState), []);

  return {
    ...state,
    promptInstall: promptPwaInstall,
    dismissInstall: dismissPwaInstallPrompt,
  };
}
