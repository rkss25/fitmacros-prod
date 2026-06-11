function escapeHtml(value = '') {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function nl2br(value = '') {
  return escapeHtml(value).replace(/\r?\n/g, '<br>');
}

function formatEmailDate(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return escapeHtml(String(value || ''));
  return date.toISOString();
}

function formatBytes(bytes = 0) {
  const value = Number(bytes || 0);
  if (!Number.isFinite(value) || value <= 0) return '0 B';
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

function buildEmailShell({ preview = '', title = '', eyebrow = '', children = '', footer = '' } = {}) {
  const escapedPreview = escapeHtml(preview || title || 'fitmacros message');
  const escapedTitle = escapeHtml(title || 'fitmacros');
  const escapedEyebrow = escapeHtml(eyebrow || 'fitmacros');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>${escapedTitle}</title>
  </head>
  <body style="margin:0;padding:0;background:#f5f7fb;color:#111827;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapedPreview}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f5f7fb;margin:0;padding:28px 14px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;background:#ffffff;border:1px solid #e5e7eb;border-radius:24px;overflow:hidden;box-shadow:0 18px 45px rgba(15,23,42,0.08);">
            <tr>
              <td style="padding:26px 28px 22px;background:#0f172a;color:#ffffff;">
                <div style="font-size:12px;line-height:1.4;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#5eead4;">${escapedEyebrow}</div>
                <h1 style="margin:8px 0 0;font-size:28px;line-height:1.18;font-weight:800;color:#ffffff;">${escapedTitle}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                ${children}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 28px;background:#f8fafc;border-top:1px solid #e5e7eb;color:#64748b;font-size:13px;line-height:1.6;">
                ${footer || 'Sent by <strong style="color:#0f172a;">fitmacros</strong>. You can reply to this email if you need help.'}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function buildInfoGrid(rows = []) {
  const visibleRows = rows.filter((row) => row && row.label && row.value !== undefined && row.value !== null && String(row.value).trim() !== '');
  if (!visibleRows.length) return '';

  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:separate;border-spacing:0;margin:0 0 22px;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
    ${visibleRows.map((row, index) => `
      <tr>
        <td style="width:38%;padding:12px 14px;background:${index % 2 === 0 ? '#f8fafc' : '#ffffff'};border-bottom:${index === visibleRows.length - 1 ? '0' : '1px solid #e5e7eb'};color:#64748b;font-size:13px;font-weight:700;vertical-align:top;">${escapeHtml(row.label)}</td>
        <td style="padding:12px 14px;background:${index % 2 === 0 ? '#f8fafc' : '#ffffff'};border-bottom:${index === visibleRows.length - 1 ? '0' : '1px solid #e5e7eb'};color:#111827;font-size:14px;line-height:1.5;vertical-align:top;">${escapeHtml(row.value)}</td>
      </tr>`).join('')}
  </table>`;
}

function buildAttachmentListHtml(attachments = []) {
  if (!attachments.length) {
    return '<p style="margin:0;color:#64748b;font-size:14px;line-height:1.6;">No attachments included.</p>';
  }

  return `<ul style="margin:0;padding:0;list-style:none;display:block;">
    ${attachments.map((attachment) => `
      <li style="margin:0 0 8px;padding:10px 12px;border:1px solid #dbe3ee;border-radius:12px;background:#f8fafc;color:#111827;font-size:14px;line-height:1.4;">
        <strong>${escapeHtml(attachment.filename || 'attachment')}</strong>
        <span style="color:#64748b;"> • ${escapeHtml(formatBytes(attachment.size))}</span>
      </li>`).join('')}
  </ul>`;
}

function buildSection({ title = '', body = '' } = {}) {
  return `<div style="margin:0 0 22px;">
    <h2 style="margin:0 0 10px;color:#0f172a;font-size:16px;line-height:1.35;font-weight:800;">${escapeHtml(title)}</h2>
    ${body}
  </div>`;
}

function buildMessageBox(message = '') {
  return `<div style="padding:16px;border:1px solid #dbe3ee;border-radius:16px;background:#f8fafc;color:#111827;font-size:15px;line-height:1.65;">${nl2br(message)}</div>`;
}

function buildPublicSubmissionHtml({ type = 'Contact', title = '', topicLabel = 'Topic', topic = '', name = '', email = '', accountContext = '', route = '', userAgent = '', attachments = [], message = '', submittedAt = new Date(), uid = '' } = {}) {
  const submissionTitle = title || `${type} submission`;
  const safeType = String(type || 'Submission');
  const rows = [
    { label: 'Submission type', value: safeType },
    { label: topicLabel, value: topic },
    { label: 'Name / alias', value: name },
    { label: 'Email', value: email },
    { label: 'Existing user context', value: accountContext || 'Not provided' },
    { label: 'UID', value: uid || '' },
    { label: 'Route', value: route || '' },
    { label: 'Submitted at', value: formatEmailDate(submittedAt) },
  ];

  const children = [
    `<p style="margin:0 0 20px;color:#334155;font-size:15px;line-height:1.6;">A new ${escapeHtml(safeType.toLowerCase())} message was submitted through fitmacros.</p>`,
    buildInfoGrid(rows),
    buildSection({ title: 'Message', body: buildMessageBox(message) }),
    buildSection({ title: 'Attachments', body: buildAttachmentListHtml(attachments) }),
    buildSection({ title: 'Technical context', body: `<p style="margin:0;color:#64748b;font-size:12px;line-height:1.6;word-break:break-word;">${escapeHtml(userAgent || 'Not captured')}</p>` }),
  ].join('');

  return buildEmailShell({
    eyebrow: 'fitmacros support',
    title: submissionTitle,
    preview: `${safeType}: ${topic || email || 'new message'}`,
    children,
    footer: 'This internal support email was generated by <strong style="color:#0f172a;">fitmacros</strong>. Reply goes to the submitted email address when available.',
  });
}

function buildWelcomeHtml({ alias = '' } = {}) {
  const greeting = alias ? `Hi ${escapeHtml(alias)},` : 'Hi,';
  const children = `
    <p style="margin:0 0 18px;color:#111827;font-size:17px;line-height:1.65;">${greeting}</p>
    <p style="margin:0 0 18px;color:#111827;font-size:17px;line-height:1.65;">Welcome to <strong>fitmacros</strong> — your setup is complete.</p>
    <div style="margin:24px 0;padding:18px;border:1px solid #ccfbf1;border-radius:18px;background:#f0fdfa;">
      <h2 style="margin:0 0 12px;color:#0f172a;font-size:18px;line-height:1.35;">What you can do now</h2>
      <ul style="margin:0;padding:0 0 0 20px;color:#334155;font-size:15px;line-height:1.75;">
        <li>Log meals and keep your daily nutrition visible.</li>
        <li>Review your calorie, protein, carb, and fat targets.</li>
        <li>Build a clearer picture of your routine over time.</li>
      </ul>
    </div>
    <p style="margin:0 0 18px;color:#334155;font-size:15px;line-height:1.65;">Thanks for joining fitmacros. We’re glad you’re here.</p>
    <p style="margin:26px 0 0;color:#0f172a;font-size:15px;line-height:1.6;font-weight:700;">— fitmacros</p>`;

  return buildEmailShell({
    eyebrow: 'fitmacros',
    title: 'Welcome to fitmacros',
    preview: 'Your fitmacros setup is complete.',
    children,
    footer: 'You received this email because your fitmacros onboarding was completed. Need help? Reply to this email or contact hello@fitmacros.app.',
  });
}

module.exports = {
  escapeHtml,
  nl2br,
  formatBytes,
  buildAttachmentListHtml,
  buildInfoGrid,
  buildMessageBox,
  buildPublicSubmissionHtml,
  buildWelcomeHtml,
};
