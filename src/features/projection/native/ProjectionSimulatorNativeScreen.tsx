import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { Button, Card, FormScrollView, Input, Select, Text } from '@/components/primitives';
import { NativeProjectionChart } from '@/components/charts/native/NativeProjectionChart';
import { spacingTokens } from '@/design/tokens';
import { featureKeys } from '@/domain/features';
import { useAuthSession } from '@/runtime/auth/AuthSessionContext';
import { useBillingStore } from '@/stores/billingStore';
import { useDailyLogStore } from '@/stores/dailyLogStore';
import { useProfileStore } from '@/stores/profileStore';
import useProjectionScenarioController from '@/features/projection/useProjectionScenarioController';
import { NativeMetricGrid, NativeScreenHeader } from '@/features/native/components/NativeScreenComponents';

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

  useEffect(() => { if (uid) void loadHistoryDays(uid, 90, { quiet: true }); }, [loadHistoryDays, uid]);

  if (!hasAccess) {
    return (
      <FormScrollView contentContainerStyle={styles.content}>
        <NativeScreenHeader title="Projection Simulator" subtitle="Model a nutrition scenario using the shared fitmacros engine." />
        <Card variant="soft" style={styles.stack}>
          <Text variant="sectionTitle" tone="premium">Premium feature</Text>
          <Text tone="secondary">Projection simulation is included with fitmacros Premium.</Text>
          <Button variant="premium" onPress={() => router.push('/premium' as never)}>View Premium</Button>
        </Card>
      </FormScrollView>
    );
  }

  const metrics = simulation?.metrics || {};
  const reference = simulation?.referenceMetrics || {};
  const insights = Array.isArray(simulation?.insights) ? simulation.insights : [];

  return (
    <FormScrollView contentContainerStyle={styles.content}>
      <NativeScreenHeader title="Projection Simulator" subtitle="Explore how intake and body-goal assumptions change the trajectory." />
      <NativeMetricGrid items={[
        { label: 'BMR', value: `${Math.round(Number(reference.bmr || 0))} kcal` },
        { label: 'TDEE', value: `${Math.round(Number(reference.tdee || 0))} kcal` },
        { label: 'Weekly change', value: `${Number(metrics.expectedWeeklyChange || 0).toFixed(2)} kg` },
        { label: 'Weeks to goal', value: metrics.projectedWeeksToGoal ?? '—', tone: metrics.targetLikelyReached ? 'success' : 'primary' },
      ]} />
      <NativeProjectionChart chart={simulation?.chart} scenario={scenario} />
      <Card style={styles.stack}>
        <Text variant="sectionTitle">Scenario</Text>
        <Input label="Current weight (kg)" keyboardIntent="decimal" value={String(scenario.currentWeightKg ?? '')} onChangeText={(value) => updateField('currentWeightKg', value)} />
        <Input label="Target weight (kg)" keyboardIntent="decimal" value={String(scenario.targetWeightKg ?? '')} onChangeText={(value) => updateField('targetWeightKg', value)} />
        <Select label="Activity" value={String(scenario.activityLevel || '')} options={ACTIVITY_OPTIONS} onValueChange={(value) => updateField('activityLevel', value)} />
        <Input label="Calories" keyboardIntent="integer" value={String(scenario.calories ?? '')} onChangeText={(value) => updateField('calories', value)} />
        <Input label="Protein (g)" keyboardIntent="integer" value={String(scenario.proteinInput ?? '')} onChangeText={(value) => updateField('proteinInput', value)} />
        <Input label="Carbs (g)" keyboardIntent="integer" value={String(scenario.carbsInput ?? '')} onChangeText={(value) => updateField('carbsInput', value)} />
        <Input label="Fat (g)" keyboardIntent="integer" value={String(scenario.fatInput ?? '')} onChangeText={(value) => updateField('fatInput', value)} />
        {targetValidation?.errors?.length ? <Text tone="danger" accessibilityRole="alert">{targetValidation.errors.join(' ')}</Text> : null}
        <Button variant="secondary" onPress={() => setScenario(baselineScenario)}>Reset to profile</Button>
      </Card>
      <Card style={styles.stack}>
        <Text variant="sectionTitle">Projection read</Text>
        <Text variant="metric">{Number(metrics.projectedWeightAtHorizon || projectionScenario.currentWeightKg || 0).toFixed(1)} kg</Text>
        <Text tone="secondary">Projected weight at the selected horizon · {metrics.plateauRisk || 'No plateau read'}</Text>
      </Card>
      <View style={styles.stack}>
        {insights.slice(0, 6).map((insight: any, index: number) => (
          <Card key={String(insight.id || index)} variant="subtle" style={styles.stack}>
            <Text variant="sectionTitle">{String(insight.title || 'Projection insight')}</Text>
            <Text tone="secondary">{String(insight.description || insight.body || '')}</Text>
          </Card>
        ))}
      </View>
      <Text variant="caption" tone="secondary">Projection results update from the same fitmacros calculation engine used across your plan.</Text>
    </FormScrollView>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacingTokens.lg, padding: spacingTokens.page, paddingBottom: spacingTokens.xxl * 2 },
  stack: { gap: spacingTokens.md },
});
