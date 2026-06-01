import { appIcons } from '../../../components/ui/appIcons';

import { buildEngineProjectionReportViewModel } from '../../../core/engine/indexPublic';

import DialogOverlay from '../../../components/ui/overlays/DialogOverlay';
import Card from '../../../components/ui/Card';
import DragScrollRegion from '../../../components/ui/DragScrollRegion';
import IconButton from '../../../components/ui/IconButton';
import ProjectionChartCard from './ProjectionChartCard';
import ProjectionReportPdfButton from './ProjectionReportPdfButton';
import styles from './ProjectionDetailedReportOverlay.module.css';

export default function ProjectionDetailedReportOverlay({
  onClose,
  scenario,
  referenceMetrics,
  macroPlan,
  metrics,
  adaptiveRecommendation,
  chart,
  insights,
  sensitivities,
  checkpoints,
  plateau,
  targetDatePlan,
}) {
  const {
    displaySensitivities,
    displayPlateau,
    displayInsights,
    methodology,
  } = buildEngineProjectionReportViewModel({
    scenario,
    referenceMetrics,
    macroPlan,
    metrics,
    plateau,
    insights,
    sensitivities,
  });

  return (
    <DialogOverlay
      open
      onClose={onClose}
      className={styles.overlayWrap}
      backdropClassName={styles.overlayBackdrop}
      panelLayerClassName={styles.overlayPanelWrap}
      ariaLabel="Projection report"
      backdropAs="div"
      closeOnBackdrop
      closeOnEscape
      scrollable
    >
        <Card className={styles.overlayCard} padding="14px">
          <div className={styles.overlayHeader}>
            <div className={styles.overlayHeaderCopy}>
              <div className={styles.overlayEyebrow}>Projection report</div>
              <div className={styles.overlayTitle}>Detailed simulator readout</div>
              <div className={styles.overlayDescription}>
                A plain-English read of the projection, the assumptions behind it,
                and the levers that can change the path.
              </div>
            </div>

            <div className={styles.overlayHeaderActions}>
              <ProjectionReportPdfButton
                scenario={scenario}
                referenceMetrics={referenceMetrics}
                macroPlan={macroPlan}
                metrics={metrics}
                adaptiveRecommendation={adaptiveRecommendation}
                plateau={displayPlateau}
                targetDatePlan={targetDatePlan}
                sensitivities={displaySensitivities}
                insights={displayInsights}
                checkpoints={checkpoints}
              />

              <IconButton
                icon={appIcons.projection.close}
                onClick={onClose}
                title="Close projection report"
                aria-label="Close projection report"
                size={15}
                strokeWidth={2.2}
                variant="plain"
                className={styles.closeButton}
              />
            </div>
          </div>

          <div className={styles.overlayContent}>
            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Projection"
                description="Best, realistic, and worst-case scenario curves."
              />
              <ProjectionChartCard
                chart={chart}
                goal={scenario.goal}
                title="Projection"
                scenario={scenario}
                referenceMetrics={referenceMetrics}
                metrics={metrics}
              />
            </section>

            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Methodology"
                description="The basic inputs and assumptions used to build this projection."
              />

              <div className={styles.methodologyGrid}>
                {methodology.map((item) => (
                  <MethodologyCard key={item.title} {...item} />
                ))}
              </div>
            </section>

            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Coach view"
                description="What the current setup is signalling right now."
              />

              <div className={styles.reportInsightGrid}>
                {displayInsights.map((item) => (
                  <InsightCard key={item.title} {...item} />
                ))}
              </div>
            </section>

            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Sensitivity"
                description="See which small adjustments change the path most."
              />

              <div className={styles.reportSensitivityGrid}>
                {displaySensitivities.map((item) => (
                  <div key={item.id} className={styles.reportSensitivityCard}>
                    <div className={styles.reportSensitivityLabel}>{item.label}</div>
                    <div className={styles.reportSensitivityImpact}>
                      {item.impact}
                    </div>
                    <div className={styles.reportSensitivityDetail}>
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Feasibility"
                description="Plateau and deadline context for the current scenario."
              />

              <div className={styles.reportDualColumn}>
                <div className={styles.feasibilityPanel}>
                  <div className={styles.feasibilityTitle}>Plateau watch</div>
                  <div className={styles.feasibilityLabel}>
                    {displayPlateau.label}
                  </div>
                  <div className={styles.reportPlateauList}>
                    {(displayPlateau.reasons.length
                      ? displayPlateau.reasons
                      : ['No major plateau signal stands out yet.']
                    ).map((reason) => (
                      <div key={reason} className={styles.reportPlateauItem}>
                        {reason}
                      </div>
                    ))}
                  </div>
                </div>

                {targetDatePlan ? (
                  <div className={styles.feasibilityPanel}>
                    <div className={styles.feasibilityTitle}>Target date</div>
                    <div className={styles.feasibilityLabel}>
                      {targetDatePlan.realismLabel}
                    </div>
                    <div className={styles.reportPlateauItem}>
                      {targetDatePlan.detail}
                    </div>
                  </div>
                ) : null}
              </div>
            </section>

            <section className={styles.reportSection}>
              <CompactSectionHeader
                title="Weekly path"
                description="Drag horizontally on desktop or swipe on touch devices."
              />

              <DragScrollRegion
                className={styles.weeklyScrollWrap}
                contentClassName={styles.weeklyScrollContent}
              >
                {checkpoints.map((point) => (
                  <div key={point.week} className={styles.weeklyCarouselCard}>
                    <div className={styles.weeklyCarouselLabel}>{point.label}</div>
                    <div className={styles.weeklyCarouselValue}>
                      {point.weight} kg
                    </div>
                    <div className={styles.weeklyCarouselMeta}>
                      {point.week === 0
                        ? 'Starting point'
                        : `${formatSigned(point.weeklyChange)} kg this week`}
                    </div>
                    <div className={styles.weeklyCarouselMeta}>
                      {point.tdee} TDEE · {point.effectiveIntake} intake
                    </div>
                    <div className={styles.weeklyCarouselMeta}>
                      {point.distanceFromGoal} kg from goal
                    </div>
                  </div>
                ))}
              </DragScrollRegion>
            </section>
          </div>

          <div className={styles.reportEndCap}>
            <div className={styles.reportEndRule} />
            <div className={styles.reportEndLabel}>End of report</div>
          </div>
        </Card>
    </DialogOverlay>
  );
}

function CompactSectionHeader({ title, description }) {
  return (
    <div className={styles.sectionHeader}>
      <div className={styles.sectionTitle}>{title}</div>
      <div className={styles.sectionDescription}>{description}</div>
    </div>
  );
}

function MethodologyCard({ title, body }) {
  return (
    <div className={styles.methodologyCard}>
      <div className={styles.methodologyTitle}>{title}</div>
      <div className={styles.methodologyBody}>{body}</div>
    </div>
  );
}

function InsightCard({ title, body, tone = 'default' }) {
  const toneClass =
    tone === 'warning'
      ? styles.insightWarning
      : tone === 'success'
      ? styles.insightSuccess
      : '';

  return (
    <div className={[styles.insightCard, toneClass].filter(Boolean).join(' ')}>
      <div className={styles.insightTitle}>{title}</div>
      <div className={styles.insightBody}>{body}</div>
    </div>
  );
}

function formatSigned(value) {
  const number = roundDisplay(value, 2);
  return `${number > 0 ? '+' : ''}${number}`;
}

function roundDisplay(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}

// FILE: /src/features/projection/components/ProjectionDetailedReportOverlay.jsx
