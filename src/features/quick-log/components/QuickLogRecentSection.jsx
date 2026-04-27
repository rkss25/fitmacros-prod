import { ArrowUpDown, Check, Plus } from 'lucide-react';

import AsyncIconActionButton from '../../../components/ui/AsyncIconActionButton';
import AutoLogIndicator from '../../../components/ui/AutoLogIndicator';
import FoodEntryRow from '../../../components/ui/FoodEntryRow';
import HelperTooltip from '../../../components/ui/HelperTooltip';
import { PRODUCT_INLINE_HELPER_TOOLTIP_PROPS } from '../../../components/ui/helperTooltipConfig';
import QuickLogEntrySection from './QuickLogEntrySection';
import {
  getEntryDateTimeMeta,
  isQuickLogAutoLoggedEntry,
} from '../lib/quickLogScreen.utils';

export default function QuickLogRecentSection({
  entries,
  expanded,
  onToggle,
  onToggleSort,
  sortOrder,
  disabled = false,
  loading = false,
  templatesById,
  inlineLogActionKey,
  inlineLogActionState,
  disableOtherInlineActions,
  onLogEntry,
}) {
  return (
    <QuickLogEntrySection
      headerContent={<RecentHeaderTitle count={entries.length} />}
      count={entries.length}
      expanded={expanded}
      onToggle={onToggle}
      actions={[
        {
          key: 'sort-recent',
          icon: ArrowUpDown,
          onClick: onToggleSort,
          title:
            sortOrder === 'desc' ? 'Sort oldest first' : 'Sort newest first',
          disabled,
        },
      ]}
      disabled={disabled}
      loading={loading && !entries.length}
      loadingLabel="Loading recent meals..."
      isEmpty={entries.length === 0}
      emptyTitle="No recent meals"
      emptyDescription="Only template-backed foods that still match the current template can appear here."
    >
      <div className="fm-entry-list">
        {entries.map((entry) => {
          const template = templatesById[entry.templateId];
          const loggedMeta = getEntryDateTimeMeta(entry.loggedAt);
          const actionKey = `recent-${entry.id}`;

          return (
            <FoodEntryRow
              key={entry.id}
              compact
              truncate
              titleText={entry.templateName}
              name={entry.templateName}
              category={entry.category}
              leadingIndicator={
                isQuickLogAutoLoggedEntry(entry) ? <AutoLogIndicator /> : null
              }
              trailingDate={loggedMeta.date}
              trailingDateAriaLabel={
                loggedMeta.date ? `Logged date ${loggedMeta.date}` : undefined
              }
              trailingTime={loggedMeta.time}
              trailingTimeAriaLabel={
                loggedMeta.time ? `Logged time ${loggedMeta.time}` : undefined
              }
              proteinG={entry.proteinG}
              carbsG={entry.carbsG}
              fatG={entry.fatG}
              kcal={entry.kcal}
              servings={entry.servings}
              action={
                <AsyncIconActionButton
                  state={
                    inlineLogActionKey === actionKey
                      ? inlineLogActionState
                      : 'idle'
                  }
                  idleIcon={Plus}
                  successIcon={Check}
                  onClick={() =>
                    template
                      ? onLogEntry(actionKey, template, Number(entry.servings || 1))
                      : undefined
                  }
                  idleTitle={`Log ${entry.templateName}`}
                  loadingTitle="Logging…"
                  successTitle="Logged"
                  size={14}
                  strokeWidth={2.2}
                  disabled={
                    !template ||
                    disabled ||
                    (disableOtherInlineActions && inlineLogActionKey !== actionKey)
                  }
                />
              }
              className={disabled ? 'fm-entry-row--disabled' : ''}
            />
          );
        })}
      </div>
    </QuickLogEntrySection>
  );
}

function RecentHeaderTitle({ count }) {
  return (
    <div style={recentHeaderCopyStyle}>
      <div style={recentHeaderTitleRowStyle}>
        <span style={recentHeaderTitleStyle}>Recent</span>
        <HelperTooltip
          text="Shows 5 most recent foods."
          ariaLabel="Recent foods information"
          {...PRODUCT_INLINE_HELPER_TOOLTIP_PROPS}
        />
      </div>
      <div style={recentHeaderMetaStyle}>
        {count} {count === 1 ? 'item' : 'items'}
      </div>
    </div>
  );
}

const recentHeaderCopyStyle = {
  minWidth: 0,
  display: 'grid',
  gap: 2,
};

const recentHeaderTitleRowStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  minWidth: 0,
};

const recentHeaderTitleStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--type-weight-eyebrow)',
  lineHeight: 'var(--line-height-tight)',
  letterSpacing: 'var(--tracking-wide)',
  textTransform: 'uppercase',
  color: 'var(--type-color-eyebrow)',
};

const recentHeaderMetaStyle = {
  fontSize: 'var(--type-size-caption)',
  fontWeight: 'var(--type-weight-helper)',
  lineHeight: 'var(--line-height-tight)',
  color: 'var(--text-soft-ui)',
};
