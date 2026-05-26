import { appIcons } from '../../../components/ui/appIcons';

import OverviewSection from '../../../components/ui/OverviewSection';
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
    <OverviewSection
      icon={appIcons.templates.overview}
      title="Overview"
      metaText="Saved-food library summary"
      expanded={expanded}
      onToggle={onToggle}
      className={styles.sectionCard}
      items={[
        {
          key: 'library-size',
          icon: appIcons.templates.librarySize,
          label: 'Library Size',
          value: getLibrarySizeNode({ templateCount, templateLimit, hasUnlimitedTemplates }),
          className: styles.librarySizeCard,
        },
        {
          key: 'weekly-edits',
          icon: appIcons.templates.weeklyEdits,
          label: 'Weekly Edits',
          value: hasUnlimitedTemplates ? (
            <appIcons.templates.unlimited size={14} strokeWidth={2.1} />
          ) : `${templateManagementUsage.count}/${FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT}`,
          className: styles.weeklyEditsCard,
        },
        {
          key: 'avg-calories',
          icon: appIcons.templates.calories,
          label: 'Avg Calories',
          value: `${overview.averageCalories}kcal`,
          iconTone: 'kcal',
          className: styles.averageCaloriesCard,
        },
        {
          key: 'avg-macros',
          icon: appIcons.templates.macros,
          label: 'Avg Macros',
          value: formatAverageMacros(overview),
          className: styles.averageMacrosCard,
        },
      ]}
    />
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
