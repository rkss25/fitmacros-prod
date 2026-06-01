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
          @page { size: A4; margin: 13mm; }
          html, body { margin: 0; padding: 0; background: #ffffff; }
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
            padding: 0 0 10px;
          }
          .eyebrow {
            font-size: 10px;
            letter-spacing: .08em;
            text-transform: uppercase;
            color: #6b7280;
            font-weight: 700;
          }
          .title { font-size: 20px; font-weight: 800; letter-spacing: -.01em; }
          .subtitle { color: #4b5563; }
          .meta { color: #6b7280; display: flex; flex-wrap: wrap; gap: 8px; }
          .card {
            border-radius: 14px;
            padding: 12px;
            background: #f8fafc;
            break-inside: avoid;
          }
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
          .label { font-size: 11px; color: #64748b; font-weight: 650; }
          .value { margin-top: 3px; font-size: 18px; line-height: 1.1; font-weight: 800; }
          .section { display: grid; gap: 8px; break-inside: avoid; }
          .section-title { font-size: 15px; font-weight: 800; }
          .section-desc { color: #4b5563; }
          .list { display: grid; gap: 7px; }
          .item {
            border-radius: 10px;
            padding: 9px 10px;
            background: #ffffff;
            border: 1px solid #e5e7eb;
          }
          .item-title { font-weight: 800; margin-bottom: 2px; }
          .muted { color: #6b7280; }
          table { width: 100%; border-collapse: collapse; background: #ffffff; }
          th, td { border: 1px solid #e5e7eb; padding: 7px 8px; text-align: left; vertical-align: top; }
          th { background: #f3f4f6; font-size: 11px; color: #4b5563; }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div class="eyebrow">fitmacros simulator</div>
            <div class="title">Projection report</div>
            <div class="subtitle">A saved view of the current projection, assumptions, and coaching notes.</div>
            <div class="meta">
              <span>${escapeHtml(documentModel.planLabel)}</span>
              <span>•</span>
              <span>${escapeHtml(timelineLabel)}</span>
              <span>•</span>
              <span>Generated ${escapeHtml(generatedAt)}</span>
            </div>
          </div>

          <div class="card">
            <div class="grid">
              ${documentModel.summaryTiles.map((tile) => renderMetricTile(tile.label, tile.value)).join('')}
            </div>
          </div>

          ${renderSection({
            title: 'Methodology',
            description: 'How this path is estimated from your targets and execution settings.',
            items: documentModel.methodology.map((item) => ({ title: item.title, body: item.body })),
          })}

          ${renderSection({
            title: 'Coach view',
            description: 'The main takeaways from this setup.',
            items: documentModel.coachInsights.map((item) => ({ title: item.title, body: item.body })),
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
                <div class="item-title">Plateau watch — ${escapeHtml(documentModel.feasibility.plateau.label)}</div>
                ${(documentModel.feasibility.plateau.reasons.length
                  ? documentModel.feasibility.plateau.reasons
                  : ['No major plateau signal stands out yet.']
                ).map((reason) => `<p>${escapeHtml(reason)}</p>`).join('')}
              </div>
              ${documentModel.feasibility.targetDatePlan
                ? `<div class="item"><div class="item-title">Target date — ${escapeHtml(documentModel.feasibility.targetDatePlan.realismLabel)}</div><p>${escapeHtml(documentModel.feasibility.targetDatePlan.detail)}</p></div>`
                : ''}
            </div>
          </div>

          <div class="section">
            <div>
              <div class="section-title">Weekly path</div>
              <div class="section-desc">The printable report shows the weekly path as a table.</div>
            </div>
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
            (item) => `<div class="item"><div class="item-title">${escapeHtml(item.title)}</div><p>${escapeHtml(item.body)}</p></div>`
          )
          .join('')}
      </div>
    </div>
  `;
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
