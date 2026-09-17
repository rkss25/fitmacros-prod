import { useMemo, useState } from 'react';

import Card from './Card';
import AnalysisStateChip from './AnalysisStateChip';
import CountPill from './CountPill';
import TapFeedbackButton from './TapFeedbackButton';
import DisclosureMotion from './DisclosureMotion';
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
  const statusLabel = formatStatusLabel(summary?.statusLabel) || deriveStatusLabel(summary, safeInsights);
  const statusTone = summary?.tone || deriveStatusTone(statusLabel);
  const detailLines = useMemo(
    () => buildDetailLines(safeInsights),
    [safeInsights]
  );
  const detailCount = detailLines.length;
  const detailCountLabel = detailCount === 1 ? '1 item' : `${detailCount} items`;
  const canExpand = detailCount > 0;

  const HeaderElement = canExpand ? TapFeedbackButton : 'div';
  const headerProps = canExpand
    ? {
        onClick: () => setExpanded((current) => !current),
        'aria-label': expanded ? collapseLabel : expandLabel,
        'aria-expanded': expanded,
        noPressEffect: true,
      }
    : {};

  return (
    <Card variant="subtle" padding="0" data-uiux-guidance="true" className={[styles.card, className].filter(Boolean).join(' ')}>
      <HeaderElement
        className={[styles.header, canExpand ? styles.headerInteractive : ''].filter(Boolean).join(' ')}
        {...headerProps}
      >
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
              {canExpand ? <CountPill className={styles.countPill}>{detailCountLabel}</CountPill> : null}
            </div>
          ) : null}
          <div className={styles.title}>{title}</div>
        </div>
      </HeaderElement>

      <DisclosureMotion open={expanded && canExpand} className={styles.bodyMotion}>
        <div className={styles.body} role="list" aria-label={detailsLabel}>
          {detailLines.map((item) => (
            <div key={item.id} className={styles.detailRow} role="listitem">
              <div className={styles.detailText}>{item.description}</div>
            </div>
          ))}
        </div>
      </DisclosureMotion>
    </Card>
  );
}


function deriveStatusLabel(summary, insights) {
  if (!summary && !insights.length) return 'No data';
  const tone = String(summary?.tone || '').toLowerCase();
  if (['success', 'positive', 'good', 'on-track', 'on track'].includes(tone)) return 'Good';
  if (['warning', 'caution'].includes(tone)) return 'Caution';
  if (['danger', 'poor', 'critical'].includes(tone)) return 'Poor';
  if (insights.length) return 'Good';
  return 'No data';
}

function deriveStatusTone(label) {
  const normalized = String(label || '').toLowerCase();
  if (normalized === 'good' || normalized === 'on track') return 'success';
  if (normalized === 'caution') return 'warning';
  if (normalized === 'poor') return 'danger';
  if (normalized === 'no data') return 'neutral';
  return 'info';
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
