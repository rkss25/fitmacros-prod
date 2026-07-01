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
    <div className={screenStyles.sections}>
      <SkeletonCard className={styles.genericHero}>
        <LogSectionHeaderSkeleton iconSize="38px" titleWidth="44%" metaWidth="62%" actionCount={1} />
        <SkeletonBlock width="100%" height="78px" radius="var(--radius-lg)" />
      </SkeletonCard>
      <LogSectionSkeleton rows={3} />
    </div>
  );
}

function TodayScreenSkeleton() {
  return (
    <div className={styles.todaySections} data-skeleton-kind="today-screen">
      <TodayHeroSkeleton />
      <AdSlotSkeleton />
      <div className={styles.followUpContent}>
        <GuidanceCardSkeleton />
        <div className={styles.mealGrid}>
          {['breakfast', 'lunch', 'dinner', 'snack'].map((meal) => (
            <LogSectionSkeleton key={meal} rows={2} titleWidth="96px" metaWidth="72px" />
          ))}
        </div>
      </div>
    </div>
  );
}

function HistoryScreenSkeleton() {
  return (
    <>
      <div className={screenStyles.stickyRegion} data-skeleton-kind="history-toolbar">
        <div className={screenStyles.stickyPanel}>
          <RangeToolbarSkeleton count={4} />
        </div>
      </div>

      <div className={screenStyles.sections} data-skeleton-kind="history-screen">
        <HistoryHeroSkeleton />
        <AdSlotSkeleton />
        <OverviewSectionSkeleton />
        <LogSectionSkeleton rows={3} titleWidth="72px" metaWidth="190px" actionCount={2} />
      </div>
    </>
  );
}

function QuickLogScreenSkeleton() {
  return (
    <>
      <div className={screenStyles.stickyStack} data-skeleton-kind="quick-log-toolbar">
        <SearchQuickAddSkeleton filterCount={4} />
        <AdSlotSkeleton compact />
      </div>

      <div className={screenStyles.sections} data-skeleton-kind="quick-log-screen">
        <LogSectionSkeleton rows={4} titleWidth="84px" metaWidth="124px" />
      </div>
    </>
  );
}

function MealsScreenSkeleton() {
  return (
    <>
      <div className={screenStyles.stickyStack} data-skeleton-kind="meals-toolbar">
        <SearchQuickAddSkeleton filterCount={5} />
      </div>

      <div className={screenStyles.sections} data-skeleton-kind="meals-screen">
        <OverviewSectionSkeleton />
        <AdSlotSkeleton />
        <LogSectionSkeleton rows={4} titleWidth="92px" metaWidth="112px" actionCount={1} />
      </div>
    </>
  );
}

function InsightsScreenSkeleton() {
  return (
    <>
      <div className={screenStyles.stickyRegion} data-skeleton-kind="insights-toolbar">
        <div className={screenStyles.stickyPanel}>
          <RangeToolbarSkeleton count={6} />
        </div>
      </div>

      <div className={screenStyles.sections} data-skeleton-kind="insights-screen">
        <InsightsHighlightsSkeleton />
        <AdSlotSkeleton />
        <div className={styles.chartGrid}>
          <ChartCardSkeleton />
          <ChartCardSkeleton />
          <ChartCardSkeleton />
          <ChartCardSkeleton />
        </div>
        <GuidanceCardSkeleton />
      </div>
    </>
  );
}

function PremiumScreenSkeleton() {
  return (
    <div className={styles.premiumScreen} data-skeleton-kind="premium-screen">
      <PremiumSectionSkeleton hero />
      <PremiumPricingSkeleton />
      <PremiumBenefitsSkeleton />
      <PremiumSectionSkeleton cta />
    </div>
  );
}

function SimulatorScreenSkeleton() {
  return (
    <div className={screenStyles.sections} data-skeleton-kind="simulator-screen">
      <ChartCardSkeleton tall footerItems={4} />
      <GuidanceCardSkeleton rows={3} />
      <div className={styles.simulatorInputGrid}>
        <SimulatorInputPanelSkeleton />
        <SimulatorInputPanelSkeleton />
      </div>
    </div>
  );
}

function AdminScreenSkeleton() {
  return (
    <main className={styles.adminScreen} aria-hidden="true" data-skeleton-kind="admin-screen">
      <LogSectionSkeleton rows={0} titleWidth="86px" metaWidth="" actionCount={2}>
        <AdminSubsectionSkeleton titleWidth="92px" />
        <AdminSubsectionSkeleton titleWidth="70px" />
        <AdminSubsectionSkeleton titleWidth="86px" />
        <AdminButtonGroupSkeleton count={3} />
        <AdminButtonGroupSkeleton count={3} />
      </LogSectionSkeleton>
      <ChartCardSkeleton tall footerItems={4} />
      <LogSectionSkeleton rows={0} titleWidth="104px" metaWidth="" actionCount={1}>
        <SkeletonBlock width="100%" height="42px" radius="var(--radius-md)" />
        <SkeletonBlock width="100%" height="62px" radius="var(--radius-md)" />
        <SkeletonMetricGrid count={4} className={styles.adminMetricGrid} />
        <div className={styles.adminJobActions}>
          <SkeletonBlock width="100%" height="34px" radius="999px" />
          <SkeletonBlock width="100%" height="34px" radius="999px" />
        </div>
        <TableSkeleton rows={4} />
      </LogSectionSkeleton>
    </main>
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
    <div className={styles.publicFormScreen} data-skeleton-kind={`${kind}-screen`}>
      <SkeletonCard className={styles.publicFormIntroCard}>
        <SkeletonBlock width={kind === 'feedback' ? '78px' : '64px'} height="10px" radius="999px" />
        <SkeletonText lines={2} width="62%" lastWidth="46%" />
        <SkeletonText lines={2} width="78%" lastWidth="64%" />
      </SkeletonCard>
      <SkeletonCard className={styles.publicFormCard}>
        <LogSectionHeaderSkeleton iconSize="38px" titleWidth={kind === 'feedback' ? '164px' : '142px'} metaWidth="220px" actionCount={0} />
        <div className={styles.formGrid}>
          <SkeletonBlock width="100%" height="46px" radius="var(--radius-md)" />
          <SkeletonBlock width="100%" height="46px" radius="var(--radius-md)" />
          <SkeletonBlock width="100%" height="46px" radius="var(--radius-md)" />
          <SkeletonBlock width="100%" height="128px" radius="var(--radius-md)" />
          <SkeletonBlock width="100%" height="52px" radius="var(--radius-md)" />
        </div>
        <SkeletonBlock width="132px" height="38px" radius="999px" />
      </SkeletonCard>
    </div>
  );
}

function TodayHeroSkeleton() {
  return (
    <SkeletonCard className={styles.todayHero}>
      <div className={styles.todayDateRow}>
        <SkeletonBlock width="132px" height="12px" radius="999px" />
      </div>

      <div className={styles.todayEnergyRow}>
        <SideMetricSkeleton />
        <div className={styles.calorieRingSkeleton}>
          <SkeletonCircle size="100%" />
          <div className={styles.ringCenterSkeleton}>
            <SkeletonBlock width="58px" height="16px" radius="999px" />
            <SkeletonBlock width="52px" height="9px" radius="999px" />
          </div>
        </div>
        <SideMetricSkeleton />
      </div>

      <SkeletonBlock width="100%" height="1px" radius="999px" className={styles.softDivider} />

      <div className={styles.todayMacroGrid}>
        {Array.from({ length: 3 }).map((_, index) => (
          <MacroRingSkeleton key={index} />
        ))}
      </div>
    </SkeletonCard>
  );
}

function SideMetricSkeleton() {
  return (
    <div className={styles.sideMetricSkeleton}>
      <SkeletonBlock width="52px" height="10px" radius="999px" />
      <SkeletonBlock width="64px" height="16px" radius="999px" />
      <SkeletonBlock width="30px" height="8px" radius="999px" />
    </div>
  );
}

function MacroRingSkeleton() {
  return (
    <div className={styles.macroRingItemSkeleton}>
      <div className={styles.macroRingSkeleton}>
        <SkeletonCircle size="100%" />
        <div className={styles.ringCenterSkeleton}>
          <SkeletonBlock width="38px" height="12px" radius="999px" />
          <SkeletonBlock width="48px" height="8px" radius="999px" />
        </div>
      </div>
      <SkeletonBlock width="54px" height="9px" radius="999px" />
    </div>
  );
}

function GuidanceCardSkeleton({ rows = 1 }) {
  return (
    <SkeletonCard className={styles.guidanceCard}>
      <LogSectionHeaderSkeleton iconSize="42px" titleWidth="48%" metaWidth="32%" actionCount={1} />
      {rows > 1 ? (
        <div className={styles.guidanceRows}>
          {Array.from({ length: rows }).map((_, index) => (
            <SkeletonBlock key={index} width="100%" height="34px" radius="var(--radius-md)" />
          ))}
        </div>
      ) : null}
    </SkeletonCard>
  );
}

function RangeToolbarSkeleton({ count = 4 }) {
  return (
    <SkeletonCard compact className={styles.rangeToolbar}>
      <div className={styles.rangeQuickFilters} style={{ '--skeleton-filter-count': count }}>
        {Array.from({ length: count }).map((_, index) => (
          <SkeletonBlock key={index} width="100%" height="38px" radius="var(--radius-md)" />
        ))}
      </div>
    </SkeletonCard>
  );
}

function SearchQuickAddSkeleton({ filterCount = 4 }) {
  return (
    <SkeletonCard className={styles.searchQuickAddCard}>
      <div className={styles.searchActionRow}>
        <SkeletonBlock width="100%" height="46px" radius="999px" />
        <SkeletonCircle size="46px" />
      </div>
      <div className={styles.inlineFilterRow}>
        {Array.from({ length: filterCount }).map((_, index) => (
          <SkeletonBlock
            key={index}
            width={`${56 + ((index * 13) % 36)}px`}
            height="28px"
            radius="999px"
          />
        ))}
      </div>
    </SkeletonCard>
  );
}

function AdSlotSkeleton({ compact = false }) {
  return (
    <div className={[styles.adSlot, compact ? styles.adSlotCompact : ''].filter(Boolean).join(' ')} aria-hidden="true">
      <SkeletonBlock width="100%" height={compact ? '32px' : '44px'} radius="var(--radius-lg)" />
    </div>
  );
}

function LogSectionSkeleton({
  rows = 3,
  titleWidth = '118px',
  metaWidth = '148px',
  actionCount = 1,
  children = null,
}) {
  return (
    <SkeletonCard className={styles.logSectionCard}>
      <LogSectionHeaderSkeleton
        iconSize="42px"
        titleWidth={titleWidth}
        metaWidth={metaWidth}
        actionCount={actionCount}
      />
      {children ? <div className={styles.logSectionBody}>{children}</div> : null}
      {!children && rows > 0 ? (
        <div className={styles.foodRows}>
          {Array.from({ length: rows }).map((_, index) => (
            <SkeletonRow key={index} leading action lines={2} />
          ))}
        </div>
      ) : null}
    </SkeletonCard>
  );
}

function LogSectionHeaderSkeleton({
  iconSize = '42px',
  titleWidth = '120px',
  metaWidth = '132px',
  actionCount = 1,
}) {
  return (
    <div className={styles.logSectionHeader}>
      <SkeletonCircle size={iconSize} />
      <div className={styles.headerCopySkeleton}>
        <SkeletonBlock width={titleWidth} height="13px" radius="999px" />
        {metaWidth ? <SkeletonBlock width={metaWidth} height="9px" radius="999px" /> : null}
      </div>
      <div className={styles.headerActionsSkeleton}>
        {Array.from({ length: actionCount }).map((_, index) => (
          <SkeletonCircle key={index} size="38px" />
        ))}
      </div>
    </div>
  );
}

function OverviewSectionSkeleton() {
  return (
    <LogSectionSkeleton rows={0} titleWidth="86px" metaWidth="134px" actionCount={1}>
      <SkeletonMetricGrid count={4} className={styles.overviewGrid} />
    </LogSectionSkeleton>
  );
}

function HistoryHeroSkeleton() {
  return (
    <SkeletonCard className={styles.historyHero}>
      <div className={styles.todayDateRow}>
        <SkeletonBlock width="172px" height="12px" radius="999px" />
      </div>
      <div className={styles.gaugeGrid}>
        {Array.from({ length: 4 }).map((_, index) => (
          <GaugeCardSkeleton key={index} />
        ))}
      </div>
    </SkeletonCard>
  );
}

function GaugeCardSkeleton() {
  return (
    <div className={styles.gaugeCardSkeleton}>
      <SkeletonBlock width="100%" height="74px" radius="999px 999px 12px 12px" />
      <SkeletonBlock width="62px" height="9px" radius="999px" />
      <SkeletonBlock width="48px" height="14px" radius="999px" />
      <SkeletonBlock width="76px" height="8px" radius="999px" />
    </div>
  );
}

function InsightsHighlightsSkeleton() {
  return (
    <div className={styles.highlightsGrid}>
      {Array.from({ length: 4 }).map((_, index) => (
        <SkeletonCard compact key={index} className={styles.highlightCard}>
          <SkeletonCircle size="24px" />
          <SkeletonText lines={2} width="58%" lastWidth="74%" />
        </SkeletonCard>
      ))}
    </div>
  );
}

function ChartCardSkeleton({ tall = false, footerItems = 3 }) {
  return (
    <SkeletonCard className={styles.chartCard}>
      <div className={styles.chartHeaderRow}>
        <span />
        <div className={styles.chartTitleStack}>
          <SkeletonBlock width="138px" height="12px" radius="999px" />
          <SkeletonBlock width="94px" height="8px" radius="999px" />
        </div>
        <div className={styles.headerActionsSkeleton}>
          <SkeletonCircle size="30px" />
        </div>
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
      <div className={styles.chartFooterGrid} style={{ '--skeleton-footer-count': footerItems }}>
        {Array.from({ length: footerItems }).map((_, index) => (
          <SkeletonCard compact key={index} className={styles.chartFooterItem}>
            <SkeletonBlock width="42px" height="8px" radius="999px" />
            <SkeletonBlock width="58px" height="12px" radius="999px" />
          </SkeletonCard>
        ))}
      </div>
    </SkeletonCard>
  );
}

function PremiumSectionSkeleton({ hero = false, cta = false }) {
  return (
    <SkeletonCard className={styles.premiumSectionCard}>
      <div className={styles.premiumIntroRow}>
        <SkeletonCircle size="42px" />
        <div className={styles.headerCopySkeleton}>
          <SkeletonBlock width={hero ? '180px' : cta ? '220px' : '132px'} height="16px" radius="999px" />
          <SkeletonText lines={2} width="100%" lastWidth="74%" />
        </div>
      </div>
      {hero ? <SkeletonMetricGrid count={2} className={styles.statusGrid} /> : null}
      {cta ? <SkeletonBlock width="100%" height="40px" radius="999px" /> : null}
    </SkeletonCard>
  );
}

function PremiumPricingSkeleton() {
  return (
    <SkeletonCard className={styles.premiumSectionCard}>
      <div className={styles.premiumIntroRow}>
        <SkeletonCircle size="42px" />
        <div className={styles.headerCopySkeleton}>
          <SkeletonBlock width="92px" height="16px" radius="999px" />
          <SkeletonText lines={2} width="100%" lastWidth="82%" />
        </div>
      </div>
      <div className={styles.planGrid}>
        <PlanCardSkeleton />
        <PlanCardSkeleton />
      </div>
    </SkeletonCard>
  );
}

function PremiumBenefitsSkeleton() {
  return (
    <SkeletonCard className={styles.premiumSectionCard}>
      <div className={styles.premiumIntroRow}>
        <SkeletonCircle size="42px" />
        <div className={styles.headerCopySkeleton}>
          <SkeletonBlock width="132px" height="16px" radius="999px" />
          <SkeletonText lines={2} width="100%" lastWidth="78%" />
        </div>
      </div>
      <div className={styles.benefitGroups}>
        <BenefitGroupSkeleton />
        <BenefitGroupSkeleton />
      </div>
    </SkeletonCard>
  );
}

function PlanCardSkeleton() {
  return (
    <SkeletonCard className={styles.planCard}>
      <div className={styles.planHeaderSkeleton}>
        <SkeletonBlock width="82px" height="13px" radius="999px" />
        <SkeletonBlock width="72px" height="20px" radius="999px" />
      </div>
      <SkeletonBlock width="118px" height="28px" radius="999px" />
      <SkeletonText lines={2} width="100%" lastWidth="68%" />
      <SkeletonBlock width="100%" height="38px" radius="999px" />
    </SkeletonCard>
  );
}

function BenefitGroupSkeleton() {
  return (
    <SkeletonCard className={styles.benefitGroup}>
      <div className={styles.compactHeader}>
        <SkeletonCircle size="24px" />
        <SkeletonBlock width="82px" height="12px" radius="999px" />
      </div>
      <div className={styles.contentRows}>
        <SkeletonRow leading action={false} lines={1} />
        <SkeletonRow leading action={false} lines={1} />
        <SkeletonRow leading action={false} lines={1} />
      </div>
    </SkeletonCard>
  );
}

function SimulatorInputPanelSkeleton() {
  return (
    <LogSectionSkeleton rows={0} titleWidth="154px" metaWidth="184px" actionCount={1}>
      <div className={styles.simulatorFields}>
        <SkeletonBlock width="100%" height="42px" radius="var(--radius-md)" />
        <SkeletonBlock width="100%" height="42px" radius="var(--radius-md)" />
        <SkeletonBlock width="100%" height="42px" radius="var(--radius-md)" />
        <SkeletonBlock width="100%" height="42px" radius="var(--radius-md)" />
      </div>
    </LogSectionSkeleton>
  );
}

function AdminSubsectionSkeleton({ titleWidth = '82px' }) {
  return (
    <section className={styles.adminSubsectionSkeleton}>
      <SkeletonBlock width={titleWidth} height="11px" radius="999px" />
      <SkeletonMetricGrid count={4} className={styles.adminMetricGrid} />
    </section>
  );
}

function AdminButtonGroupSkeleton({ count = 3 }) {
  return (
    <section className={styles.adminSubsectionSkeleton}>
      <SkeletonBlock width="126px" height="11px" radius="999px" />
      <div className={styles.adminButtonGrid} style={{ '--skeleton-admin-button-count': count }}>
        {Array.from({ length: count }).map((_, index) => (
          <SkeletonBlock key={index} width="100%" height="34px" radius="999px" />
        ))}
      </div>
    </section>
  );
}

function TableSkeleton({ rows = 4 }) {
  return (
    <div className={styles.tableSkeleton}>
      <div className={styles.tableHeaderSkeleton}>
        {Array.from({ length: 5 }).map((_, index) => (
          <SkeletonBlock key={index} width="100%" height="10px" radius="999px" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div className={styles.tableRowSkeleton} key={rowIndex}>
          {Array.from({ length: 5 }).map((_, index) => (
            <SkeletonBlock key={index} width="100%" height="9px" radius="999px" />
          ))}
        </div>
      ))}
    </div>
  );
}
