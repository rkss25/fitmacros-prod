import { useRef } from 'react';

import { appIcons } from '../../../components/ui/appIcons';

import { buildEngineProjectionReportViewModel } from '../../../core/engine/indexPublic';

import DialogOverlay from '../../../components/ui/overlays/DialogOverlay';
import Card from '../../../components/ui/Card';
import DragScrollRegion from '../../../components/ui/DragScrollRegion';
import IconButton from '../../../components/ui/IconButton';
import ProjectionChartCard from './ProjectionChartCard';
import ProjectionReportPdfButton from './ProjectionReportPdfButton';
import styles from './ProjectionDetailedReportOverlay.module.css';

const REPORT_DRAG_CLOSE_DISTANCE_PX = 110;
const REPORT_DRAG_CLOSE_VELOCITY_PX_PER_MS = 0.7;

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
  const dragStateRef = useRef(null);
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

  function handleDragStart(event) {
    if (!onClose || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }

    event.preventDefault();
    dragStateRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      velocity: 0,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handleDragMove(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const elapsed = Math.max(1, now - dragState.lastTime);
    dragState.velocity = (event.clientY - dragState.lastY) / elapsed;
    dragState.lastY = event.clientY;
    dragState.lastTime = now;
  }

  function handleDragEnd(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const finalY = Number.isFinite(event.clientY) ? event.clientY : dragState.lastY;
    const distance = finalY - dragState.startY;
    dragStateRef.current = null;

    if (
      distance >= REPORT_DRAG_CLOSE_DISTANCE_PX ||
      (distance > 44 && dragState.velocity >= REPORT_DRAG_CLOSE_VELOCITY_PX_PER_MS)
    ) {
      onClose?.();
    }
  }

  function handleDragCancel(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    dragStateRef.current = null;
  }

  const pdfPayload = {
    scenario,
    referenceMetrics,
    macroPlan,
    metrics,
    adaptiveRecommendation,
    plateau: displayPlateau,
    targetDatePlan,
    sensitivities: displaySensitivities,
    insights: displayInsights,
    checkpoints,
  };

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
      lockBodyScroll
      scrollable
    >
      <Card className={styles.overlayCard} padding="0">
        <div className={styles.dragHandleWrap}
          role="presentation"
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragCancel}
        >
          <span className={styles.dragHandle} />
        </div>

        <header className={styles.overlayHeader}>
          <div className={styles.overlayHeaderCopy}>
            <div className={styles.overlayTitle}>Projection report</div>
            <div className={styles.overlayDescription}>
              Projection path, methodology, and coaching notes.
            </div>
          </div>

          <div className={styles.overlayHeaderActions}>
            <ProjectionReportPdfButton {...pdfPayload} iconOnly />

            <IconButton
              icon={appIcons.projection.close}
              onClick={onClose}
              title="Close projection report"
              aria-label="Close projection report"
              size={17}
              strokeWidth={2.2}
              variant="subtle"
              surface="hover"
              highlight="hover"
              highlightSurface="none"
              className={styles.closeButton}
            />
          </div>
        </header>

        <div className={styles.overlayContent}>
          <section className={styles.reportSection}>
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
              description="How this path is estimated from your targets and execution settings."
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
              description="The main takeaways from this setup."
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
              description="Which levers would move the projection most."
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
              description="Deadline, plateau, and recovery context."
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
              description="Swipe sideways to review each checkpoint."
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
