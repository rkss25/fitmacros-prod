import { appIcons } from '../../../components/ui/appIcons';
import LogSectionCard from '../../../components/ui/LogSectionCard';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import OverviewCard from '../../../components/ui/OverviewCard';
import { formatMacroSummary } from '../../../lib/utils/format';

import styles from './HistoryOverviewCard.module.css';

export default function HistoryOverviewCard({ historyInsights = null }) {
  const averageCalories = Math.round(Number(historyInsights?.averageCalories || 0));
  const averageProtein = Math.round(Number(historyInsights?.averageProtein || 0));
  const averageCarbs = Math.round(Number(historyInsights?.averageCarbs || 0));
  const averageFat = Math.round(Number(historyInsights?.averageFat || 0));
  const consistency = Math.round(Number(historyInsights?.consistency || 0));
  const adherence = Math.round(Number(historyInsights?.adherence || 0));

  return (
    <LogSectionCard
      icon={appIcons.templates.overview}
      iconClassName={styles.overviewIcon}
      title="Overview"
      metaText="Range summary from logged days."
      expanded
      className={styles.sectionCard}
      bodyClassName={styles.sectionBody}
    >
      <OverviewCard
        label=""
        className={styles.card}
        minItemWidth={0}
        contentStyle={{ '--history-overview-grid-columns': 'repeat(4, minmax(0, 1fr))' }}
      >
        <MiniStatCard
          icon={appIcons.history.calories}
          label="Avg Calories"
          value={`${averageCalories}kcal`}
          iconTone="kcal"
          className={styles.statCard}
        />
        <MiniStatCard
          icon={appIcons.history.macros}
          label="Avg Macros"
          value={formatMacroSummary({ proteinG: averageProtein, carbsG: averageCarbs, fatG: averageFat })}
          className={styles.statCard}
        />
        <MiniStatCard
          icon={appIcons.history.consistency}
          label="Consistency"
          value={`${consistency}%`}
          className={styles.statCard}
        />
        <MiniStatCard
          icon={appIcons.history.target}
          label="Adherence"
          value={`${adherence}%`}
          className={styles.statCard}
        />
      </OverviewCard>
    </LogSectionCard>
  );
}
