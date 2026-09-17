import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { Button, Card, FormScrollView, Input, Select, Text } from '@/components/primitives';
import { NativeProjectionChart } from '@/components/charts/native/NativeProjectionChart';
import { mobileLayoutTokens, spacingTokens } from '@/design/tokens';
import { featureKeys } from '@/domain/features';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useBillingStore } from '@/stores/billingStore';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useProfileStore } from '@/stores/profileStore';
import useProjectionScenarioController from '@/features/projection/useProjectionScenarioController';
import { GroupedSection, ListRow, MetricStrip } from '@/features/native/components/NativeScreenComponents';

const ACTIVITY_OPTIONS = [
  { label: 'Sedentary', value: 'sedentary' }, { label: 'Light', value: 'light' },
  { label: 'Moderate', value: 'moderate' }, { label: 'Active', value: 'active' }, { label: 'Very active', value: 'very_active' },
] as const;

export default function ProjectionSimulatorNativeScreen() {
  const session = useAuthSession();
  const uid = session.user?.uid || '';
  const savedProfile = useProfileStore((state) => state.profile?.profile || {});
  const historyDays = useDailyLogStore((state) => state.historyDays || []);
  const loadHistoryDays = useDailyLogStore((state) => state.loadHistoryDays);
  const hasAccess = useBillingStore((state) => state.hasAccess(featureKeys.simulator));
  const { baselineScenario, scenario, projectionScenario, targetValidation, setScenario, updateField, simulation } = useProjectionScenarioController({ savedProfile, historyDays });
  const [controlsOpen, setControlsOpen] = useState(false);

  useEffect(() => { if (uid) void loadHistoryDays(uid, 90, { quiet: true }); }, [loadHistoryDays, uid]);

  if (!hasAccess) {
    return (
      <FormScrollView contentContainerStyle={styles.content}>
        <Card variant="emphasis" style={styles.stack}>
          <Text variant="sectionHeading" tone="premium">Premium feature</Text>
          <Text variant="screenHeading">Projection Simulator</Text>
          <Text variant="rowDetail" tone="secondary">Explore how changes in nutrition and activity may affect your projected weight trend.</Text>
          <Button variant="premium" onPress={() => router.push('/premium' as never)}>View Premium</Button>
        </Card>
      </FormScrollView>
    );
  }

  const metrics = simulation?.metrics || {};
  const reference = simulation?.referenceMetrics || {};
  const insights = Array.isArray(simulation?.insights) ? simulation.insights : [];
  const projectedWeight = Number(metrics.projectedWeightAtHorizon || projectionScenario.currentWeightKg || 0);

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <Card variant="emphasis" style={styles.resultCard}>
        <Text variant="rowDetail" tone="secondary">Projected weight</Text>
        <Text variant="metricPrimary">{projectedWeight.toFixed(1)} kg</Text>
        <Text variant="rowDetail" tone="secondary">{String(metrics.plateauRisk || 'No plateau risk identified for this scenario.')}</Text>
      </Card>

      <MetricStrip items={[
        { label: 'BMR', value: `${Math.round(Number(reference.bmr || 0))} kcal` },
        { label: 'TDEE', value: `${Math.round(Number(reference.tdee || 0))} kcal` },
        { label: 'Weekly change', value: `${Number(metrics.expectedWeeklyChange || 0).toFixed(2)} kg` },
        { label: 'Weeks to goal', value: metrics.projectedWeeksToGoal ?? '—', tone: metrics.targetLikelyReached ? 'success' : 'primary' },
      ]} />

      <NativeProjectionChart chart={simulation?.chart} scenario={scenario} />

      <GroupedSection
        title="Scenario"
        detail={controlsOpen ? 'Adjust assumptions without changing your saved targets.' : `${Math.round(Number(scenario.calories || 0))} kcal · ${String(scenario.activityLevel || 'activity')}`}
        action={<Button size="small" variant="plain" onPress={() => setControlsOpen((current) => !current)}>{controlsOpen ? 'Done' : 'Edit'}</Button>}
      >
        {controlsOpen ? (
          <View style={styles.formStack}>
            <Input label="Current weight (kg)" keyboardIntent="decimal" value={String(scenario.currentWeightKg ?? '')} onChangeText={(value) => updateField('currentWeightKg', value)} />
            <Input label="Target weight (kg)" keyboardIntent="decimal" value={String(scenario.targetWeightKg ?? '')} onChangeText={(value) => updateField('targetWeightKg', value)} />
            <Select label="Activity" value={String(scenario.activityLevel || '')} options={ACTIVITY_OPTIONS} onValueChange={(value) => updateField('activityLevel', value)} />
            <Input label="Calories" keyboardIntent="integer" value={String(scenario.calories ?? '')} onChangeText={(value) => updateField('calories', value)} />
            <Input label="Protein (g)" keyboardIntent="integer" value={String(scenario.proteinInput ?? '')} onChangeText={(value) => updateField('proteinInput', value)} />
            <Input label="Carbs (g)" keyboardIntent="integer" value={String(scenario.carbsInput ?? '')} onChangeText={(value) => updateField('carbsInput', value)} />
            <Input label="Fat (g)" keyboardIntent="integer" value={String(scenario.fatInput ?? '')} onChangeText={(value) => updateField('fatInput', value)} />
            {targetValidation?.errors?.length ? <Text tone="danger" accessibilityRole="alert">{targetValidation.errors.join(' ')}</Text> : null}
            <Button variant="secondary" onPress={() => setScenario(baselineScenario)}>Reset to profile</Button>
          </View>
        ) : (
          <>
            <ListRow title="Current → target" subtitle={`${Number(scenario.currentWeightKg || 0).toFixed(1)} kg → ${Number(scenario.targetWeightKg || 0).toFixed(1)} kg`} accessory="none" />
            <ListRow title="Daily nutrition" subtitle={`${Math.round(Number(scenario.calories || 0))} kcal · P ${Math.round(Number(scenario.proteinInput || 0))}g · C ${Math.round(Number(scenario.carbsInput || 0))}g · F ${Math.round(Number(scenario.fatInput || 0))}g`} accessory="none" showSeparator={false} />
          </>
        )}
      </GroupedSection>

      {insights.length ? (
        <GroupedSection title="Projection read" detail="Planning signals from this scenario">
          {insights.slice(0, 6).map((insight: any, index: number) => (
            <ListRow
              key={String(insight.id || index)}
              title={String(insight.title || 'Projection insight')}
              subtitle={String(insight.description || insight.body || '')}
              accessory="none"
              showSeparator={index < Math.min(insights.length, 6) - 1}
            />
          ))}
        </GroupedSection>
      ) : null}

      <Text variant="caption" tone="secondary">Projection is a planning view. Editing this scenario does not change your saved nutrition targets.</Text>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacingTokens.xl,
    paddingHorizontal: mobileLayoutTokens.pageGutter,
    paddingTop: spacingTokens.lg,
    paddingBottom: spacingTokens.xxl * 2,
  },
  stack: { gap: spacingTokens.md },
  resultCard: { gap: spacingTokens.xs },
  formStack: { gap: spacingTokens.md, padding: spacingTokens.md },
});
