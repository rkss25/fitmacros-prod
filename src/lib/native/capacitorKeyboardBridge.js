import { Keyboard, KeyboardResize, KeyboardStyle } from '@capacitor/keyboard';
import { getIsCapacitorNativeContext } from '../pwa/isPwaContext';

const ANDROID_PLATFORM = 'android';
const IOS_PLATFORM = 'ios';

function readCapacitorPlatform(environment = globalThis) {
  const runtimeWindow = environment?.window || (typeof window !== 'undefined' ? window : null);
  const capacitor = runtimeWindow?.Capacitor || environment?.Capacitor || null;

  try {
    return String(capacitor?.getPlatform?.() || '').trim().toLowerCase();
  } catch {
    return '';
  }
}

function safeCall(callback) {
  try {
    const result = callback();

    if (result && typeof result.catch === 'function') {
      result.catch(() => {});
    }

    return result;
  } catch {
    return null;
  }
}

export function getNativeKeyboardPlatform(environment = globalThis) {
  if (!getIsCapacitorNativeContext(environment)) {
    return '';
  }

  return readCapacitorPlatform(environment) || 'native';
}

export function getIsNativeKeyboardAvailable(environment = globalThis) {
  return Boolean(getNativeKeyboardPlatform(environment));
}

export function getNativeKeyboardConfig() {
  return {
    resizeMode: KeyboardResize.Native,
    style: KeyboardStyle.Default,
    accessoryBarVisible: false,
  };
}

export function configureNativeKeyboard(environment = globalThis) {
  const platform = getNativeKeyboardPlatform(environment);

  if (!platform) {
    return;
  }

  const config = getNativeKeyboardConfig();

  if (platform === IOS_PLATFORM) {
    safeCall(() => Keyboard.setResizeMode({ mode: config.resizeMode }));
    safeCall(() => Keyboard.setStyle({ style: config.style }));
    safeCall(() =>
      Keyboard.setAccessoryBarVisible({ isVisible: config.accessoryBarVisible })
    );
  }
}

export function requestNativeKeyboardForFocusedInput(environment = globalThis) {
  const platform = getNativeKeyboardPlatform(environment);

  if (platform !== ANDROID_PLATFORM) {
    return;
  }

  safeCall(() => Keyboard.show());
}

export async function addNativeKeyboardListeners({ onShow, onHide } = {}) {
  if (!getIsNativeKeyboardAvailable()) {
    return [];
  }

  const handles = await Promise.all([
    Keyboard.addListener('keyboardWillShow', (info) => onShow?.(info)),
    Keyboard.addListener('keyboardDidShow', (info) => onShow?.(info)),
    Keyboard.addListener('keyboardWillHide', () => onHide?.()),
    Keyboard.addListener('keyboardDidHide', () => onHide?.()),
  ]);

  return handles;
}

export function removeNativeKeyboardListeners(handles = []) {
  handles.forEach((handle) => {
    safeCall(() => handle?.remove?.());
  });
}

// FILE: /src/lib/native/capacitorKeyboardBridge.js
