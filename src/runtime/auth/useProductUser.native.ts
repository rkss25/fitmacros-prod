import { useAuthSession } from './AuthSessionContext';
// Native session ownership stays with AuthSessionProvider; do not boot the web auth store.
export function useAuthUser() { return useAuthSession().user; }
