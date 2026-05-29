import { appIcons } from '../../../components/ui/appIcons';

import MiniStatCard from '../../../components/ui/MiniStatCard';
import styles from './ProfileStickySummary.module.css';

export default function ProfileStickySummary({
  compact = false,
  isOnboarding,
  statusText,
  summaryFacts,
  macroFacts,
  supportItems,
  workspaceTitle,
  workspaceDescription,
}) {
  const topCards = [...summaryFacts, ...macroFacts];

  return (
    <div className={styles.stickyWrap}>
      <div className={styles.headerRow}>
        <span className={styles.heroIcon} aria-hidden="true">
          <appIcons.profile.current size={18} strokeWidth={2.25} />
        </span>
        <div className={styles.copyColumn}>
          <div className={styles.eyebrow}>Profile</div>
          <div className={styles.titleRow}>
            <div className={styles.title}>{workspaceTitle}</div>
            <div className={styles.context}>
              <span>
                {isOnboarding
                  ? 'One-screen onboarding'
                  : 'Saved profile controls'}
              </span>
              <appIcons.profile.arrow size={11} strokeWidth={2.2} />
              <span>{statusText}</span>
            </div>
          </div>
          {!compact ? (
            <div className={styles.workspaceSummaryText}>{workspaceDescription}</div>
          ) : null}
        </div>
        <span className={styles.statusPill}>{statusText}</span>
      </div>

      <div className={compact ? styles.compactSummaryGrid : styles.summaryGrid}>
        {topCards.map((item) => (
          <MiniStatCard
            key={item.key}
            icon={item.icon}
            label={item.label}
            value={item.value}
          />
        ))}
      </div>

      {!compact ? (
        <div className={styles.supportRow}>
          {supportItems.map(({ key, ...item }) => (
            <SupportChip key={key} {...item} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SupportChip({ icon: Icon, label }) {
  return (
    <div className={styles.supportChip}>
      {Icon ? (
        <span className={styles.supportChipIcon}>
          <Icon size={10} strokeWidth={2.1} />
        </span>
      ) : null}
      <span className={styles.supportChipLabel}>{label}</span>
    </div>
  );
}

