import { appIcons } from '../../../components/ui/appIcons';
import OverviewSection from '../../../components/ui/OverviewSection';
import { formatMacroSummary } from '../../../lib/utils/format';

export default function HistoryOverviewCard({ historyInsights = null }) {
  const averageCalories = Math.round(Number(historyInsights?.averageCalories || 0));
  const averageProtein = Math.round(Number(historyInsights?.averageProtein || 0));
  const averageCarbs = Math.round(Number(historyInsights?.averageCarbs || 0));
  const averageFat = Math.round(Number(historyInsights?.averageFat || 0));
  const consistency = Math.round(Number(historyInsights?.consistency || 0));
  const adherence = Math.round(Number(historyInsights?.adherence || 0));

  return (
    <OverviewSection
      icon={appIcons.templates.overview}
      title="Overview"
      metaText="Range summary from logged days."
      expanded
      items={[
        {
          key: 'avg-calories',
          icon: appIcons.history.calories,
          label: 'Avg Calories',
          value: `${averageCalories}kcal`,
          iconTone: 'kcal',
        },
        {
          key: 'avg-macros',
          icon: appIcons.history.macros,
          label: 'Avg Macros',
          value: formatMacroSummary({ proteinG: averageProtein, carbsG: averageCarbs, fatG: averageFat }),
        },
        {
          key: 'consistency',
          icon: appIcons.history.consistency,
          label: 'Consistency',
          value: `${consistency}%`,
        },
        {
          key: 'adherence',
          icon: appIcons.history.target,
          label: 'Adherence',
          value: `${adherence}%`,
        },
      ]}
    />
  );
}
