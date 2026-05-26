import { useMemo, useState } from 'react';

import Card from './Card';
import IconButton from './IconButton';
import CountPill from './CountPill';
import AnalysisStateChip from './AnalysisStateChip';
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
  const statusLabel = formatStatusLabel(summary?.statusLabel) || getDerivedStatusLabel(summary, safeInsights);
  const statusTone = summary?.tone || getDerivedStatusTone(statusLabel) || 'info';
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
                  statusLabel={summary?.statusLabel}
                  tone={statusTone}
                  borderless
                />
              ) : null}
              {canExpand ? <CountPill variant="guidance">{detailCountLabel}</CountPill> : null}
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


function getDerivedStatusLabel(summary, insights = []) {
  if (!summary && !insights.length) {
    return 'No data';
  }

  const tones = insights.map((item) => String(item?.tone || '').toLowerCase());
  if (tones.includes('warning')) {
    return 'Caution';
  }

  if (tones.includes('negative')) {
    return 'Poor';
  }

  if (tones.includes('positive')) {
    return 'Good';
  }

  return 'Info';
}

function getDerivedStatusTone(label) {
  const normalized = String(label || '').toLowerCase();
  if (normalized === 'good') return 'positive';
  if (normalized === 'caution' || normalized === 'poor') return 'warning';
  if (normalized === 'no data') return 'neutral';
  return 'info';
}
