import { formatDateRangeDisplay } from '../../../lib/utils/dateRange';

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function capitalize(value) {
  const text = String(value || '');
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : '';
}

function renderStatusBadge(tone) {
  const map = {
    'on-track': { label: 'On track', color: '#0f766e', background: '#ecfeff' },
    mixed: { label: 'Mixed', color: '#92400e', background: '#fffbeb' },
    'off-track': { label: 'Off track', color: '#b91c1c', background: '#fef2f2' },
  };

  const badge = map[tone] || map.mixed;
  return `<span class="badge" style="color:${badge.color};background:${badge.background};">${escapeHtml(
    badge.label
  )}</span>`;
}

function renderMiniChart(chart) {
  if (!chart) {
    return '';
  }

  if (chart.family === 'bullet') {
    return `
      <div class="mini-chart-grid">
        ${(chart.payload?.items || [])
          .map(
            (item) => {
              const maxValue = Math.max(Number(item.acceptableHigh || 0), Number(item.target || 0), Number(item.actual || 0), 1);
              const actualWidth = Math.min(Math.round((Number(item.actual || 0) / maxValue) * 100), 100);
              const rangeLeft = Math.round((Number(item.acceptableLow || 0) / maxValue) * 100);
              const rangeWidth = Math.max(Math.round(((Number(item.acceptableHigh || 0) - Number(item.acceptableLow || 0)) / maxValue) * 100), 3);
              const targetLeft = Math.round((Number(item.target || 0) / maxValue) * 100);
              return `
                <div class="mini-bar-card">
                  <div class="mini-bar-label">${escapeHtml(item.label)}</div>
                  <div class="mini-bar-track" style="height:14px; position:relative;">
                    <span class="mini-band" style="left:${rangeLeft}%; width:${rangeWidth}%;"></span>
                    <span class="mini-bar-fill" style="width:${actualWidth}%; background:${escapeHtml(item.color)};"></span>
                    <span class="mini-target" style="left:${targetLeft}%;"></span>
                  </div>
                  <div class="mini-bar-meta">${Math.round(item.actual)} / ${Math.round(item.target)} ${escapeHtml(item.unit)}</div>
                </div>`;
            }
          )
          .join('')}
      </div>
    `;
  }

  if (chart.family === 'diverging') {
    return `
      <table>
        <thead><tr><th>Metric</th><th>Weekend vs weekday</th></tr></thead>
        <tbody>
          ${(chart.payload?.items || [])
            .map(
              (item) => `<tr><td>${escapeHtml(item.label)}</td><td>${escapeHtml(`${Number(item.delta || 0) > 0 ? '+' : ''}${Math.round(Number(item.delta || 0))} ${item.unit || ''}`)}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;
  }

  if (chart.family === 'heat-strip') {
    const colors = { low: '#7c3aed', 'on-target': '#0f766e', high: '#f59e0b', 'no-data': '#cbd5e1' };
    const rows = chart.payload?.rows || [];
    return `
      <div style="display:grid; gap:6px;">
        ${rows.map((row) => `
          <div style="display:grid; grid-template-columns:40px 1fr; gap:8px; align-items:center;">
            <span style="font-size:11px; color:#6b7280; font-weight:700;">${escapeHtml(row.label)}</span>
            <div style="display:flex; gap:4px; flex-wrap:nowrap;">
              ${(row.cells || [])
                .map((cell) => `<span title="${escapeHtml(cell.label)}" style="width:12px;height:12px;border-radius:4px;display:inline-block;background:${colors[cell.state] || colors['no-data']};"></span>`)
                .join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (chart.family === 'line') {
    return `
      <table>
        <thead><tr><th>Date</th>${(chart.payload?.lines || []).filter((line) => !line.dashed).map((line) => `<th>${escapeHtml(line.label)}</th>`).join('')}</tr></thead>
        <tbody>
          ${((chart.payload?.lines?.[0]?.points || []).slice(-6))
            .map((point, index) => `<tr><td>${escapeHtml(point.label)}</td>${(chart.payload?.lines || []).filter((line) => !line.dashed).map((line) => `<td>${escapeHtml(String(Math.round(Number(line.points?.slice(-6)[index]?.value || 0))))}</td>`).join('')}</tr>`)
            .join('')}
        </tbody>
      </table>
    `;
  }

  return `
    <table>
      <thead><tr><th>Date</th><th>Cumulative drift</th></tr></thead>
      <tbody>
        ${((chart.payload?.points || []).slice(-6))
          .map((item) => `<tr><td>${escapeHtml(item.label)}</td><td>${escapeHtml(`${Math.round(Number(item.value || 0))} ${chart.yAxisLabel || ''}`)}</td></tr>`)
          .join('')}
      </tbody>
    </table>
  `;
}

export function exportInsightsReportToPdf(reportPayload) {
  if (!reportPayload || typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  const generatedAt = new Date().toLocaleString();
  const title = 'FitMacros Smart Insights Report';
  const rangeLabel = formatDateRangeDisplay(
    reportPayload.dateRange?.start,
    reportPayload.dateRange?.end
  );

  const html = `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
        <style>
          @page { size: A4; margin: 12mm; }
          html, body { margin: 0; padding: 0; background: #ffffff; }
          body { font-family: Inter, Arial, sans-serif; color: #111827; font-size: 12px; line-height: 1.45; }
          h1, h2, h3, p { margin: 0; }
          .page { display: grid; gap: 12px; }
          .header { display: grid; gap: 5px; border-bottom: 1px solid #d1d5db; padding-bottom: 10px; }
          .eyebrow { text-transform: uppercase; letter-spacing: .08em; color: #6b7280; font-size: 10px; font-weight: 700; }
          .title { font-size: 22px; font-weight: 800; }
          .subtle { color: #4b5563; }
          .grid { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .panel, .tile { border: 1px solid #d1d5db; border-radius: 10px; padding: 10px; background: #fff; break-inside: avoid; }
          .hero { border-color: #c7d2fe; background: linear-gradient(180deg, #eef2ff 0%, #ffffff 100%); }
          .label { font-size: 10px; text-transform: uppercase; letter-spacing: .06em; color: #6b7280; font-weight: 700; }
          .verdict { margin-top: 4px; font-size: 16px; font-weight: 800; }
          .badge { display: inline-flex; align-items: center; border-radius: 999px; padding: 3px 8px; font-size: 10px; font-weight: 700; }
          .facts { display: grid; gap: 6px; margin-top: 8px; }
          .fact { padding: 6px 8px; border-radius: 8px; background: #f8fafc; border: 1px solid #e5e7eb; }
          .section-title { font-size: 14px; font-weight: 800; margin-bottom: 6px; }
          .status-grid { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .status-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
          .metric { font-weight: 700; }
          .muted { color: #6b7280; }
          .list { display: grid; gap: 8px; }
          .mini-chart-grid { display: grid; gap: 8px; }
          .mini-bar-card { display: grid; gap: 4px; }
          .mini-bar-track { position: relative; height: 10px; border-radius: 999px; overflow: hidden; background: #e5e7eb; }
          .mini-band { position: absolute; top: 2px; bottom: 2px; border-radius: 999px; background: #fef3c7; }
          .mini-bar-fill { position: absolute; inset: 0 auto 0 0; border-radius: 999px; }
          .mini-target { position: absolute; top: 1px; bottom: 1px; width: 0; border-left: 2px solid #111827; }
          .mini-bar-meta { color: #4b5563; font-size: 11px; }
          table { width: 100%; border-collapse: collapse; }
          th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; }
          th { background: #f8fafc; }
        </style>
      </head>
      <body>
        <div class="page">
          <div class="header">
            <div class="eyebrow">FitMacros coaching report</div>
            <div class="title">Smart insights report</div>
            <div class="subtle">Generated ${escapeHtml(generatedAt)} • ${escapeHtml(
              capitalize(reportPayload.goal)
            )} goal • ${escapeHtml(rangeLabel || 'Selected range')}</div>
            <div class="subtle">${escapeHtml(reportPayload.confidenceLabel)}</div>
          </div>

          <div class="panel hero">
            <div class="label">Top read</div>
            <div class="verdict">${escapeHtml(reportPayload.hero?.verdict || '')}</div>
            <p style="margin-top:6px;">${escapeHtml(reportPayload.hero?.impact || '')}</p>
            <div class="facts">
              ${(reportPayload.hero?.evidence || [])
                .map((item) => `<div class="fact">${escapeHtml(item)}</div>`)
                .join('')}
            </div>
            <p style="margin-top:8px;"><strong>Next move:</strong> ${escapeHtml(
              reportPayload.hero?.nextAction || ''
            )}</p>
          </div>

          <div class="panel">
            <div class="section-title">Core numbers</div>
            <div class="status-grid">
              ${(reportPayload.statusCards || [])
                .map(
                  (card) => `
                    <div class="tile">
                      <div class="status-row">
                        <div class="metric">${escapeHtml(card.label)}</div>
                        ${renderStatusBadge(card.tone)}
                      </div>
                      <p style="margin-top:6px; font-weight:700;">${escapeHtml(card.verdict)}</p>
                      <p class="muted" style="margin-top:4px;">${escapeHtml(card.detail)}</p>
                      <p class="muted" style="margin-top:4px;">${escapeHtml(card.meta)}</p>
                    </div>`
                )
                .join('')}
            </div>
          </div>

          <div class="grid">
            <div class="panel">
              <div class="section-title">Three key findings</div>
              <div class="list">
                ${(reportPayload.keyFindings || [])
                  .map(
                    (finding) => `
                      <div class="tile">
                        <div class="metric">${escapeHtml(finding.title)}</div>
                        <ul style="margin:6px 0 0 18px; padding:0;">
                          ${(finding.evidence || [])
                            .map((item) => `<li>${escapeHtml(item)}</li>`)
                            .join('')}
                        </ul>
                        <p style="margin-top:6px;" class="muted">${escapeHtml(
                          finding.impact
                        )}</p>
                      </div>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="panel">
              <div class="section-title">What to fix next</div>
              <div class="tile">
                <p>${escapeHtml(reportPayload.nextAction || '')}</p>
              </div>
              ${(reportPayload.charts || [])
                .map(
                  (chart) => `
                    <div class="tile" style="margin-top:8px;">
                      <div class="metric">${escapeHtml(chart.title)}</div>
                      <p class="muted" style="margin-top:4px;">${escapeHtml(
                        chart.takeaway
                      )}</p>
                      <div style="margin-top:8px;">${renderMiniChart(chart)}</div>
                    </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  const frame = document.createElement('iframe');
  frame.setAttribute('title', 'FitMacros insights print frame');
  frame.style.position = 'fixed';
  frame.style.right = '0';
  frame.style.bottom = '0';
  frame.style.width = '0';
  frame.style.height = '0';
  frame.style.border = '0';
  frame.style.visibility = 'hidden';

  const cleanup = () => {
    window.setTimeout(() => {
      frame.remove();
    }, 1200);
  };

  const showPrintBlockedMessage = () => {
    window.alert('Unable to open the print dialog. Please allow pop-ups or try printing from a desktop browser.');
  };

  frame.onload = () => {
    const printWindow = frame.contentWindow;

    if (!printWindow) {
      showPrintBlockedMessage();
      cleanup();
      return;
    }

    window.setTimeout(() => {
      try {
        printWindow.focus();
        printWindow.print();
      } catch (_error) {
        showPrintBlockedMessage();
      } finally {
        cleanup();
      }
    }, 80);
  };

  document.body.appendChild(frame);

  const frameDocument = frame.contentWindow?.document;

  if (!frameDocument) {
    showPrintBlockedMessage();
    cleanup();
    return false;
  }

  frameDocument.open();
  frameDocument.write(html);
  frameDocument.close();
  return true;
}
