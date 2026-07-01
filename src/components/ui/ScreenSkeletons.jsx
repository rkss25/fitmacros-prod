import screenStyles from '../layout/ScreenScaffold.module.css';
import {
  SkeletonBlock,
  SkeletonCard,
  SkeletonCircle,
  SkeletonMetricGrid,
  SkeletonRow,
  SkeletonText,
} from './Skeleton';
import styles from './ScreenSkeletons.module.css';

const skeletonByScreen = {
  dashboard: TodayScreenSkeleton,
  history: HistoryScreenSkeleton,
  quickLog: QuickLogScreenSkeleton,
  insights: InsightsScreenSkeleton,
  templates: MealsScreenSkeleton,
  premium: PremiumScreenSkeleton,
  projectionSimulator: SimulatorScreenSkeleton,
  admin: AdminScreenSkeleton,
  contact: ContactScreenSkeleton,
  feedback: FeedbackScreenSkeleton,
};

export default function AppScreenSkeleton({ screen = 'dashboard' }) {
  const Skeleton = skeletonByScreen[screen] || GenericScreenSkeleton;

  return (
    <section
      className={screenStyles.page}
      aria-label="Loading screen"
      role="status"
      data-skeleton-screen={screen}
    >
      <Skeleton />
    </section>
  );
}

export function GenericScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.genericHero}>
        <SkeletonText lines={2} width="44%" lastWidth="62%" />
        <SkeletonBlock width="100%" height="78px" radius="var(--radius-lg)" />
      </SkeletonCard>
      <ContentCardSkeleton rows={3} />
    </div>
  );
}

function TodayScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.todayHero}>
        <div className={styles.todayHeroTop}>
          <div className={styles.todayHeroCopy}>
            <SkeletonBlock width="84px" height="10px" radius="999px" />
            <SkeletonText lines={2} width="168px" lastWidth="118px" />
          </div>
          <SkeletonCircle size="116px" />
        </div>
        <div className={styles.macroGrid}>
          {Array.from({ length: 4 }).map((_, index) => (
            <MiniMetricSkeleton key={index} />
          ))}
        </div>
      </SkeletonCard>

      <SkeletonCard className={styles.guidanceCard}>
        <div className={styles.cardHeadingRow}>
          <SkeletonCircle size="30px" />
          <SkeletonText lines={2} width="172px" lastWidth="118px" />
        </div>
        <SkeletonBlock width="100%" height="46px" radius="var(--radius-md)" />
      </SkeletonCard>

      <div className={styles.mealGrid}>
        {['breakfast', 'lunch', 'dinner', 'snack'].map((meal) => (
          <MealLogSkeleton key={meal} />
        ))}
      </div>
    </div>
  );
}

function HistoryScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.stickyToolbar}>
        <div className={styles.pillRow}>
          <SkeletonBlock width="72px" height="30px" radius="999px" />
          <SkeletonBlock width="82px" height="30px" radius="999px" />
          <SkeletonBlock width="96px" height="30px" radius="999px" />
          <SkeletonCircle size="30px" />
        </div>
      </SkeletonCard>

      <SkeletonCard className={styles.historyHero}>
        <SkeletonText lines={2} width="46%" lastWidth="58%" />
        <SkeletonMetricGrid count={4} className={styles.heroMetricGrid} />
      </SkeletonCard>

      <div className={styles.twoColumnGrid}>
        <ContentCardSkeleton rows={2} compactHeader />
        <ContentCardSkeleton rows={2} compactHeader />
      </div>

      <SkeletonCard className={styles.resultsCard}>
        <div className={styles.cardHeadingRow}>
          <SkeletonCircle size="32px" />
          <SkeletonText lines={2} width="120px" lastWidth="86px" />
          <SkeletonCircle size="30px" />
        </div>
        <DayLogSkeleton />
        <DayLogSkeleton />
      </SkeletonCard>
    </div>
  );
}

function QuickLogScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.searchToolbar}>
        <div className={styles.searchRow}>
          <SkeletonBlock width="100%" height="38px" radius="999px" />
          <SkeletonCircle size="38px" />
        </div>
        <div className={styles.pillRow}>
          <SkeletonBlock width="78px" height="28px" radius="999px" />
          <SkeletonBlock width="76px" height="28px" radius="999px" />
          <SkeletonBlock width="88px" height="28px" radius="999px" />
          <SkeletonBlock width="72px" height="28px" radius="999px" />
        </div>
      </SkeletonCard>

      <div className={styles.quickLogSections}>
        <FoodListSkeleton titleWidth="94px" rows={3} />
        <FoodListSkeleton titleWidth="78px" rows={3} />
        <FoodListSkeleton titleWidth="86px" rows={3} />
      </div>
    </div>
  );
}

function MealsScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.mealsToolbar}>
        <div className={styles.cardHeadingRow}>
          <SkeletonText lines={2} width="132px" lastWidth="92px" />
          <SkeletonCircle size="38px" />
        </div>
        <div className={styles.searchRow}>
          <SkeletonBlock width="100%" height="36px" radius="999px" />
          <SkeletonCircle size="36px" />
        </div>
      </SkeletonCard>

      <div className={styles.templateGrid}>
        {Array.from({ length: 4 }).map((_, index) => (
          <TemplateCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

function InsightsScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.stickyToolbar}>
        <SkeletonBlock width="142px" height="11px" radius="999px" />
        <div className={styles.pillRow}>
          <SkeletonBlock width="70px" height="28px" radius="999px" />
          <SkeletonBlock width="74px" height="28px" radius="999px" />
          <SkeletonBlock width="92px" height="28px" radius="999px" />
        </div>
      </SkeletonCard>
      <SkeletonMetricGrid count={4} />
      <div className={styles.chartGrid}>
        <ChartSkeleton />
        <ChartSkeleton />
        <ChartSkeleton />
        <ChartSkeleton />
      </div>
      <ContentCardSkeleton rows={3} compactHeader />
    </div>
  );
}

function PremiumScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.premiumHero}>
        <SkeletonText lines={3} width="54%" lastWidth="72%" />
        <SkeletonBlock width="168px" height="38px" radius="999px" />
      </SkeletonCard>
      <div className={styles.planGrid}>
        <PlanCardSkeleton />
        <PlanCardSkeleton />
      </div>
      <ContentCardSkeleton rows={3} compactHeader />
    </div>
  );
}

function SimulatorScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.simulatorHero}>
        <SkeletonText lines={3} width="50%" lastWidth="62%" />
        <div className={styles.pillRow}>
          <SkeletonBlock width="92px" height="30px" radius="999px" />
          <SkeletonBlock width="118px" height="30px" radius="999px" />
        </div>
      </SkeletonCard>
      <div className={styles.simulatorGrid}>
        <ContentCardSkeleton rows={4} compactHeader />
        <ChartSkeleton tall />
      </div>
      <SkeletonMetricGrid count={4} />
    </div>
  );
}

function AdminScreenSkeleton() {
  return (
    <div className={styles.stack}>
      <SkeletonMetricGrid count={4} />
      <div className={styles.adminControlsGrid}>
        <AdminControlSkeleton />
        <AdminControlSkeleton />
      </div>
      <ChartSkeleton tall />
      <ContentCardSkeleton rows={4} compactHeader />
    </div>
  );
}

function ContactScreenSkeleton() {
  return <FormScreenSkeleton kind="contact" />;
}

function FeedbackScreenSkeleton() {
  return <FormScreenSkeleton kind="feedback" />;
}

function FormScreenSkeleton({ kind }) {
  return (
    <div className={styles.stack}>
      <SkeletonCard className={styles.formIntroCard}>
        <SkeletonBlock width="96px" height="10px" radius="999px" />
        <SkeletonText lines={3} width="58%" lastWidth="42%" />
      </SkeletonCard>
      <SkeletonCard className={styles.formCard}>
        <SkeletonText lines={2} width={kind === 'feedback' ? '180px' : '150px'} lastWidth="104px" />
        <div className={styles.formGrid}>
          <SkeletonBlock width="100%" height="42px" radius="var(--radius-md)" />
          <SkeletonBlock width="100%" height="42px" radius="var(--radius-md)" />
          <SkeletonBlock width="100%" height="42px" radius="var(--radius-md)" />
          <SkeletonBlock width="100%" height="124px" radius="var(--radius-md)" />
        </div>
        <SkeletonBlock width="132px" height="38px" radius="999px" />
      </SkeletonCard>
    </div>
  );
}

function ContentCardSkeleton({ rows = 3, compactHeader = false }) {
  return (
    <SkeletonCard className={styles.contentCard}>
      {compactHeader ? (
        <div className={styles.compactHeader}>
          <SkeletonCircle size="28px" />
          <SkeletonText lines={2} width="132px" lastWidth="86px" />
        </div>
      ) : null}
      <div className={styles.contentRows}>
        {Array.from({ length: rows }).map((_, index) => (
          <SkeletonRow key={index} action={index % 2 === 0} />
        ))}
      </div>
    </SkeletonCard>
  );
}

function FoodListSkeleton({ rows = 3, titleWidth = '90px' }) {
  return (
    <SkeletonCard className={styles.foodListCard}>
      <div className={styles.cardHeadingRow}>
        <SkeletonCircle size="32px" />
        <SkeletonBlock width={titleWidth} height="12px" radius="999px" />
        <SkeletonCircle size="28px" />
      </div>
      <div className={styles.contentRows}>
        {Array.from({ length: rows }).map((_, index) => (
          <SkeletonRow key={index} leading action={index % 2 === 0} lines={2} />
        ))}
      </div>
    </SkeletonCard>
  );
}

function MealLogSkeleton() {
  return (
    <SkeletonCard className={styles.mealCard}>
      <div className={styles.cardHeadingRow}>
        <SkeletonCircle size="34px" />
        <SkeletonText lines={2} width="96px" lastWidth="68px" />
        <SkeletonCircle size="28px" />
      </div>
      <SkeletonRow action={false} />
      <SkeletonRow action />
    </SkeletonCard>
  );
}

function DayLogSkeleton() {
  return (
    <div className={styles.dayLogGroup}>
      <SkeletonBlock width="116px" height="10px" radius="999px" />
      <SkeletonRow />
      <SkeletonRow action={false} />
    </div>
  );
}

function TemplateCardSkeleton() {
  return (
    <SkeletonCard className={styles.templateCard}>
      <div className={styles.cardHeadingRow}>
        <SkeletonCircle size="34px" />
        <SkeletonText lines={2} width="118px" lastWidth="76px" />
        <SkeletonCircle size="28px" />
      </div>
      <SkeletonMetricGrid count={4} className={styles.templateMetrics} />
    </SkeletonCard>
  );
}

function PlanCardSkeleton() {
  return (
    <SkeletonCard className={styles.planCard}>
      <SkeletonText lines={3} width="64%" lastWidth="46%" />
      <SkeletonBlock width="116px" height="38px" radius="999px" />
      <div className={styles.contentRows}>
        <SkeletonRow leading={false} action={false} lines={1} />
        <SkeletonRow leading={false} action={false} lines={1} />
        <SkeletonRow leading={false} action={false} lines={1} />
      </div>
    </SkeletonCard>
  );
}

function AdminControlSkeleton() {
  return (
    <SkeletonCard className={styles.adminControlCard}>
      <SkeletonText lines={2} width="132px" lastWidth="88px" />
      <div className={styles.pillRow}>
        <SkeletonBlock width="76px" height="30px" radius="999px" />
        <SkeletonBlock width="74px" height="30px" radius="999px" />
        <SkeletonBlock width="94px" height="30px" radius="999px" />
      </div>
    </SkeletonCard>
  );
}

function MiniMetricSkeleton() {
  return (
    <SkeletonCard compact className={styles.miniMetricCard}>
      <SkeletonCircle size="22px" />
      <SkeletonText lines={2} width="56px" lastWidth="72px" />
    </SkeletonCard>
  );
}

function ChartSkeleton({ tall = false }) {
  return (
    <SkeletonCard className={styles.chartCard}>
      <div className={styles.cardHeadingRow}>
        <SkeletonText lines={2} width="138px" lastWidth="94px" />
        <SkeletonCircle size="30px" />
      </div>
      <div className={[styles.chartBody, tall ? styles.chartBodyTall : ''].filter(Boolean).join(' ')}>
        <div className={styles.chartBars}>
          {Array.from({ length: 7 }).map((_, index) => (
            <SkeletonBlock
              key={index}
              width="100%"
              height={`${44 + ((index * 19) % 72)}px`}
              radius="999px"
            />
          ))}
        </div>
      </div>
      <div className={styles.pillRow}>
        <SkeletonBlock width="64px" height="9px" radius="999px" />
        <SkeletonBlock width="72px" height="9px" radius="999px" />
        <SkeletonBlock width="58px" height="9px" radius="999px" />
      </div>
    </SkeletonCard>
  );
}
