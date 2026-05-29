import { appIcons } from '../../../components/ui/appIcons';
import Card from '../../../components/ui/Card';
import styles from './ProfileOverviewPanel.module.css';

export default function ProfileOverviewPanel({
  isOnboarding,
  statusText,
  summaryFacts,
  macroFacts,
  supportItems,
  workspaceTitle,
  workspaceDescription,
}) {
  const goalFact = findFact(summaryFacts, 'goal');
  const currentFact = findFact(summaryFacts, 'current');
  const targetFact = findFact(summaryFacts, 'target');
  const tdeeFact = findFact(summaryFacts, 'tdee');
  const calorieFact = findFact(macroFacts, 'kcal');
  const macroTiles = macroFacts.filter((item) => item.key !== 'kcal');
  const GoalIcon = goalFact?.icon || null;

  return (
    <Card variant="hero" className={styles.panel} padding="var(--space-4)">
      <div className={styles.headerRow}>
        <div className={styles.identityRow}>
          <span className={styles.avatar} aria-hidden="true">
            <appIcons.profile.current size={19} strokeWidth={2.1} />
          </span>
          <div className={styles.headerCopy}>
            <div className={styles.eyebrow}>Profile</div>
            <h2 className={styles.title}>{workspaceTitle}</h2>
            <p className={styles.description}>{workspaceDescription}</p>
          </div>
        </div>
        <span className={styles.statusPill}>{statusText}</span>
      </div>

      <div className={styles.storyGrid}>
        <div className={styles.journeyCard}>
          <div className={styles.cardLabel}>Body plan</div>
          <div className={styles.journeyLine}>
            <MetricStack label="Current" value={currentFact?.value || '—'} />
            <span className={styles.journeyArrow} aria-hidden="true">
              <appIcons.profile.arrow size={16} strokeWidth={2.2} />
            </span>
            <MetricStack label="Target" value={targetFact?.value || '—'} />
          </div>
          <div className={styles.goalLine}>
            <span className={styles.goalIcon} aria-hidden="true">
              {GoalIcon ? <GoalIcon size={13} strokeWidth={2.2} /> : null}
            </span>
            <span>{goalFact?.value || 'Goal not set'}</span>
          </div>
        </div>

        <div className={styles.energyCard}>
          <div className={styles.cardLabel}>Daily energy</div>
          <div className={styles.energyValue}>{calorieFact?.value || '—'}</div>
          <div className={styles.energyMeta}>Target against {tdeeFact?.value || 'current TDEE'}</div>
        </div>

        <div className={styles.macroCard}>
          <div className={styles.cardLabel}>Macro split</div>
          <div className={styles.macroGrid}>
            {macroTiles.map((item) => (
              <div key={item.key} className={styles.macroTile}>
                <span className={styles.macroLabel}>{item.label}</span>
                <span className={styles.macroValue}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.supportRow} aria-label={isOnboarding ? 'Setup context' : 'Profile context'}>
        {supportItems.map(({ key, ...item }) => (
          <SupportChip key={key} {...item} />
        ))}
      </div>
    </Card>
  );
}

function MetricStack({ label, value }) {
  return (
    <div className={styles.metricStack}>
      <span className={styles.metricLabel}>{label}</span>
      <span className={styles.metricValue}>{value}</span>
    </div>
  );
}

function SupportChip({ icon: Icon, label }) {
  return (
    <span className={styles.supportChip}>
      {Icon ? (
        <span className={styles.supportChipIcon} aria-hidden="true">
          <Icon size={10} strokeWidth={2.1} />
        </span>
      ) : null}
      <span>{label}</span>
    </span>
  );
}

function findFact(items, key) {
  return (Array.isArray(items) ? items : []).find((item) => item?.key === key) || null;
}
