import { useMemo } from 'react';
import { computeEnginePhysiology } from '@/core/engine/indexPublic';
import { useSavedProfile } from '@/stores/profileStore.selectors';
// Preserve accepted native runtime ownership: do not activate Brain memory or
// strategy persistence as a side effect of a presentation redesign.
export default function useProgressEngine() {
  const profile = useSavedProfile();
  return useMemo(() => ({ physiology: computeEnginePhysiology(profile || {}) }), [profile]);
}
