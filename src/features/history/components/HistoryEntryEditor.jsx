import { Menu, Minus, Scale, SquarePen, Trash2 } from 'lucide-react';

import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import Button from '../../../components/ui/Button';
import IconButton from '../../../components/ui/IconButton';
import ActionMenu from '../../../components/ui/ActionMenu';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import {
  SectionEmptyState,
  SectionLoadingState,
} from '../../../components/ui/SectionState';
import { compactSecondaryButtonStyle } from '../../../components/ui/sharedButtonStyles';
import { featureKeys } from '../../../domain/features';
import {
  isAdjustmentEntry,
  isAutoLoggedEntry,
  normalizeDayEntry,
} from '../../../domain/dailyLogs';
import { VERTICAL_SCROLL_REVEAL_CLASS } from '../../../lib/ui/scrollBehavior';
import { typography } from '../../../styles/typography';

function AdjustmentEntryRow({
  entry,
  menuOpen = false,
  onMenuOpenChange,
  onEdit,
  onDelete,
  deleteState = 'idle',
}) {
  return (
    <FoodEntryRow
      compact
      truncate
      titleText="Adjustment"
      name="Adjustment"
      loggedAt={entry?.loggedAt}
      proteinG={entry?.proteinG}
      carbsG={entry?.carbsG}
      fatG={entry?.fatG}
      kcal={entry?.kcal}
      servings={1}
      action={
        deleteState === 'idle' ? (
          <ActionMenu
            open={menuOpen}
            onOpenChange={onMenuOpenChange}
            triggerTitle="Open adjustment actions"
            renderTrigger={({ open, toggle, title }) => (
              <IconButton
                icon={Menu}
                onClick={toggle}
                active={open}
                title={title}
                size={14}
                strokeWidth={2.15}
                variant="round"
                style={{ width: 32, height: 32, minWidth: 32, minHeight: 32, borderRadius: 999 }}
              />
            )}
            items={[
              {
                key: 'edit-adjustment',
                icon: SquarePen,
                label: 'Edit',
                description: 'Update this day adjustment.',
                onSelect: onEdit,
              },
              {
                key: 'delete-adjustment',
                icon: Trash2,
                label: 'Delete',
                description: 'Remove this day adjustment.',
                tone: 'danger',
                onSelect: onDelete,
              },
            ]}
          />
        ) : (
          <AsyncIconActionButton
            state={deleteState}
            idleIcon={Minus}
            onClick={onDelete}
            idleTitle="Delete adjustment"
            loadingTitle="Deleting…"
            successTitle="Deleted"
            size={14}
            strokeWidth={2.2}
            disabled
          />
        )
      }
    />
  );
}

function getExpandedInstruction({
  expandedDayIsToday,
  expandedAdjustmentEntry,
  hasAdjustmentAccess,
}) {
  if (expandedDayIsToday) {
    return 'Adjustment is only available for past days. For today, continue logging or editing entries normally.';
  }

  if (expandedAdjustmentEntry) {
    return hasAdjustmentAccess
      ? 'This day already has an adjustment entry. Edit or remove the adjustment entry to make changes. Individual food entries are locked while the day is adjusted.'
      : 'History Adjustment is a Premium feature. Upgrade to use Adjust for past days.';
  }

  return hasAdjustmentAccess
    ? 'Enter what you actually had for this day. We will add one adjustment for the difference.'
    : 'History Adjustment is available on Premium for past days.';
}

export default function HistoryEntryEditor({
  dayId,
  todayKey,
  entries = [],
  loading = false,
  hasAdjustmentAccess = false,
  activeAdjustmentMenuDayId = '',
  onAdjustmentMenuOpenChange,
  onOpenAdjustmentEditor,
  onOpenAdjustmentPremium,
  onAdjustmentDelete,
  adjustmentDeleteState = 'idle',
  adjustmentDeleteEntry = null,
  visibleMealEntries = [],
  activeMealDeleteKey = '',
  onMealDelete,
  shouldScrollEntries = false,
  onEntriesScroll,
  getEntriesScrollClassName,
  entriesContainerMaxHeightStyle,
}) {
  const normalizedEntries = entries.map((entry) => normalizeDayEntry(entry));
  const expandedAdjustmentEntry =
    normalizedEntries.find((entry) => isAdjustmentEntry(entry)) || null;
  const expandedMealEntries = normalizedEntries.filter(
    (entry) => !isAdjustmentEntry(entry)
  );
  const expandedDayIsToday = dayId === todayKey;
  const visibleAdjustmentEntry = adjustmentDeleteEntry || expandedAdjustmentEntry;
  const mealEntriesToRender = visibleMealEntries.length
    ? visibleMealEntries
    : expandedMealEntries;

  return (
    <div style={expandedWrapStyle}>
      <div style={expandedHeaderActionsRowStyle}>
        <div style={expandedHeaderInstructionStyle}>
          {getExpandedInstruction({
            expandedDayIsToday,
            expandedAdjustmentEntry,
            hasAdjustmentAccess,
          })}
        </div>

        <Button
          variant="secondary"
          compact
          data-no-press="true"
          onClick={() =>
            hasAdjustmentAccess
              ? onOpenAdjustmentEditor(dayId)
              : onOpenAdjustmentPremium(featureKeys.historyAdjustment)
          }
          disabled={expandedDayIsToday || Boolean(expandedAdjustmentEntry)}
          style={adjustmentButtonStyle}
        >
          <Scale size={14} strokeWidth={2.15} />
          <span>Adjust</span>
        </Button>
      </div>

      {loading ? (
        <SectionLoadingState label="Loading entries..." />
      ) : normalizedEntries.length === 0 ? (
        <SectionEmptyState
          title="No visible entries"
          description="The day total exists, but no item rows were returned."
        />
      ) : (
        <div
          className={getEntriesScrollClassName(
            shouldScrollEntries ? VERTICAL_SCROLL_REVEAL_CLASS : ''
          )}
          onScroll={onEntriesScroll}
          style={{
            ...expandedEntriesContainerStyle,
            ...(shouldScrollEntries ? entriesContainerMaxHeightStyle : null),
          }}
        >
          <div style={expandedEntriesListStyle}>
            {visibleAdjustmentEntry ? (
              <AdjustmentEntryRow
                entry={visibleAdjustmentEntry}
                menuOpen={activeAdjustmentMenuDayId === dayId}
                onMenuOpenChange={(open) =>
                  onAdjustmentMenuOpenChange(open ? dayId : '')
                }
                onEdit={() => onOpenAdjustmentEditor(dayId)}
                onDelete={() => onAdjustmentDelete(dayId)}
                deleteState={adjustmentDeleteState}
              />
            ) : null}

            {mealEntriesToRender.map((entry, index) => (
              <FoodEntryRow
                key={entry.id}
                compact
                truncate
                titleText={entry.templateName}
                name={entry.templateName}
                category={entry.category}
                loggedAt={entry.loggedAt}
                leadingIndicator={
                  isAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
                }
                proteinG={entry.proteinG}
                carbsG={entry.carbsG}
                fatG={entry.fatG}
                kcal={entry.kcal}
                servings={entry.servings}
                swipeAction={() => onMealDelete(entry, index)}
                swipeActionLabel="Delete"
                swipeActionAriaLabel="Delete entry"
                action={
                  <AsyncIconActionButton
                    state={activeMealDeleteKey === entry.id ? 'loading' : 'idle'}
                    idleIcon={Trash2}
                    onClick={() => onMealDelete(entry, index)}
                    idleTitle="Delete entry"
                    loadingTitle="Deleting…"
                    successTitle="Deleted"
                    tone="danger"
                    size={14}
                    strokeWidth={2.15}
                    disabled={
                      activeMealDeleteKey !== '' &&
                      activeMealDeleteKey !== entry.id
                    }
                  />
                }
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const expandedHeaderActionsRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 10,
  padding: '0 0 10px',
};

const expandedHeaderInstructionStyle = {
  ...typography.helper,
  lineHeight: 'var(--line-height-snug)',
  color: 'var(--text-muted)',
  minWidth: 0,
  flex: 1,
  paddingRight: 6,
};

const adjustmentButtonStyle = {
  ...compactSecondaryButtonStyle,
  flexShrink: 0,
};

const expandedWrapStyle = {
  padding: '10px',
  borderTop: '1px solid var(--divider)',
  background:
    'color-mix(in srgb, var(--surface-strong) 82%, var(--surface) 18%)',
};

const expandedEntriesContainerStyle = {
  minHeight: 0,
  overflow: 'hidden',
};

const expandedEntriesListStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};
