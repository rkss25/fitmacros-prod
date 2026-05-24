import { appIcons } from '../../../components/ui/appIcons';

import LogSectionCard from '../../../components/ui/LogSectionCard';
import MiniStatCard from '../../../components/ui/MiniStatCard';
import OverviewCard from '../../../components/ui/OverviewCard';
import { formatMacroSummary } from '../../../lib/utils/format';
import { FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT } from '../../../domain/features';
import styles from './TemplateLibraryOverviewCard.module.css';

export default function TemplateLibraryOverviewCard({
  templateCount,
  templateLimit,
  hasUnlimitedTemplates,
  templateManagementUsage,
  overview,
  expanded = true,
  onToggle,
}) {
  return (
    <LogSectionCard
      icon={appIcons.templates.overview}
      iconClassName={styles.overviewIcon}
      title="Overview"
      metaText="Saved-food library summary"
      expanded={expanded}
      onToggle={onToggle}
      className={styles.sectionCard}
      bodyClassName={styles.sectionBody}
      emptyText=""
    >
      <OverviewCard
        label=""
        className={styles.card}
        minItemWidth={0}
        contentStyle={{ '--template-overview-grid-columns': 'repeat(2, minmax(0, 1fr))' }}
      >
        <MiniStatCard
          icon={appIcons.templates.librarySize}
          label="Library Size"
          value={getLibrarySizeNode({ templateCount, templateLimit, hasUnlimitedTemplates })}
          className={`${styles.statCard} ${styles.librarySizeCard}`}
          expandable
        />
        <MiniStatCard
          icon={appIcons.templates.weeklyEdits}
          label="Weekly Edits"
          value={
            hasUnlimitedTemplates ? (
              <appIcons.templates.unlimited size={14} strokeWidth={2.1} />
            ) : `${templateManagementUsage.count}/${FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT}`
          }
          className={`${styles.statCard} ${styles.weeklyEditsCard}`}
          expandable
        />
        <MiniStatCard
          icon={appIcons.templates.calories}
          label="Avg Calories"
          value={`${overview.averageCalories}kcal`}
          iconTone="kcal"
          className={`${styles.statCard} ${styles.averageCaloriesCard}`}
          expandable
        />
        <MiniStatCard
          icon={appIcons.templates.macros}
          label="Avg Macros"
          value={formatAverageMacros(overview)}
          className={`${styles.statCard} ${styles.averageMacrosCard}`}
          expandable
        />
      </OverviewCard>
    </LogSectionCard>
  );
}

function formatAverageMacros(overview) {
  return formatMacroSummary({
    proteinG: overview.averageProtein,
    carbsG: overview.averageCarbs,
    fatG: overview.averageFat,
  });
}

function getLibrarySizeNode({ templateCount, templateLimit, hasUnlimitedTemplates }) {
  if (Number.isFinite(templateLimit) && !hasUnlimitedTemplates) {
    return `${templateCount}/${templateLimit}`;
  }

  return (
    <span className={styles.librarySizeUnlimited}>
      <span>{templateCount}</span>
      <appIcons.templates.unlimited size={14} strokeWidth={2.1} />
    </span>
  );
}
