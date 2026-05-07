import Card from './Card';
import DropdownSectionHeader from './DropdownSectionHeader';
import EmptyState from './EmptyState';
import { SectionLoadingState } from './SectionState';

function joinClassNames(...values) {
  return values.filter(Boolean).join(' ');
}

export default function EntrySectionCard({
  title,
  headerContent,
  titleAccessory = null,
  count,
  expanded,
  onToggle,
  actions = [],
  disabled = false,
  loading = false,
  loadingLabel,
  isEmpty = false,
  emptyTitle,
  emptyDescription,
  countLabelSingular,
  countLabelPlural,
  bodyClassName = '',
  cardClassName = '',
  children,
}) {
  return (
    <Card
      variant="subtle"
      padding="0"
      className={joinClassNames(
        'fm-entry-section-card',
        disabled ? 'fm-entry-section-card--disabled' : '',
        cardClassName,
      )}
    >
      <DropdownSectionHeader
        title={title}
        count={count}
        titleAccessory={titleAccessory}
        expanded={expanded}
        onToggle={disabled ? null : onToggle}
        actions={actions}
        countLabelSingular={countLabelSingular}
        countLabelPlural={countLabelPlural}
      >
        {headerContent}
      </DropdownSectionHeader>

      {expanded ? <div className="fm-entry-section-divider" /> : null}

      {expanded ? (
        <div className={joinClassNames('fm-entry-section-body', bodyClassName)}>
          {loading ? (
            <SectionLoadingState label={loadingLabel} />
          ) : isEmpty ? (
            <EmptyState title={emptyTitle} description={emptyDescription} />
          ) : (
            children
          )}
        </div>
      ) : null}
    </Card>
  );
}
