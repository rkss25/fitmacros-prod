import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { formatDisplayDate } from '../../../lib/utils/date';
import {
  buildEngineProjectionReportViewModel,
  buildEngineProjectionWeeklyPathTables,
} from '../../../core/engine/indexPublic';

import DialogOverlay from '../../../components/ui/overlays/DialogOverlay';
import Card from '../../../components/ui/Card';
import AnalysisStateChip from '../../../components/ui/AnalysisStateChip';
import ScrollDownIndicator from '../../../components/ui/ScrollDownIndicator';
import ProjectionChartCard from './ProjectionChartCard';
import ProjectionReportPdfButton from './ProjectionReportPdfButton';
import styles from './ProjectionDetailedReportOverlay.module.css';

const REPORT_DRAG_CLOSE_DISTANCE_PX = 132;
const REPORT_DRAG_CLOSE_VELOCITY_PX_PER_MS = 0.72;
const REPORT_DRAG_HANDLE_RESIZE_STEP_PX = 1;

export default function ProjectionDetailedReportOverlay({
  onClose,
  scenario,
  inputScenario = null,
  referenceMetrics,
  macroPlan,
  metrics,
  adaptiveRecommendation,
  chart,
  insights,
  sensitivities,
  checkpoints,
  scenarios,
  plateau,
  targetDatePlan,
}) {
  const dragStateRef = useRef(null);
  const contentScrollRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [sheetHeight, setSheetHeight] = useState(null);
  const [canScrollContentDown, setCanScrollContentDown] = useState(false);
  const {
    displaySensitivities,
    displayPlateau,
    displayInsights,
    methodology,
    pathComparison,
    pathComparisonRead,
    adaptiveMacroTargets,
  } = buildEngineProjectionReportViewModel({
    scenario,
    referenceMetrics,
    macroPlan,
    metrics,
    plateau,
    insights,
    sensitivities,
  });

  useLayoutEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    function syncReportSheetHeight() {
      const geometry = getReportSheetGeometry();
      setSheetHeight((currentHeight) => clampReportSheetHeight(currentHeight || geometry.defaultHeight, geometry));
    }

    syncReportSheetHeight();
    window.addEventListener('resize', syncReportSheetHeight);

    return () => {
      dragStateRef.current = null;
      setDragging(false);
      window.removeEventListener('resize', syncReportSheetHeight);
    };
  }, []);

  function handleDragStart(event) {
    if (!onClose || (event.pointerType === 'mouse' && event.button !== 0)) {
      return;
    }

    event.preventDefault();
    const geometry = getReportSheetGeometry();
    const startingHeight = clampReportSheetHeight(sheetHeight || geometry.defaultHeight, geometry);

    dragStateRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: typeof performance !== 'undefined' ? performance.now() : Date.now(),
      velocity: 0,
      startHeight: startingHeight,
      currentHeight: startingHeight,
    };
    setDragging(true);
    setSheetHeight(startingHeight);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function handleDragMove(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    event.preventDefault();
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const elapsed = Math.max(1, now - dragState.lastTime);
    const signedDeltaY = event.clientY - dragState.startY;
    const geometry = getReportSheetGeometry();
    const nextHeight = clampReportSheetHeight(
      dragState.startHeight - signedDeltaY * REPORT_DRAG_HANDLE_RESIZE_STEP_PX,
      geometry
    );

    dragState.velocity = (event.clientY - dragState.lastY) / elapsed;
    dragState.currentHeight = nextHeight;
    dragState.lastY = event.clientY;
    dragState.lastTime = now;
    setSheetHeight(nextHeight);
  }

  function handleDragEnd(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const finalY = Number.isFinite(event.clientY) ? event.clientY : dragState.lastY;
    const distance = finalY - dragState.startY;
    const shouldClose =
      distance >= REPORT_DRAG_CLOSE_DISTANCE_PX ||
      (distance > 48 && dragState.velocity >= REPORT_DRAG_CLOSE_VELOCITY_PX_PER_MS);
    dragStateRef.current = null;
    setDragging(false);

    if (shouldClose) {
      onClose?.();
      return;
    }

    setSheetHeight(getReportSheetGeometry().defaultHeight);
  }

  function handleDragCancel(event) {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    dragStateRef.current = null;
    setDragging(false);
    setSheetHeight(getReportSheetGeometry().defaultHeight);
  }

  function scrollReportContentDown() {
    const node = contentScrollRef.current;
    if (!node) return;
    node.scrollBy({ top: Math.max(180, Math.round(node.clientHeight * 0.72)), behavior: 'smooth' });
  }

  const updateContentScrollIndicator = useCallback(() => {
    const node = contentScrollRef.current;
    if (!node) {
      setCanScrollContentDown(false);
      return;
    }

    const maxScrollTop = Math.max(0, node.scrollHeight - node.clientHeight);
    const nextCanScrollDown = node.scrollTop < maxScrollTop - 4;
    setCanScrollContentDown((current) => (current === nextCanScrollDown ? current : nextCanScrollDown));
  }, []);

  useEffect(() => {
    const node = contentScrollRef.current;
    if (!node) return undefined;

    const frame = window.requestAnimationFrame(updateContentScrollIndicator);
    node.addEventListener('scroll', updateContentScrollIndicator, { passive: true });
    window.addEventListener('resize', updateContentScrollIndicator);
    const resizeObserver = typeof ResizeObserver === 'function'
      ? new ResizeObserver(updateContentScrollIndicator)
      : null;
    resizeObserver?.observe(node);

    return () => {
      window.cancelAnimationFrame(frame);
      node.removeEventListener('scroll', updateContentScrollIndicator);
      window.removeEventListener('resize', updateContentScrollIndicator);
      resizeObserver?.disconnect();
    };
  }, [
    chart,
    checkpoints,
    displayInsights,
    displayPlateau,
    displaySensitivities,
    methodology,
    pathComparison,
    targetDatePlan,
    updateContentScrollIndicator,
  ]);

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
    scenarios,
    chart,
  };

  const weeklyPathTables = buildEngineProjectionWeeklyPathTables({
    scenarios: scenarios || { adaptive: { points: checkpoints } },
    macroPlan,
  });

  const reportGeometry = getReportSheetGeometry();
  const resolvedSheetHeight = sheetHeight || reportGeometry.defaultHeight;

  return (
    <DialogOverlay
      open
      onClose={onClose}
      className={styles.overlayWrap}
      backdropClassName={styles.overlayBackdrop}
      panelLayerClassName={styles.overlayPanelWrap}
      ariaLabel="Projection Report"
      backdropAs="div"
      closeOnBackdrop
      closeOnEscape
      lockBodyScroll
      scrollable
    >
      <Card
        className={[styles.overlayCard, dragging ? styles.overlayCardDragging : ''].filter(Boolean).join(' ')}
        padding="0"
        style={{
          '--projection-report-sheet-height': `${resolvedSheetHeight}px`,
          '--projection-report-sheet-min-height': `${reportGeometry.min}px`,
          '--projection-report-sheet-max-height': `${reportGeometry.max}px`,
          '--projection-report-sheet-bottom-offset': `${reportGeometry.bottomOffset}px`,
        }}
      >
        <div className={styles.dragHandleWrap}
          data-testid="projection-report-drag-handle"
          role="presentation"
          data-dragging={dragging ? 'true' : 'false'}
          onPointerDown={handleDragStart}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragCancel}
        >
          <span className={styles.dragHandle} />
        </div>

        <div ref={contentScrollRef} className={styles.overlayContent}>
          <div className={styles.reportTopBar}>
            <div className={styles.overlayTitle}>Projection Report</div>
            <ProjectionReportPdfButton {...pdfPayload} iconOnly />
          </div>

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

          <ProjectionReferenceSection
            scenario={scenario}
            inputScenario={inputScenario || scenario}
            referenceMetrics={referenceMetrics}
            macroPlan={macroPlan}
            metrics={metrics}
            adaptiveMacroTargets={adaptiveMacroTargets}
          />

          <ProjectionPathComparisonSection
            pathComparison={pathComparison}
            pathComparisonRead={pathComparisonRead}
          />

          <section className={styles.reportSection}>
            <CompactSectionHeader
              title="Methodology"
              description="How this path is estimated from your targets and execution settings."
            />

            <div className={styles.methodologyList}>
              {methodology.map((item) => (
                <MethodologyCard key={item.title} {...item} />
              ))}
            </div>
          </section>

          <section className={styles.reportSection}>
            <CompactSectionHeader
              title="Coach View"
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
              title="Weekly Path"
              description="Adaptive, Sustainable, and Baseline paths are separated so each model layer can be checked independently."
            />

            <div className={styles.weeklyPathStack}>
              {weeklyPathTables.map((table) => (
                <WeeklyPathTable key={table.id} table={table} />
              ))}
            </div>
          </section>
        </div>

        {canScrollContentDown ? (
          <ScrollDownIndicator
            className={styles.reportScrollIndicator}
            onClick={scrollReportContentDown}
            label="Scroll report content down"
          />
        ) : null}
      </Card>
    </DialogOverlay>
  );
}



function WeeklyPathTable({ table = {} }) {
  const rows = Array.isArray(table.rows) ? table.rows : [];
  if (rows.length === 0) return null;

  return (
    <div className={styles.weeklyPathTableCard} data-path={table.id}>
      <div className={styles.weeklyPathTableHeader}>
        <div>
          <div className={styles.weeklyPathTableTitle}>{table.label}</div>
          <div className={styles.weeklyPathTableDescription}>{table.description}</div>
        </div>
      </div>
      <div className={styles.weeklyPathTableScroll}>
        <table className={styles.weeklyPathTable}>
          <thead>
            <tr>
              <th>Week</th>
              <th>Weight</th>
              <th>Weekly change</th>
              <th>TDEE</th>
              <th>{table.intakeLabel || 'Intake'}</th>
              <th>Macros</th>
              <th>Balance</th>
              <th>Goal gap</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((point) => (
              <tr key={point.week ?? point.label}>
                <td>{point.label}</td>
                <td>{formatNumber(point.weight)} kg</td>
                <td>{point.week === 0 ? '—' : `${formatSigned(point.weeklyChange)} kg`}</td>
                <td>{formatWholeNumber(point.tdee)} kcal</td>
                <td>{formatWholeNumber(point.intake)} kcal</td>
                <td>{formatMacroTargets(point.macros)}</td>
                <td>{formatSigned(point.dailyBalance)} kcal</td>
                <td>{formatNumber(point.distanceFromGoal)} kg</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProjectionPathComparisonSection({ pathComparison = [], pathComparisonRead = '' }) {
  if (!Array.isArray(pathComparison) || pathComparison.length === 0) {
    return null;
  }

  return (
    <section className={styles.reportSection}>
      <CompactSectionHeader
        title="Path Comparison"
        description="Baseline, Sustainable, and Adaptive compared with the same target reference."
      />
      {pathComparisonRead ? (
        <div className={styles.pathComparisonRead}>{pathComparisonRead}</div>
      ) : null}
      <div className={styles.pathComparisonGrid}>
        {pathComparison.map((path) => (
          <div key={path.id} className={styles.pathComparisonCard} data-path={path.id}>
            <div className={styles.pathComparisonHeader}>
              <div className={styles.pathComparisonTitle}>{path.label}</div>
              <AnalysisStateChip
                label={path.feasibility}
                statusLabel={path.feasibility}
                tone={path.tone === 'primary' ? 'positive' : 'neutral'}
                borderless
                className={styles.pathComparisonFeasibility}
              />
            </div>
            <div className={styles.pathComparisonDescription}>{path.description}</div>
            <div className={styles.pathMetricGrid}>
              <PathMetric label="Ending" value={`${formatNumber(path.endingWeight)} kg`} />
              <PathMetric label="Gap" value={formatGapMetric(path.gapToTarget)} />
              <PathMetric label="Avg. intake" value={`${formatWholeNumber(path.averageIntake)} kcal`} />
              <PathMetric label="Avg. balance" value={`${formatSigned(path.averageBalance)} kcal`} />
              <PathMetric label="Weekly" value={`${formatSigned(path.averageWeeklyChange)} kg/wk`} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function PathMetric({ label, value }) {
  return (
    <div className={styles.pathMetricItem}>
      <span className={styles.pathMetricLabel}>{label}</span>
      <span className={styles.pathMetricValue}>{value}</span>
    </div>
  );
}

function ProjectionReferenceSection({ scenario, inputScenario, referenceMetrics, macroPlan, metrics, adaptiveMacroTargets }) {
  const profileItems = [
    ['Birth Date', formatDateValue(inputScenario?.birthDate || inputScenario?.dateOfBirth)],
    ['Current Weight', `${formatNumber(inputScenario?.currentWeightKg)} kg`],
    ['Target Weight', `${formatNumber(inputScenario?.targetWeightKg)} kg`],
    ['Goal', formatGoalLabel(scenario?.goal)],
    ['Age', String(inputScenario?.age || '—')],
    ['Height', `${formatNumber(inputScenario?.heightCm)} cm`],
    ['BMR', `${Math.round(Number(referenceMetrics?.bmr || 0)) || '—'} kcal`],
    ['TDEE', `${Math.round(Number(referenceMetrics?.tdee || 0)) || '—'} kcal`],
    ['Activity', String(inputScenario?.activityLevel || '—')],
  ];
  const targetItems = [
    ['Adaptive intake', `${Math.round(Number(metrics?.averageAdaptiveIntake || inputScenario?.calories || 0)) || '—'} kcal avg`],
    ['Adaptive macros', formatMacroTargets(adaptiveMacroTargets)],
    ['Protein', `${formatNumber(macroPlan?.proteinG)} g`],
    ['Carbs', `${formatNumber(macroPlan?.carbsG)} g`],
    ['Fat', `${formatNumber(macroPlan?.fatG)} g`],
    ['Execution', `${Math.round(Number(inputScenario?.execution ?? inputScenario?.consistency ?? 0))}%`],
    ['Calorie Bias', formatPercent(inputScenario?.calorieBias)],
    ['Activity Bias', formatPercent(inputScenario?.activityBias)],
    ['Protein Bias', formatPercent(inputScenario?.proteinBias)],
    ['Recovery Quality', formatRecovery(inputScenario?.recoveryQuality)],
  ];

  return (
    <section className={styles.reportSection}>
      <CompactSectionHeader
        title="Projection Inputs"
        description="Quick reference for the profile, target, and execution settings behind this path."
      />
      <div className={styles.referenceGrid}>
        <ReferenceGroup title="Profile" items={profileItems} />
        <ReferenceGroup title="Targets" items={targetItems} />
      </div>
    </section>
  );
}

function ReferenceGroup({ title, items }) {
  return (
    <div className={styles.referenceGroup}>
      <div className={styles.referenceGroupTitle}>{title}</div>
      <div className={styles.referenceItems}>
        {items.map(([label, value]) => (
          <div key={label} className={styles.referenceItem}>
            <span className={styles.referenceLabel}>{label}</span>
            <span className={styles.referenceValue}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatGoalLabel(goal) {
  if (goal === 'gain') return 'Gain Weight';
  if (goal === 'cut') return 'Lose Weight';
  return 'Maintain Weight';
}


function getReportSheetGeometry() {
  const viewportHeight = getReportViewportHeight();
  const targetDefaultHeight = Math.round(Math.min(viewportHeight * 0.92, 980));
  const bottomOffset = Math.max(14, Math.round(viewportHeight * 0.015));
  const topLimit = Math.max(10, Math.round(viewportHeight * 0.018));
  const maxHeight = Math.max(360, viewportHeight - bottomOffset - topLimit);
  const minHeight = Math.min(
    Math.max(360, Math.round(viewportHeight * 0.58)),
    Math.max(320, maxHeight - 80)
  );
  const defaultHeight = clampReportSheetHeight(targetDefaultHeight, { min: minHeight, max: maxHeight });
  return { min: minHeight, max: maxHeight, defaultHeight, bottomOffset };
}

function clampReportSheetHeight(height, bounds) {
  return Math.min(bounds.max, Math.max(bounds.min, Math.round(height)));
}

function getReportViewportHeight() {
  if (typeof window === 'undefined') {
    return 720;
  }
  return Math.round(window.innerHeight || window.visualViewport?.height || 720);
}

function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return String(Math.round(number * 10) / 10);
}

function formatWholeNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return String(Math.round(number));
}

function formatPercent(value) {
  const number = Number(value || 0);
  return `${number > 0 ? '+' : ''}${Math.round(number)}%`;
}

function formatDateValue(value) {
  const formatted = formatDisplayDate(value);
  return formatted || '—';
}

function formatMacroTargets(macros = {}) {
  const protein = Number(macros?.proteinG);
  const carbs = Number(macros?.carbsG);
  const fat = Number(macros?.fatG);
  if (![protein, carbs, fat].every(Number.isFinite)) return '—';
  const suffix = macros?.constrained ? ' (constrained)' : '';
  return `${Math.round(protein)}g P / ${Math.round(carbs)}g C / ${Math.round(fat)}g F${suffix}`;
}

function formatRecovery(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return `${Math.round(number)}%`;
}

function formatGapMetric(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  if (number <= 0.05) return 'On target';
  return `${formatNumber(number)} kg`;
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
