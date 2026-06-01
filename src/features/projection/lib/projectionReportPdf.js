import { buildEngineProjectionReportDocumentModel } from '../../../core/engine/indexPublic';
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
  });
  const targetDateDisplay = formatDateRangeDisplay(
    documentModel.planningMeta?.value
  );
  const generatedAt = new Date().toLocaleString();
  const title = documentModel.title || 'fitmacros Projection Report';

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
              <span>${escapeHtml(documentModel.planLabel)}</span>
              <span>•</span>
              <span>${escapeHtml(
                documentModel.planningMeta?.type === 'targetDate'
                  ? `Target date ${targetDateDisplay || documentModel.planningMeta?.value}`
                  : documentModel.planningMeta?.value
              )}</span>
            </div>
          </div>

          <div class="grid">
            ${documentModel.summaryTiles.map((tile) => renderMetricTile(tile.label, tile.value)).join('')}
          </div>

          <div class="section">
            <div class="section-title">Methodology</div>
            <div class="section-desc">How the simulator turns your setup into the projection path.</div>
            <div class="list">
              ${documentModel.methodology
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
            <div class="section-title">Reference setup</div>
            <div class="section-desc">Current body context and intake assumptions used by the simulator.</div>
            <div class="grid">
              ${documentModel.referenceTiles.map((tile) => renderMetricTile(tile.label, tile.value)).join('')}
            </div>
          </div>

          <div class="section">
            <div class="section-title">Coach view</div>
            <div class="list">
              ${documentModel.coachInsights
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
              ${documentModel.sensitivities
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
                documentModel.feasibility.plateau.label
              )}</p>
              <div class="list" style="margin-top:8px;">
                ${(documentModel.feasibility.plateau.reasons.length
                  ? documentModel.feasibility.plateau.reasons
                  : ['No major plateau signal stands out yet.']
                )
                  .map(
                    (reason) => `<div class="item">${escapeHtml(reason)}</div>`
                  )
                  .join('')}
              </div>
            </div>
            ${
              documentModel.feasibility.targetDatePlan
                ? `<div class="panel"><p><strong>Target date:</strong> ${escapeHtml(
                    documentModel.feasibility.targetDatePlan.realismLabel
                  )}</p><p style="margin-top:6px;">${escapeHtml(
                    documentModel.feasibility.targetDatePlan.detail
                  )}</p></div>`
                : ''
            }
            <div class="panel">
              <p><strong>Adaptive recommendation:</strong> ${
                documentModel.feasibility.adaptiveRecommendation.recommendedCalories
              } kcal/day</p>
              <p style="margin-top:6px;">${escapeHtml(
                documentModel.feasibility.adaptiveRecommendation.macroAdjustmentSummary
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
                ${documentModel.checkpoints
                  .map(
                    (point) => `
                      <tr>
                        <td>${escapeHtml(point.label)}</td>
                        <td>${point.weight} kg</td>
                        <td>${point.weeklyChange} kg</td>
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



function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// FILE: /src/features/projection/lib/projectionReportPdf.js
