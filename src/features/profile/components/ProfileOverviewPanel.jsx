import { appIcons } from '../../../components/ui/appIcons';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import { formatValueWithUnit } from '../../../lib/utils/format';
import styles from './ProfileOverviewPanel.module.css';

export default function ProfileOverviewPanel({
  displayName = '',
  goalLabel = '—',
  currentWeight = '',
  targetWeight = '',
  calories = '',
  protein = '',
  macroFacts = [],
  details = [],
  references = [],
  isBusy = false,
  onEditProfile,
}) {
  const currentLabel = currentWeight ? formatValueWithUnit(currentWeight, 'kg') : '—';
  const targetLabel = targetWeight ? formatValueWithUnit(targetWeight, 'kg') : '—';
  const weightDelta = getWeightDeltaLabel(currentWeight, targetWeight);
  const title = displayName ? `${displayName}'s profile` : 'Your profile';

  return (
    <div className={styles.profileView}>
      <Card variant="hero" className={styles.heroCard} padding="16px">
        <div className={styles.heroTopRow}>
          <div className={styles.identityBlock}>
            <div className={styles.avatar} aria-hidden="true">
              <appIcons.profile.current size={21} strokeWidth={2.15} />
            </div>
            <div className={styles.identityCopy}>
              <div className={styles.eyebrow}>Profile</div>
              <h1 className={styles.heroTitle}>{title}</h1>
              <p className={styles.heroSubtitle}>
                {goalLabel} · {currentLabel} → {targetLabel}
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            compact
            noPressEffect
            disabled={isBusy}
            onClick={onEditProfile}
          >
            Edit profile
          </Button>
        </div>

        <div className={styles.heroSummaryGrid}>
          <HeroMetric icon={appIcons.profile.recommendation} label="Daily target" value={calories ? formatValueWithUnit(calories, 'kcal') : '—'} />
          <HeroMetric icon={appIcons.dashboard.highlights.macros} label="Protein focus" value={protein ? formatValueWithUnit(protein, 'g') : '—'} />
          <HeroMetric icon={appIcons.profile.target} label="Target move" value={weightDelta} />
        </div>
      </Card>

      <div className={styles.contentGrid}>
        <Card variant="subtle" className={styles.goalCard} padding="14px">
          <SectionHeader
            icon={appIcons.profile.target}
            eyebrow="Goal"
            title="Weight direction"
            description="Your current plan at a glance."
          />
          <div className={styles.goalLineCard}>
            <div className={styles.goalEndpoints}>
              <div>
                <span className={styles.endpointLabel}>Current</span>
                <strong>{currentLabel}</strong>
              </div>
              <div className={styles.goalBadge}>{goalLabel}</div>
              <div>
                <span className={styles.endpointLabel}>Target</span>
                <strong>{targetLabel}</strong>
              </div>
            </div>
            <div className={styles.goalTrack} aria-hidden="true">
              <span className={styles.goalTrackLine} />
              <span className={styles.goalTrackDot} />
              <span className={styles.goalTrackDot} />
            </div>
            <p className={styles.goalCaption}>{weightDelta}</p>
          </div>
        </Card>

        <Card variant="subtle" className={styles.targetsCard} padding="14px">
          <SectionHeader
            icon={appIcons.dashboard.highlights.macros}
            eyebrow="Targets"
            title="Daily macros"
            description="The numbers used across Today, History, and Insights."
          />
          <div className={styles.metricGrid}>
            {macroFacts.map((item) => (
              <MetricTile key={item.key} {...item} />
            ))}
          </div>
        </Card>
      </div>

      <div className={styles.contentGridSecondary}>
        <Card variant="subtle" className={styles.detailCard} padding="14px">
          <SectionHeader
            icon={appIcons.profile.current}
            eyebrow="Body details"
            title="Profile inputs"
            description="Used to estimate suggested nutrition targets."
          />
          <div className={styles.detailList}>
            {details.map((item) => (
              <DetailRow key={item.key} {...item} />
            ))}
          </div>
        </Card>

        <Card variant="subtle" className={styles.detailCard} padding="14px">
          <SectionHeader
            icon={appIcons.profile.bmr}
            eyebrow="References"
            title="Calculated baseline"
            description="Reference values behind the current plan."
          />
          <div className={styles.referenceGrid}>
            {references.map((item) => (
              <ReferenceTile key={item.key} {...item} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function HeroMetric({ icon: Icon, label, value }) {
  return (
    <div className={styles.heroMetric}>
      <span className={styles.heroMetricIcon} aria-hidden="true">
        <Icon size={15} strokeWidth={2.1} />
      </span>
      <span className={styles.heroMetricCopy}>
        <span>{label}</span>
        <strong>{value}</strong>
      </span>
    </div>
  );
}

function SectionHeader({ icon: Icon, eyebrow, title, description }) {
  return (
    <div className={styles.sectionHeader}>
      <span className={styles.sectionIcon} aria-hidden="true">
        <Icon size={16} strokeWidth={2.15} />
      </span>
      <span className={styles.sectionCopy}>
        <span className={styles.sectionEyebrow}>{eyebrow}</span>
        <strong className={styles.sectionTitle}>{title}</strong>
        <span className={styles.sectionDescription}>{description}</span>
      </span>
    </div>
  );
}

function MetricTile({ label, value, icon: Icon, tone = 'accent' }) {
  return (
    <div className={styles.metricTile} data-tone={tone}>
      <span className={styles.metricIcon} aria-hidden="true">
        {Icon ? <Icon size={15} strokeWidth={2.1} /> : null}
      </span>
      <span className={styles.metricCopy}>
        <span>{label}</span>
        <strong>{value}</strong>
      </span>
    </div>
  );
}

function DetailRow({ label, value, icon: Icon }) {
  return (
    <div className={styles.detailRow}>
      <span className={styles.detailIcon} aria-hidden="true">
        {Icon ? <Icon size={14} strokeWidth={2.1} /> : null}
      </span>
      <span className={styles.detailLabel}>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ReferenceTile({ label, value }) {
  return (
    <div className={styles.referenceTile}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function getWeightDeltaLabel(currentWeight, targetWeight) {
  const current = Number(currentWeight || 0);
  const target = Number(targetWeight || 0);
  if (!current || !target) {
    return 'Target not set';
  }

  const delta = Math.abs(current - target);
  if (delta < 0.05) {
    return 'At target';
  }

  return `${formatValueWithUnit(delta, 'kg')} to target`;
}
