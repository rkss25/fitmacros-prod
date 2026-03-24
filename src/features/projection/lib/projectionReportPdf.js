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
}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const targetDateDisplay = formatDateRangeDisplay(scenario.targetDate);
  const generatedAt = new Date().toLocaleString();
  const title = 'FitMacros Projection Report';

  const html = `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
        <style>
          @page { size: A4; margin: 14mm; }
          html, body {
            margin: 0;
            padding: 0;
            background: #ffffff;
          }
          body {
            font-family: Inter, Arial, sans-serif;
            color: #111827;
            line-height: 1.45;
            font-size: 12px;
          }
          h1, h2, h3, p { margin: 0; }
          .page { display: grid; gap: 14px; }
          .header {
            display: grid;
            gap: 6px;
            padding-bottom: 10px;
            border-bottom: 1px solid #d1d5db;
          }
          .eyebrow {
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: .08em;
            color: #6b7280;
            font-weight: 700;
          }
          .title {
            font-size: 20px;
            font-weight: 800;
          }
          .meta {
            color: #4b5563;
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }
          .grid {
            display: grid;
            gap: 8px;
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .tile, .panel {
            border: 1px solid #d1d5db;
            border-radius: 10px;
            padding: 10px;
            background: #ffffff;
            box-sizing: border-box;
          }
          .label {
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: .05em;
            color: #6b7280;
            font-weight: 700;
          }
          .value {
            margin-top: 4px;
            font-size: 14px;
            font-weight: 700;
          }
          .section {
            display: grid;
            gap: 8px;
            break-inside: avoid;
          }
          .section-title {
            font-size: 14px;
            font-weight: 800;
          }
          .section-desc {
            color: #4b5563;
          }
          .list {
            display: grid;
            gap: 6px;
          }
          .item {
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 8px 10px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          th, td {
            border: 1px solid #d1d5db;
            padding: 7px 8px;
            text-align: left;
            vertical-align: top;
          }
          th {
            background: #f3f4f6;
            font-size: 11px;
          }
          .muted { color: #6b7280; }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div class="eyebrow">FitMacros simulator</div>
            <div class="title">Projection report</div>
            <div class="meta">
              <span>Generated ${escapeHtml(generatedAt)}</span>
              <span>•</span>
              <span>${escapeHtml(capitalize(scenario.goal))} plan</span>
              <span>•</span>
              <span>${escapeHtml(
                scenario.planningMode === 'targetDate'
                  ? `Target date ${targetDateDisplay || scenario.targetDate}`
                  : `${referenceMetrics.horizonWeeks} week horizon`
              )}</span>
            </div>
          </div>

          <div class="grid">
            ${renderMetricTile(
              'Weekly change',
              `${formatSigned(metrics.expectedWeeklyChange)} kg/wk`
            )}
            ${renderMetricTile(
              'Projected weight',
              `${metrics.projectedWeightAtHorizon} kg`
            )}
            ${renderMetricTile('Goal gap', `${metrics.distanceFromGoal} kg`)}
            ${renderMetricTile(
              'Adaptive calories',
              `${metrics.adaptiveCalories} kcal`
            )}
            ${renderMetricTile('Plateau watch', plateau.label)}
            ${renderMetricTile(
              'Protein quality',
              `${capitalize(macroPlan.proteinAdequacyLabel)} · ${
                macroPlan.proteinPerKg
              } g/kg`
            )}
          </div>

          <div class="section">
            <div class="section-title">Reference setup</div>
            <div class="section-desc">Current body context and intake assumptions used by the simulator.</div>
            <div class="grid">
              ${renderMetricTile(
                'Current → target',
                `${referenceMetrics.currentWeightKg} kg → ${referenceMetrics.targetWeightKg} kg`
              )}
              ${renderMetricTile(
                'BMR / TDEE',
                `${referenceMetrics.bmr} / ${referenceMetrics.tdee} kcal`
              )}
              ${renderMetricTile('Calories', `${scenario.calories} kcal`)}
              ${renderMetricTile(
                'Protein / carbs / fat',
                `${macroPlan.proteinG} g / ${macroPlan.carbsG} g / ${macroPlan.fatG} g`
              )}
              ${renderMetricTile(
                'Consistency',
                `${Math.round(scenario.consistency)}%`
              )}
              ${renderMetricTile(
                'Protein adherence',
                `${Math.round(scenario.proteinAdherence)}%`
              )}
            </div>
          </div>

          <div class="section">
            <div class="section-title">Coach view</div>
            <div class="list">
              ${insights
                .map(
                  (item) =>
                    `<div class="item"><strong>${escapeHtml(
                      item.title
                    )}:</strong> ${escapeHtml(item.body)}</div>`
                )
                .join('')}
            </div>
          </div>

          <div class="section">
            <div class="section-title">Sensitivity</div>
            <div class="list">
              ${sensitivities
                .map(
                  (item) =>
                    `<div class="item"><strong>${escapeHtml(
                      item.label
                    )}</strong><br/>${escapeHtml(
                      item.impact
                    )}<br/><span class="muted">${escapeHtml(
                      item.detail
                    )}</span></div>`
                )
                .join('')}
            </div>
          </div>

          <div class="section">
            <div class="section-title">Feasibility</div>
            <div class="panel">
              <p><strong>Plateau watch:</strong> ${escapeHtml(
                plateau.label
              )}</p>
              <div class="list" style="margin-top:8px;">
                ${(plateau.reasons.length
                  ? plateau.reasons
                  : ['No major plateau signal stands out yet.']
                )
                  .map(
                    (reason) => `<div class="item">${escapeHtml(reason)}</div>`
                  )
                  .join('')}
              </div>
            </div>
            ${
              targetDatePlan
                ? `<div class="panel"><p><strong>Target date:</strong> ${escapeHtml(
                    targetDatePlan.realismLabel
                  )}</p><p style="margin-top:6px;">${escapeHtml(
                    targetDatePlan.detail
                  )}</p></div>`
                : ''
            }
            <div class="panel">
              <p><strong>Adaptive recommendation:</strong> ${
                adaptiveRecommendation.recommendedCalories
              } kcal/day</p>
              <p style="margin-top:6px;">${escapeHtml(
                adaptiveRecommendation.macroAdjustmentSummary
              )}</p>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Weekly path</div>
            <table>
              <thead>
                <tr>
                  <th>Week</th>
                  <th>Weight</th>
                  <th>Weekly change</th>
                  <th>TDEE</th>
                  <th>Effective intake</th>
                  <th>Goal gap</th>
                </tr>
              </thead>
              <tbody>
                ${checkpoints
                  .map(
                    (point) => `
                      <tr>
                        <td>${escapeHtml(point.label)}</td>
                        <td>${point.weight} kg</td>
                        <td>${formatSigned(point.weeklyChange)} kg</td>
                        <td>${point.tdee} kcal</td>
                        <td>${point.effectiveIntake} kcal</td>
                        <td>${point.distanceFromGoal} kg</td>
                      </tr>
                    `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </body>
    </html>
  `;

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

  document.body.appendChild(iframe);

  const iframeDocument =
    iframe.contentDocument || iframe.contentWindow?.document || null;

  if (!iframeDocument) {
    document.body.removeChild(iframe);
    return;
  }

  iframeDocument.open();
  iframeDocument.write(html);
  iframeDocument.close();

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  const handleLoad = () => {
    const printWindow = iframe.contentWindow;
    if (!printWindow) {
      cleanup();
      return;
    }

    printWindow.focus();

    window.setTimeout(() => {
      try {
        printWindow.print();
      } finally {
        cleanup();
      }
    }, 250);
  };

  iframe.onload = handleLoad;
}

function renderMetricTile(label, value) {
  return `
    <div class="tile">
      <div class="label">${escapeHtml(label)}</div>
      <div class="value">${escapeHtml(value)}</div>
    </div>
  `;
}

function formatSigned(value) {
  const number = roundDisplay(value, 2);
  return `${number > 0 ? '+' : ''}${number}`;
}

function roundDisplay(value, decimals = 0) {
  const factor = 10 ** decimals;
  return Math.round(Number(value || 0) * factor) / factor;
}

function capitalize(value) {
  const text = String(value || '');
  if (!text) {
    return '';
  }

  return `${text.slice(0, 1).toUpperCase()}${text.slice(1)}`;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// FILE: /src/features/projection/lib/projectionReportPdf.js
