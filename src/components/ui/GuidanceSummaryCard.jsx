import { useMemo, useState } from 'react';

import Card from './Card';
import IconButton from './IconButton';
import AnalysisStateChip from './AnalysisStateChip';
import { getAnalysisStateLabel } from './AnalysisStateChip.utils';
import { appIcons } from './appIcons';

import styles from './GuidanceSummaryCard.module.css';

const DefaultIcon = appIcons.dashboard.guidance;

export default function GuidanceSummaryCard({
  insights = [],
  icon: Icon = DefaultIcon,
  emptyTitle = 'No guidance yet',
  expandLabel = 'Expand guidance',
  collapseLabel = 'Collapse guidance',
  detailsLabel = 'Guidance details',
  defaultExpanded = false,
  className = '',
}) {
  const safeInsights = useMemo(
    () => (Array.isArray(insights) ? insights.filter(Boolean) : []),
    [insights]
  );
  const [expanded, setExpanded] = useState(defaultExpanded);
  const summary = safeInsights[0] || null;
  const title = summary?.title || emptyTitle;
  const statusTone = summary?.tone || (safeInsights.length ? 'info' : 'neutral');
  const statusLabel = getSummaryStatusLabel(summary, safeInsights);
  const detailLines = useMemo(
    () => buildDetailLines(safeInsights),
    [safeInsights]
  );
  const detailCount = detailLines.length;
  const detailCountLabel = detailCount === 1 ? '1 item' : `${detailCount} items`;
  const ToggleIcon = expanded ? appIcons.controls.collapse : appIcons.controls.expand;
  const canExpand = detailCount > 0;

  return (
    <Card variant="subtle" padding="0" className={[styles.card, className].filter(Boolean).join(' ')}>
      <div className={styles.header}>
        <span className={styles.iconWrap} aria-hidden="true">
          <Icon size={30} strokeWidth={2.45} />
        </span>

        <div className={styles.copyColumn}>
          {statusLabel || canExpand ? (
            <div className={styles.statusRow} aria-label="Guidance summary">
              {statusLabel ? (
                <AnalysisStateChip
                  label={statusLabel}
                  statusLabel={statusLabel}
                  tone={statusTone}
                  borderless
                />
              ) : null}
              {canExpand ? <span className={styles.countPill}>{detailCountLabel}</span> : null}
            </div>
          ) : null}
          <div className={styles.title}>{title}</div>
        </div>

        {canExpand ? (
          <IconButton
            icon={ToggleIcon}
            onClick={() => setExpanded((current) => !current)}
            title={expanded ? collapseLabel : expandLabel}
            aria-label={expanded ? collapseLabel : expandLabel}
            aria-expanded={expanded}
            size={18}
            strokeWidth={2.25}
            noPressEffect
            variant="plain"
            className={styles.toggleButton}
          />
        ) : (
          <span aria-hidden="true" className={styles.toggleSpacer} />
        )}
      </div>

      {expanded && canExpand ? (
        <div className={styles.body} role="list" aria-label={detailsLabel}>
          {detailLines.map((item) => (
            <div key={item.id} className={styles.detailRow} role="listitem">
              <div className={styles.detailText}>{item.description}</div>
            </div>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

function getSummaryStatusLabel(summary, insights) {
  const explicitLabel = formatStatusLabel(summary?.statusLabel);

  if (explicitLabel) {
    return explicitLabel;
  }

  if (!insights.length) {
    return 'No data';
  }

  return getAnalysisStateLabel({
    tone: summary?.tone || 'info',
    statusLabel: getGuidanceToneStatusLabel(summary?.tone),
  });
}

function getGuidanceToneStatusLabel(tone) {
  if (tone === 'positive') return 'Good';
  if (tone === 'warning') return 'Caution';
  if (tone === 'neutral') return 'No data';
  return 'Info';
}

function formatStatusLabel(label) {
  const normalized = String(label || '').trim();

  if (normalized.toLowerCase() === 'on track') {
    return 'On Track';
  }

  return normalized;
}

function buildDetailLines(insights) {
  if (!insights.length) {
    return [];
  }

  return insights
    .map((item, index) => ({
      id: item.id || `guidance-detail-${index}`,
      description: item.description || '',
    }))
    .filter((item) => item.description);
}
