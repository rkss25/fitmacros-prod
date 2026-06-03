import { buildEngineProjectionReportDocumentModel } from '../../../core/engine/indexPublic';
import { getAnalysisState } from '../../../components/ui/AnalysisStateChip.utils';
import { formatDisplayDate } from '../../../lib/utils/date';
import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';

export function exportProjectionReportToPdf({
  scenario,
  referenceMetrics,
  macroPlan,
  metrics,
  adaptiveRecommendation,
  plateau,
  targetDatePlan,
  sensitivities,
  insights,
  checkpoints,
  scenarios,
  chart,
}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const documentModel = buildEngineProjectionReportDocumentModel({
    scenario,
    referenceMetrics,
    macroPlan,
    metrics,
    adaptiveRecommendation,
    plateau,
    targetDatePlan,
    sensitivities,
    insights,
    checkpoints,
    scenarios,
  });
  const targetDateDisplay = formatDateRangeDisplay(
    documentModel.planningMeta?.value
  );
  const generatedAt = new Date().toLocaleString();
  const title = documentModel.title || 'fitmacros Projection Report';
  const timelineLabel =
    documentModel.planningMeta?.type === 'targetDate'
      ? `Target date ${targetDateDisplay || documentModel.planningMeta?.value}`
      : documentModel.planningMeta?.value;

  const html = `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
        <style>
          @page { size: A4; margin: 18mm; }
          html, body { margin: 0; padding: 0; background: #ffffff; }
          body {
            font-family: Inter, Arial, sans-serif;
            color: #111827;
            line-height: 1.45;
            font-size: 12px;
            padding: 34px 38px;
            box-sizing: border-box;
          }
          @media print {
            body { padding: 0; }
          }
          h1, h2, h3, p { margin: 0; }
          .page { display: grid; gap: 14px; max-width: 176mm; margin: 0 auto; }
          .header {
            display: grid;
            gap: 6px;
            padding: 0 0 10px;
          }
          .brand-row {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            color: #111827;
            font-size: 13px;
            line-height: 1;
            font-weight: 800;
          }
          .brand-mark { width: 22px; height: 22px; display: block; }
          .title { font-size: 20px; font-weight: 800; letter-spacing: -.01em; }
          .subtitle { color: #374151; max-width: 78ch; }
          .meta { color: #374151; display: flex; flex-wrap: wrap; gap: 8px; }
          .card, .chart-card {
            border-radius: 14px;
            padding: 12px;
            background: #f8fafc;
            break-inside: avoid;
          }
          .chart-card { display: grid; gap: 10px; }
          .chart-title { text-align: center; font-size: 16px; font-weight: 800; }
          .chart-svg { width: 100%; height: auto; display: block; background: #ffffff; border-radius: 12px; }
          .legend { display: flex; justify-content: center; gap: 6px; flex-wrap: wrap; }
          .legend-pill { border-radius: 999px; color: #111827; font-size: 10px; font-weight: 800; padding: 5px 8px; line-height: 1; }
          .legend-baseline { background: #ff1744; }
          .legend-sustainable { background: #ffca28; }
          .legend-adaptive { background: #00e676; }
          .legend-target { background: #ec4bd8; color: #111827; }
          .grid {
            display: grid;
            gap: 8px;
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .tile {
            border-radius: 11px;
            padding: 10px;
            background: #ffffff;
            box-sizing: border-box;
          }
          .label { font-size: 11px; color: #374151; font-weight: 650; }
          .value { margin-top: 3px; font-size: 18px; line-height: 1.1; font-weight: 800; }
          .section { display: grid; gap: 8px; break-inside: avoid; }
          .section-title { font-size: 15px; font-weight: 800; }
          .section-desc { color: #374151; }
          .list { display: grid; gap: 7px; }
          .item {
            border-radius: 10px;
            padding: 9px 10px;
            background: #ffffff;
            border: 1px solid #e5e7eb;
          }
          .item-title { font-weight: 800; margin-bottom: 2px; }
          .muted { color: #374151; }
          .reference-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
          table { width: 100%; border-collapse: collapse; background: #ffffff; }
          th, td { border: 1px solid #e5e7eb; padding: 7px 8px; text-align: left; vertical-align: top; }
          th { background: #f3f4f6; font-size: 11px; color: #4b5563; }
          .weekly-table { table-layout: fixed; font-size: 10px; line-height: 1.25; }
          .weekly-table th, .weekly-table td { padding: 6px 6px; white-space: nowrap; }
          .weekly-table th { font-size: 9.5px; }
          .weekly-table .col-week { width: 12%; }
          .weekly-table .col-weight { width: 11%; }
          .weekly-table .col-change { width: 10%; }
          .weekly-table .col-energy { width: 10%; }
          .weekly-table .col-macro { width: 7.5%; text-align: right; }
          .weekly-table .col-balance { width: 10%; }
          .weekly-table .col-gap { width: 10%; }
          .comparison-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
          .comparison-card { border-radius: 10px; padding: 9px 10px; background: #ffffff; border: 1px solid #e5e7eb; display: grid; gap: 6px; break-inside: avoid; }
          .comparison-head { display: flex; justify-content: space-between; gap: 8px; align-items: center; }
          .comparison-title { font-weight: 800; }
          .comparison-status { font-size: 10px; font-weight: 800; padding: 4px 7px; border-radius: 999px; border: 1px solid #d1d5db; background: #ffffff; color: #374151; white-space: nowrap; }
          .comparison-status[data-state='onTrack'] { color: #166534; border-color: #86efac; }
          .comparison-status[data-state='watch'], .comparison-status[data-state='over'] { color: #92400e; border-color: #fcd34d; }
          .comparison-status[data-state='info'], .comparison-status[data-state='neutral'] { color: #374151; border-color: #d1d5db; }
          .comparison-desc { color: #374151; font-size: 11px; }
          .comparison-metrics { display: grid; gap: 3px; }
          .comparison-row { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; }
          .comparison-row span:first-child { color: #374151; }
          .comparison-row span:last-child { font-weight: 800; text-align: right; }
          .path-table-block { display: grid; gap: 7px; break-inside: avoid; }
          .path-table-title { font-weight: 800; font-size: 13px; }
          .path-table-desc { color: #374151; font-size: 11px; }
          .path-read { border-color: #38bdf8; background: #ffffff; }
          .item-success { border-color: #86efac; }
          .item-warning { border-color: #fcd34d; }
          .item-info { border-color: #d1d5db; }
          @media print {
            .reference-grid, .comparison-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div class="brand-row">
              <svg class="brand-mark" viewBox="0 0 256 256" role="img" aria-label="fitmacros">
                <defs>
                  <linearGradient id="pdf-fitmacros-mark" x1="40" y1="0" x2="218" y2="0" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stop-color="#6BFF72"/>
                    <stop offset="0.5" stop-color="#00D1FF"/>
                    <stop offset="1" stop-color="#007AFF"/>
                  </linearGradient>
                </defs>
                <g fill="url(#pdf-fitmacros-mark)">
                  <rect x="40" y="56" width="176" height="30" rx="15"/>
                  <rect x="40" y="113" width="150" height="30" rx="15"/>
                  <rect x="40" y="170" width="72" height="30" rx="15"/>
                </g>
              </svg>
              <span>fitmacros</span>
            </div>
            <div class="title">Projection Report</div>
            <div class="subtitle">Expected weight path based on the selected target, adaptive weekly intake, macro setup, and execution assumptions.</div>
            <div class="meta">
              <span>${escapeHtml(documentModel.planLabel)}</span>
              <span>•</span>
              <span>${escapeHtml(timelineLabel)}</span>
              <span>•</span>
              <span>Generated ${escapeHtml(generatedAt)}</span>
            </div>
          </div>

          ${renderProjectionChart({ chart, summaryTiles: documentModel.summaryTiles, goal: scenario?.goal })}

          ${renderReferenceSection({ scenario, referenceMetrics, macroPlan, documentModel })}

          ${renderPathComparisonSection(documentModel)}

          ${renderSection({
            title: 'Methodology',
            description: 'How this path is estimated from your targets and execution settings.',
            items: documentModel.methodology.map((item) => ({ title: item.title, body: item.body })),
          })}

          ${renderSection({
            title: 'Coach View',
            description: 'The main takeaways from this setup.',
            items: documentModel.coachInsights.map((item) => ({ title: item.title, body: item.body, tone: item.tone })),
          })}

          ${renderSection({
            title: 'Sensitivity',
            description: 'Which levers would move the projection most.',
            items: documentModel.sensitivities.map((item) => ({
              title: `${item.label} — ${item.impact}`,
              body: item.detail,
            })),
          })}

          <div class="section">
            <div>
              <div class="section-title">Feasibility</div>
              <div class="section-desc">Deadline, plateau, and recovery context.</div>
            </div>
            <div class="list">
              <div class="item">
                <div class="item-title">Plateau Watch — ${escapeHtml(documentModel.feasibility.plateau.label)}</div>
                ${(documentModel.feasibility.plateau.reasons.length
                  ? documentModel.feasibility.plateau.reasons
                  : ['No major plateau signal stands out yet.']
                ).map((reason) => `<p>${escapeHtml(reason)}</p>`).join('')}
              </div>
              ${documentModel.feasibility.targetDatePlan
                ? `<div class="item"><div class="item-title">Target Date — ${escapeHtml(documentModel.feasibility.targetDatePlan.realismLabel)}</div><p>${escapeHtml(documentModel.feasibility.targetDatePlan.detail)}</p></div>`
                : ''}
            </div>
          </div>

          <div class="section">
            <div>
              <div class="section-title">Weekly Path</div>
              <div class="section-desc">Adaptive, Sustainable, and Baseline paths are separated so each model layer can be checked independently.</div>
            </div>
            ${renderWeeklyPathTables(documentModel.weeklyPathTables)}
          </div>
        </div>
      </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');

  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    window.setTimeout(() => {
      try {
        printWindow.focus();
        printWindow.print();
      } catch {
        // Browser print support can vary, especially on mobile Safari.
      }
    }, 250);
    return;
  }

  const iframe = document.createElement('iframe');
  iframe.setAttribute('title', title);
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  iframe.onload = () => {
    const printFrame = iframe.contentWindow;
    if (!printFrame) {
      cleanup();
      return;
    }

    window.setTimeout(() => {
      try {
        printFrame.focus();
        printFrame.print();
      } finally {
        cleanup();
      }
    }, 250);
  };

  document.body.appendChild(iframe);

  const iframeDocument =
    iframe.contentDocument || iframe.contentWindow?.document || null;

  if (!iframeDocument) {
    cleanup();
    return;
  }

  iframeDocument.open();
  iframeDocument.write(html);
  iframeDocument.close();
}


function renderProjectionChart({ chart, summaryTiles = [], goal } = {}) {
  if (!chart?.points?.length) {
    return `
      <div class="card">
        <div class="grid">
          ${summaryTiles.map((tile) => renderMetricTile(tile.label, tile.value)).join('')}
        </div>
      </div>
    `;
  }

  const svg = renderProjectionChartSvg(chart);
  const targetLabel = goal === 'maintain' ? 'Maintenance target' : 'Target line';

  return `
    <div class="chart-card">
      <div class="chart-title">Projection</div>
      ${svg}
      <div class="legend">
        <span class="legend-pill legend-baseline">Baseline</span>
        <span class="legend-pill legend-sustainable">Sustainable</span>
        <span class="legend-pill legend-adaptive">Adaptive</span>
        <span class="legend-pill legend-target">${escapeHtml(targetLabel)}</span>
      </div>
      <div class="grid">
        ${summaryTiles.map((tile) => renderMetricTile(tile.label, tile.value)).join('')}
      </div>
    </div>
  `;
}

function renderProjectionChartSvg(chart) {
  const points = Array.isArray(chart?.points) ? chart.points : [];
  const width = 720;
  const height = 280;
  const margin = { top: 16, right: 18, bottom: 34, left: 48 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const maxWeek = Math.max(...points.map((point) => Number(point?.week || 0)), 1);
  const yMin = Number.isFinite(Number(chart?.yMin)) ? Number(chart.yMin) : Math.min(...points.map((point) => Number(point?.sustainableWeight || point?.adaptiveWeight || point?.realisticWeight || 0)));
  const yMax = Number.isFinite(Number(chart?.yMax)) ? Number(chart.yMax) : Math.max(...points.map((point) => Number(point?.baselineWeight || point?.adaptiveWeight || point?.realisticWeight || 0)));
  const safeYMin = Number.isFinite(yMin) ? yMin : 0;
  const safeYMax = Number.isFinite(yMax) && yMax > safeYMin ? yMax : safeYMin + 1;
  const x = (week) => margin.left + (Number(week || 0) / maxWeek) * plotWidth;
  const y = (value) => margin.top + ((safeYMax - Number(value || 0)) / (safeYMax - safeYMin)) * plotHeight;
  const yTicks = buildPdfYAxisTicks(safeYMin, safeYMax, 5);
  const xTicks = buildPdfXAxisTicks(maxWeek, 7);
  const firstTarget = Number(points[0]?.targetWeight || 0);

  const line = (key) => points
    .map((point) => `${roundSvg(x(point.week))},${roundSvg(y(point[key]))}`)
    .join(' ');

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Projection chart">
      <rect x="0" y="0" width="${width}" height="${height}" rx="12" fill="#ffffff" />
      ${yTicks.map((tick) => `
        <line x1="${margin.left}" y1="${roundSvg(y(tick))}" x2="${width - margin.right}" y2="${roundSvg(y(tick))}" stroke="#e5e7eb" stroke-width="1" />
        <text x="${margin.left - 10}" y="${roundSvg(y(tick) + 4)}" text-anchor="end" font-size="11" fill="#4b5563">${escapeHtml(formatPdfNumber(tick))}</text>
      `).join('')}
      ${xTicks.map((tick) => `
        <text x="${roundSvg(x(tick))}" y="${height - 10}" text-anchor="middle" font-size="11" fill="#4b5563">${tick}</text>
      `).join('')}
      ${Number.isFinite(firstTarget) && firstTarget > 0 ? `<line x1="${margin.left}" y1="${roundSvg(y(firstTarget))}" x2="${width - margin.right}" y2="${roundSvg(y(firstTarget))}" stroke="#ec4bd8" stroke-width="1.3" stroke-dasharray="7 7" />` : ''}
      <polyline points="${line('baselineWeight')}" fill="none" stroke="#ff1744" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      <polyline points="${line('sustainableWeight')}" fill="none" stroke="#ffca28" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      <polyline points="${line('adaptiveWeight')}" fill="none" stroke="#00e676" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `;
}

function buildPdfYAxisTicks(min, max, count) {
  const step = (max - min) / Math.max(count - 1, 1);
  return Array.from({ length: count }, (_, index) => roundNumber(min + step * index, 1));
}

function buildPdfXAxisTicks(maxWeek, targetCount) {
  const safeMax = Math.max(1, Number(maxWeek || 1));
  const safeTarget = Math.max(2, Math.min(Number(targetCount || 7), safeMax + 1));
  const ticks = [];
  for (let index = 0; index < safeTarget; index += 1) {
    ticks.push(Math.round((safeMax * index) / (safeTarget - 1)));
  }
  return Array.from(new Set([0, ...ticks, safeMax])).sort((a, b) => a - b);
}

function roundSvg(value) {
  return roundNumber(value, 2);
}

function roundNumber(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}

function formatPdfNumber(value) {
  const rounded = roundNumber(value, 1);
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}




function renderWeeklyPathTables(tables = []) {
  if (!Array.isArray(tables) || tables.length === 0) return '';

  return tables.map((table) => `
    <div class="path-table-block">
      <div>
        <div class="path-table-title">${escapeHtml(table.label)}</div>
        <div class="path-table-desc">${escapeHtml(table.description)}</div>
      </div>
      <table class="weekly-table">
        <thead>
          <tr>
            <th class="col-week">Week</th>
            <th class="col-weight">Weight</th>
            <th class="col-change">Δ/wk</th>
            <th class="col-energy">TDEE</th>
            <th class="col-energy">Intake</th>
            <th class="col-macro">P</th>
            <th class="col-macro">C</th>
            <th class="col-macro">F</th>
            <th class="col-balance">Balance</th>
            <th class="col-gap">Gap</th>
          </tr>
        </thead>
        <tbody>
          ${table.rows.map((point) => `
            <tr>
              <td class="col-week">${escapeHtml(compactPdfWeekLabel(point.label))}</td>
              <td class="col-weight">${point.weight} kg</td>
              <td class="col-change">${point.week === 0 ? '—' : `${escapeHtml(point.weeklyChangeText)} kg`}</td>
              <td class="col-energy">${point.tdee} kcal</td>
              <td class="col-energy">${point.intake} kcal</td>
              <td class="col-macro">${formatPdfMacroGram(point.macros?.proteinG)}g</td>
              <td class="col-macro">${formatPdfMacroGram(point.macros?.carbsG)}g</td>
              <td class="col-macro">${formatPdfMacroGram(point.macros?.fatG)}g</td>
              <td class="col-balance">${formatSignedPdfValue(point.dailyBalance)} kcal</td>
              <td class="col-gap">${point.distanceFromGoal} kg</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `).join('');
}


function compactPdfWeekLabel(label) {
  const text = String(label || '');
  return text.replace(/^Week\s+/, 'W');
}

function formatPdfMacroGram(value) {
  const number = Number(value);
  return Number.isFinite(number) ? String(Math.round(number)) : '—';
}

function renderPathComparisonSection(documentModel = {}) {
  const paths = Array.isArray(documentModel?.pathComparison) ? documentModel.pathComparison : [];
  if (!paths.length) return '';

  return `
    <div class="section">
      <div>
        <div class="section-title">Path Comparison</div>
        <div class="section-desc">Baseline, Sustainable, and Adaptive compared with the same target reference.</div>
      </div>
      ${documentModel.pathComparisonRead ? `<div class="item path-read"><p>${escapeHtml(documentModel.pathComparisonRead)}</p></div>` : ''}
      <div class="comparison-grid">
        ${paths.map((path) => `
          <div class="comparison-card">
            <div class="comparison-head">
              <div class="comparison-title">${escapeHtml(path.label)}</div>
              <div class="comparison-status" data-state="${escapeHtml(getPdfAnalysisState(path.feasibility, path.tone))}">${escapeHtml(path.feasibility)}</div>
            </div>
            <div class="comparison-desc">${escapeHtml(path.description)}</div>
            <div class="comparison-metrics">
              ${renderComparisonRow('Ending', `${formatPdfValue(path.endingWeight)} kg`)}
              ${renderComparisonRow('Gap', formatPdfGap(path.gapToTarget))}
              ${renderComparisonRow('Avg. intake', `${formatPdfWholeValue(path.averageIntake)} kcal`)}
              ${renderComparisonRow('Avg. balance', `${formatSignedPdfValue(path.averageBalance)} kcal`)}
              ${renderComparisonRow('Weekly', `${formatSignedDecimalValue(path.averageWeeklyChange)} kg/wk`)}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function renderComparisonRow(label, value) {
  return `<div class="comparison-row"><span>${escapeHtml(label)}</span><span>${escapeHtml(value)}</span></div>`;
}

function renderReferenceSection({ scenario, referenceMetrics, macroPlan, documentModel }) {
  const profileItems = [
    ['Birth Date', formatPdfDate(scenario?.birthDate || scenario?.dateOfBirth)],
    ['Current Weight', `${formatPdfValue(scenario?.currentWeightKg)} kg`],
    ['Target Weight', `${formatPdfValue(scenario?.targetWeightKg)} kg`],
    ['Goal', documentModel?.planLabel || 'Plan'],
    ['Age', String(scenario?.age || '—')],
    ['Height', `${formatPdfValue(scenario?.heightCm)} cm`],
    ['BMR', `${Math.round(Number(referenceMetrics?.bmr || 0)) || '—'} kcal`],
    ['TDEE', `${Math.round(Number(referenceMetrics?.tdee || 0)) || '—'} kcal`],
    ['Activity', String(scenario?.activityLevel || '—')],
  ];
  const targetItems = [
    ['Adaptive intake', `${Math.round(Number(documentModel?.metrics?.averageAdaptiveIntake || scenario?.calories || 0)) || '—'} kcal avg`],
    ['Adaptive macros', formatPdfMacroTargets(documentModel?.adaptiveMacroTargets || documentModel?.metrics?.adaptiveMacroTargets)],
    ['Protein', `${formatPdfValue(macroPlan?.proteinG)} g`],
    ['Carbs', `${formatPdfValue(macroPlan?.carbsG)} g`],
    ['Fat', `${formatPdfValue(macroPlan?.fatG)} g`],
    ['Execution', `${Math.round(Number(scenario?.execution ?? scenario?.consistency ?? 0))}%`],
    ['Calorie Bias', formatSignedPdfPercent(scenario?.calorieBias)],
    ['Activity Bias', formatSignedPdfPercent(scenario?.activityBias)],
    ['Protein Bias', formatSignedPdfPercent(scenario?.proteinBias)],
    ['Recovery Quality', formatPdfRecovery(scenario?.recoveryQuality)],
  ];

  return `
    <div class="section">
      <div>
        <div class="section-title">Projection Inputs</div>
        <div class="section-desc">Quick reference for the values used to calculate this projection.</div>
      </div>
      <div class="reference-grid">
        ${renderReferenceGroup('Profile', profileItems)}
        ${renderReferenceGroup('Targets', targetItems)}
      </div>
    </div>
  `;
}

function renderReferenceGroup(title, items) {
  return `
    <div class="item">
      <div class="item-title">${escapeHtml(title)}</div>
      ${items.map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join('')}
    </div>
  `;
}

function formatPdfValue(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return String(Math.round(number * 10) / 10);
}

function formatPdfWholeValue(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return String(Math.round(number));
}

function formatSignedDecimalValue(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  const rounded = Math.round(number * 100) / 100;
  return rounded > 0 ? `+${rounded}` : String(rounded);
}

function formatSignedPdfPercent(value) {
  const number = Number(value || 0);
  return `${number > 0 ? '+' : ''}${Math.round(number)}%`;
}

function formatPdfDate(value) {
  return formatDisplayDate(value) || '—';
}

function formatPdfMacroTargets(macros = {}) {
  const protein = Number(macros?.proteinG);
  const carbs = Number(macros?.carbsG);
  const fat = Number(macros?.fatG);
  if (![protein, carbs, fat].every(Number.isFinite)) return '—';
  const suffix = macros?.constrained ? ' (constrained)' : '';
  return `${Math.round(protein)}g P / ${Math.round(carbs)}g C / ${Math.round(fat)}g F${suffix}`;
}

function getPdfAnalysisState(statusLabel, tone) {
  return getAnalysisState({
    statusLabel,
    tone: tone === 'primary' ? 'positive' : tone,
  });
}

function formatPdfRecovery(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  return `${Math.round(number)}%`;
}

function formatPdfGap(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  if (number <= 0.05) return 'On target';
  return `${formatPdfValue(number)} kg`;
}

function renderSection({ title, description, items }) {
  return `
    <div class="section">
      <div>
        <div class="section-title">${escapeHtml(title)}</div>
        <div class="section-desc">${escapeHtml(description)}</div>
      </div>
      <div class="list">
        ${items
          .map(
            (item) => `<div class="item ${escapeHtml(getPdfToneClass(item.tone))}"><div class="item-title">${escapeHtml(item.title)}</div><p>${escapeHtml(item.body)}</p></div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

function getPdfToneClass(tone) {
  if (tone === 'success' || tone === 'positive') return 'item-success';
  if (tone === 'warning' || tone === 'danger') return 'item-warning';
  if (tone === 'info') return 'item-info';
  return '';
}

function renderMetricTile(label, value) {
  return `
    <div class="tile">
      <div class="label">${escapeHtml(label)}</div>
      <div class="value">${escapeHtml(value)}</div>
    </div>
  `;
}

function formatSignedPdfValue(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '—';
  if (Math.abs(number) < 1) return '0';
  return number > 0 ? `+${Math.round(number)}` : String(Math.round(number));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
