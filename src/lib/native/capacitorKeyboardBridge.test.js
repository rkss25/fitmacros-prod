import { beforeEach, describe, expect, it, vi } from 'vitest';

const keyboardMocks = vi.hoisted(() => ({
  show: vi.fn(),
  setResizeMode: vi.fn(),
  setStyle: vi.fn(),
  setAccessoryBarVisible: vi.fn(),
  addListener: vi.fn(),
}));

vi.mock('@capacitor/keyboard', () => ({
  Keyboard: keyboardMocks,
  KeyboardResize: { Native: 'native' },
  KeyboardStyle: { Default: 'DEFAULT' },
}));

import {
  configureNativeKeyboard,
  requestNativeKeyboardForFocusedInput,
} from './capacitorKeyboardBridge';

function createNativeEnvironment(platform) {
  return {
    window: {
      Capacitor: {
        isNativePlatform: () => true,
        getPlatform: () => platform,
      },
    },
  };
}

describe('capacitorKeyboardBridge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('requests Keyboard.show only on Android focused inputs', () => {
    requestNativeKeyboardForFocusedInput(createNativeEnvironment('android'));
    expect(keyboardMocks.show).toHaveBeenCalledTimes(1);
  });

  it('lets iOS focus summon the keyboard normally without calling Android-only Keyboard.show', () => {
    requestNativeKeyboardForFocusedInput(createNativeEnvironment('ios'));
    expect(keyboardMocks.show).not.toHaveBeenCalled();
  });

  it('keeps iOS resize, style, and accessory-bar configuration intact', () => {
    configureNativeKeyboard(createNativeEnvironment('ios'));
    expect(keyboardMocks.setResizeMode).toHaveBeenCalledWith({ mode: 'native' });
    expect(keyboardMocks.setStyle).toHaveBeenCalledWith({ style: 'DEFAULT' });
    expect(keyboardMocks.setAccessoryBarVisible).toHaveBeenCalledWith({ isVisible: false });
  });
});
