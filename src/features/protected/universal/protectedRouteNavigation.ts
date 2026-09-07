import {
  AUTHENTICATED_MORE_PATH_BY_SCREEN,
} from '@/legacy-app/authenticatedMoreScreenAccess';
import {
  appRouteByTab,
  getAppTabForPath,
} from '@/legacy-app/routes.config';


const authenticatedMorePathByScreen = AUTHENTICATED_MORE_PATH_BY_SCREEN as Readonly<Record<string, string>>;
const appPathByTab = appRouteByTab as Readonly<Record<string, string>>;

const authenticatedMoreScreenByPath = Object.freeze(
  Object.fromEntries(
    Object.entries(AUTHENTICATED_MORE_PATH_BY_SCREEN).map(([screen, path]) => [path, screen]),
  ),
) as Readonly<Record<string, string>>;

export type LegacyProtectedUiState = Readonly<{
  tab: string;
  moreScreen: string | null;
}>;

export function resolveLegacyProtectedUiState(pathname: string): LegacyProtectedUiState | null {
  const tab = getAppTabForPath(pathname);
  if (tab) {
    return Object.freeze({ tab, moreScreen: null });
  }

  const moreScreen = authenticatedMoreScreenByPath[pathname] || null;
  if (moreScreen) {
    return Object.freeze({ tab: 'more', moreScreen });
  }

  return null;
}

export function resolveLegacyProtectedPath({
  activeTab,
  moreContextScreen,
}: {
  activeTab: string;
  moreContextScreen?: string | null;
}): string | null {
  if (activeTab === 'more' && moreContextScreen) {
    return authenticatedMorePathByScreen[moreContextScreen] || null;
  }

  return appPathByTab[activeTab] || null;
}

export function getAuthenticatedMoreScreenForPath(pathname: string): string | null {
  return authenticatedMoreScreenByPath[pathname] || null;
}

export function isAuthenticatedMoreContextPath(pathname: string): boolean {
  return Boolean(getAuthenticatedMoreScreenForPath(pathname));
}
