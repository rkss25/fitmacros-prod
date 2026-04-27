import { Flame, Infinity as InfinityIcon, NotebookPen, PieChart, SquarePen } from 'lucide-react';

import MiniStatCard from '../../../components/ui/MiniStatCard';
import OverviewCard from '../../../components/ui/OverviewCard';
import { formatMacroSummary } from '../../../lib/utils/format';
import { FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT } from '../../../domain/features';

export default function TemplateLibraryOverviewCard({
  templateCount,
  templateLimit,
  hasUnlimitedTemplates,
  templateManagementUsage,
  overview,
}) {
  return (
    <OverviewCard>
      <MiniStatCard
        icon={NotebookPen}
        label="Library Size"
        value={getLibrarySizeNode({ templateCount, templateLimit, hasUnlimitedTemplates })}
      />
      <MiniStatCard
        icon={SquarePen}
        label="Weekly edits"
        value={
          hasUnlimitedTemplates ? (
            <InfinityIcon size={14} strokeWidth={2.1} />
          ) : `${templateManagementUsage.count}/${FREE_TEMPLATE_MANAGEMENT_WEEKLY_LIMIT}`
        }
      />
      <MiniStatCard
        icon={Flame}
        label="Avg Kcal"
        value={`${overview.averageCalories}kcal`}
      />
      <MiniStatCard
        icon={PieChart}
        label="Avg Macros"
        value={formatAverageMacros(overview)}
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
    <span style={librarySizeUnlimitedStyle}>
      <span>{templateCount}</span>
      <InfinityIcon size={14} strokeWidth={2.1} />
    </span>
  );
}

const librarySizeUnlimitedStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
};
