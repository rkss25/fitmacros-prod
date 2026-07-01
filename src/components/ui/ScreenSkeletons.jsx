import screenStyles from '../layout/ScreenScaffold.module.css';
import {
  SkeletonBlock,
  SkeletonCard,
  SkeletonCircle,
  SkeletonMetricGrid,
  SkeletonRow,
  SkeletonSection,
  SkeletonText,
} from './Skeleton';
import styles from './ScreenSkeletons.module.css';

const skeletonByScreen = {
  dashboard: TodayScreenSkeleton,
  history: HistoryScreenSkeleton,
  quickLog: QuickLogScreenSkeleton,
  insights: InsightsScreenSkeleton,
  templates: MealsScreenSkeleton,
  more: MoreScreenSkeleton,
  profile: ProfileScreenSkeleton,
  premium: PremiumScreenSkeleton,
  notifications: NotificationsScreenSkeleton,
  projectionSimulator: SimulatorScreenSkeleton,
  admin: AdminScreenSkeleton,
};

export default function AppScreenSkeleton({ screen = 'dashboard' }) {
  const Skeleton = skeletonByScreen[screen] || GenericScreenSkeleton;

  return (
    <section className={screenStyles.page} aria-label="Loading screen" role="status">
      <Skeleton />
    </section>
  );
}

export function GenericScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.heroCard}>
        <SkeletonText lines={2} width="46%" lastWidth="64%" />
        <SkeletonMetricGrid count={4} />
      </SkeletonCard>
      <SkeletonSection rows={3} />
      <SkeletonSection rows={2} />
    </div>
  );
}

function TodayScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.todayHero}>
        <div className={styles.heroTop}>
          <SkeletonText lines={2} width="42%" lastWidth="58%" />
          <SkeletonCircle size="118px" />
        </div>
        <SkeletonMetricGrid count={4} />
      </SkeletonCard>
      <SkeletonCard>
        <SkeletonText lines={2} width="52%" lastWidth="70%" />
      </SkeletonCard>
      <div className={styles.twoColumnGrid}>
        <SkeletonSection rows={2} />
        <SkeletonSection rows={2} />
        <SkeletonSection rows={2} />
        <SkeletonSection rows={2} />
      </div>
    </div>
  );
}

function HistoryScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.toolbarCard}>
        <SkeletonBlock width="38%" height="11px" radius="999px" />
        <div className={styles.pillRow}>
          <SkeletonBlock width="64px" height="28px" radius="999px" />
          <SkeletonBlock width="72px" height="28px" radius="999px" />
          <SkeletonBlock width="88px" height="28px" radius="999px" />
        </div>
      </SkeletonCard>
      <SkeletonMetricGrid count={4} />
      <SkeletonSection rows={3} />
      <SkeletonSection rows={3} />
    </div>
  );
}

function QuickLogScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.toolbarCard}>
        <SkeletonBlock width="100%" height="38px" radius="999px" />
        <div className={styles.pillRow}>
          <SkeletonBlock width="74px" height="28px" radius="999px" />
          <SkeletonBlock width="72px" height="28px" radius="999px" />
          <SkeletonBlock width="84px" height="28px" radius="999px" />
        </div>
      </SkeletonCard>
      <SkeletonSection rows={3} />
      <SkeletonSection rows={3} />
      <SkeletonSection rows={3} />
    </div>
  );
}

function MealsScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.toolbarCard}>
        <div className={styles.headerLine}>
          <SkeletonText lines={2} width="44%" lastWidth="64%" />
          <SkeletonCircle size="38px" />
        </div>
        <SkeletonBlock width="100%" height="36px" radius="999px" />
      </SkeletonCard>
      <SkeletonSection rows={3} />
      <SkeletonSection rows={3} />
    </div>
  );
}

function InsightsScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.toolbarCard}>
        <SkeletonBlock width="44%" height="12px" radius="999px" />
        <div className={styles.pillRow}>
          <SkeletonBlock width="70px" height="28px" radius="999px" />
          <SkeletonBlock width="70px" height="28px" radius="999px" />
          <SkeletonBlock width="86px" height="28px" radius="999px" />
        </div>
      </SkeletonCard>
      <div className={styles.chartGrid}>
        <ChartSkeleton />
        <ChartSkeleton />
        <ChartSkeleton />
        <ChartSkeleton />
      </div>
    </div>
  );
}

function MoreScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard>
        <SkeletonText lines={2} width="38%" lastWidth="58%" />
      </SkeletonCard>
      <SkeletonSection rows={4} />
      <SkeletonSection rows={4} />
      <SkeletonSection rows={3} />
    </div>
  );
}

function ProfileScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard>
        <div className={styles.profileHeader}>
          <SkeletonCircle size="68px" />
          <SkeletonText lines={3} width="46%" lastWidth="60%" />
        </div>
      </SkeletonCard>
      <SkeletonMetricGrid count={4} />
      <SkeletonSection rows={3} />
      <SkeletonSection rows={2} />
    </div>
  );
}

function PremiumScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.heroCard}>
        <SkeletonText lines={3} width="52%" lastWidth="74%" />
      </SkeletonCard>
      <div className={styles.twoColumnGrid}>
        <SkeletonSection rows={3} />
        <SkeletonSection rows={3} />
      </div>
    </div>
  );
}

function NotificationsScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard>
        <SkeletonText lines={2} width="42%" lastWidth="68%" />
      </SkeletonCard>
      <SkeletonSection rows={4} />
    </div>
  );
}

function SimulatorScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.heroCard}>
        <SkeletonText lines={3} width="50%" lastWidth="64%" />
      </SkeletonCard>
      <ChartSkeleton tall />
      <SkeletonSection rows={3} />
    </div>
  );
}

function AdminScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonMetricGrid count={4} />
      <SkeletonMetricGrid count={4} />
      <ChartSkeleton tall />
      <SkeletonSection rows={4} />
    </div>
  );
}

function ChartSkeleton({ tall = false }) {
  return (
    <SkeletonCard className={styles.chartCard}>
      <div className={styles.headerLine}>
        <SkeletonText lines={2} width="40%" lastWidth="62%" />
        <SkeletonCircle size="32px" />
      </div>
      <div className={[styles.chartBody, tall ? styles.chartBodyTall : ''].filter(Boolean).join(' ')}>
        <SkeletonBlock width="100%" height="100%" radius="var(--radius-md)" />
      </div>
      <div className={styles.pillRow}>
        <SkeletonBlock width="64px" height="9px" radius="999px" />
        <SkeletonBlock width="72px" height="9px" radius="999px" />
        <SkeletonBlock width="58px" height="9px" radius="999px" />
      </div>
    </SkeletonCard>
  );
}
