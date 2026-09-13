import { useEffect, useRef, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { useCameraPermissions } from 'expo-camera';

export function useNativeCameraLifecycle(open: boolean) {
  const [permission, requestPermission, refreshPermission] = useCameraPermissions();
  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const permissionRequestedRef = useRef(false);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      const active = nextState === 'active';
      setAppActive(active);
      if (active && open) void refreshPermission();
    });
    return () => subscription.remove();
  }, [open, refreshPermission]);

  useEffect(() => {
    if (!open) {
      permissionRequestedRef.current = false;
      return;
    }
    if (permission?.status === 'undetermined' && !permissionRequestedRef.current) {
      permissionRequestedRef.current = true;
      void requestPermission();
    }
  }, [open, permission?.status, requestPermission]);

  return {
    permission,
    requestPermission,
    openSettings: Linking.openSettings,
    appActive,
    canUseCamera: Boolean(open && appActive && permission?.granted),
  };
}
