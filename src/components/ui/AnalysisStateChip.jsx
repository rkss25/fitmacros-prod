import { getAnalysisState, getAnalysisStateLabel } from './AnalysisStateChip.utils';
import styles from './AnalysisStateChip.module.css';

export default function AnalysisStateChip({
  label = '',
  statusLabel = '',
  tone = 'neutral',
  insightId = '',
  borderless = false,
  className = '',
}) {
  const resolvedLabel = label || getAnalysisStateLabel({ tone, statusLabel });

  if (!resolvedLabel) {
    return null;
  }

  const state = getAnalysisState({ statusLabel, tone, insightId });
  const classNames = [styles.chip, styles[state], className].filter(Boolean).join(' ');

  return (
    <span
      className={classNames}
      data-borderless={borderless ? 'true' : 'false'}
      data-state={state}
    >
      {resolvedLabel}
    </span>
  );
}
