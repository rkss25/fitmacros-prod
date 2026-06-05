import LogSectionCard from './LogSectionCard';
import { appIcons } from './appIcons';

export default function AnalyticsSectionFrame({
  label,
  title = '',
  icon = appIcons.navigation.insights,
  metaText = '',
  action = null,
  children,
}) {
  const resolvedTitle = title || toTitleCase(label || 'Section');

  return (
    <LogSectionCard
      icon={icon}
      title={resolvedTitle}
      metaText={metaText}
      expanded
      headerExtras={action}
      bodyClassName="analytics-section-frame-body"
    >
      {children}
    </LogSectionCard>
  );
}

function toTitleCase(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (match) => match.toUpperCase());
}
