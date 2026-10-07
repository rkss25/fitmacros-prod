import { useEffect, useState } from 'react';

function readActiveState() {
  if (typeof document === 'undefined') return true;
  return document.visibilityState !== 'hidden';
}

export function usePreviewAppActivity() {
  const [active, setActive] = useState(readActiveState);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const update = () => setActive(readActiveState());
    const deactivate = () => setActive(false);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('pageshow', update);
    window.addEventListener('pagehide', deactivate);
    return () => {
      document.removeEventListener('visibilitychange', update);
      window.removeEventListener('pageshow', update);
      window.removeEventListener('pagehide', deactivate);
    };
  }, []);

  return active;
}
