import { useCoreEngineOutput } from '@/stores/coreEngine.selectors';
import { getTodayKey } from '@/lib/utils/date';
export default function useProgressEngine(userId) {
  return useCoreEngineOutput({ todayKey: getTodayKey(), userId });
}
