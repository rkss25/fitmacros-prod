import { Flame, Infinity as InfinityIcon, NotebookPen, PieChart, SquarePen } from 'lucide-react';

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
}) {
  return (
    <OverviewCard className={styles.card} minItemWidth={132}>
      <MiniStatCard
        icon={NotebookPen}
        label="Library Size"
        value={getLibrarySizeNode({ templateCount, templateLimit, hasUnlimitedTemplates })}
        className={styles.statCard}
      />
      <MiniStatCard
        icon={SquarePen}
        label="Weekly edits"
        value={
          hasUnlimitedTemplates ? (
            <InfinityIcon size={14} strokeWidth={2.1} />
          ) : `${templateManagementUsage.count}/${FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT}`
        }
        className={styles.statCard}
      />
      <MiniStatCard
        icon={Flame}
        label="Avg Kcal"
        value={`${overview.averageCalories}kcal`}
        className={styles.statCard}
      />
      <MiniStatCard
        icon={PieChart}
        label="Avg Macros"
        value={formatAverageMacros(overview)}
        className={styles.statCard}
      />
    </OverviewCard>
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
      <InfinityIcon size={14} strokeWidth={2.1} />
    </span>
  );
}
