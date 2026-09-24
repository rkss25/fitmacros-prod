import { useMemo, useState } from 'react';
import { router } from 'expo-router';
import AdPlacement from '@/components/ads/AdPlacement';
import { getTodayKey } from '@/lib/utils/date';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useProfileStore } from '@/stores/profileStore';
import { useTargetStore } from '@/stores/targetStore';
import { useTemplateStore } from '@/stores/templateStore';
import { triggerNativeHaptic } from '@/platform/haptics/hapticsService.native';
import { buildDashboardMealCategoryGroups, calculateDashboardScreenModel } from '../lib/dashboardViewModel';
import { buildTodayGuidanceModel } from '../lib/todayGuidance';
import { getDateTime } from '../lib/dashboardScreen.utils';
import TodaySurface from '../universal/TodaySurface';

export default function DashboardNativeScreen() {
  const session = useAuthSession();
  const uid = session.user?.uid || '';
  const profileRecord = useProfileStore((state) => state.profile);
  const activeTarget = useTargetStore((state) => state.activeTarget);
  const templates = useTemplateStore((state) => state.templates);
  const setTemplateFavorite = useTemplateStore((state) => state.setTemplateFavorite);
  const todaySummary = useDailyLogStore((state) => state.todaySummary);
  const todayEntries = useDailyLogStore((state) => state.todayEntries);
  const historyDays = useDailyLogStore((state) => state.coachingHistoryDays || state.historyDays);
  const todayError = useDailyLogStore((state) => String(state.todayError || ''));
  const loading = useDailyLogStore((state) => Boolean(state.todaySummaryLoading || state.todayEntriesLoading));
  const entryDeleting = useDailyLogStore((state) => Boolean(state.entryDeleting));
  const activeDeleteEntryId = useDailyLogStore((state) => String(state.activeDeleteEntryId || ''));
  const refreshTodayLog = useDailyLogStore((state) => state.refreshTodayLog);
  const removeDayEntry = useDailyLogStore((state) => state.removeDayEntry);
  const [favoriteBusyId, setFavoriteBusyId] = useState('');
  const [message, setMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const totals = todaySummary?.totals;
  const todayKey = getTodayKey();
  const model = useMemo(() => calculateDashboardScreenModel({ profileRecord, todayTotals: totals, activeTarget, todayEntriesCount: todayEntries.length }), [activeTarget, profileRecord, todayEntries.length, totals]);
  const groups = useMemo(() => buildDashboardMealCategoryGroups([...todayEntries].sort((a, b) => getDateTime(b.loggedAt) - getDateTime(a.loggedAt))), [todayEntries]);
  const guidance = useMemo(() => buildTodayGuidanceModel({ totals: totals || {}, activeTarget, todayEntriesCount: todayEntries.length, templates, historyDays, todayDayId: todayKey }), [activeTarget, historyDays, templates, todayEntries.length, todayKey, totals]);
  const templatesById = useMemo(() => Object.fromEntries(templates.map((template: any) => [template.id, template])), [templates]);

  async function deleteEntry(entry: Record<string, any>) {
    if (!uid || entryDeleting) return;
    setActionError(''); setMessage('');
    const removed = await removeDayEntry(uid, entry, todayKey);
    if (removed) { setMessage('Food removed from today.'); void triggerNativeHaptic('success'); }
    else setActionError('Unable to delete this food. Please try again.');
  }

  async function favorite(template: Record<string, any>) {
    if (!uid || favoriteBusyId) return;
    setFavoriteBusyId(String(template.id)); setActionError(''); setMessage('');
    try {
      const updated = await setTemplateFavorite(uid, template.id, !template.favorite);
      if (updated) { setMessage(template.favorite ? 'Removed from favorites.' : 'Added to favorites.'); void triggerNativeHaptic('success'); }
      else setActionError('Unable to update this favorite. Please try again.');
    } finally { setFavoriteBusyId(''); }
  }

  return <TodaySurface
    dateLabel={new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date())}
    totals={model.totals} target={model.target} remainingCalories={model.remainingCalories}
    burnedCalories={model.burnedCalories}
    groups={groups} guidance={guidance.guidanceCards || []} templatesById={templatesById}
    pending={loading} entriesPending={loading} busyEntryId={entryDeleting ? activeDeleteEntryId : ''}
    favoriteBusyId={favoriteBusyId} error={actionError || todayError} message={message}
    onAddFood={() => router.navigate('/quick-log')}
    onDelete={(entry) => { void deleteEntry(entry); }} onFavorite={(template) => { void favorite(template); }}
    onRefresh={() => { if (uid) void refreshTodayLog(uid); }}
    footer={<AdPlacement placementKey="dashboardMain" />}
  />;
}
