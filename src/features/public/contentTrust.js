export const PUBLIC_CONTENT_PUBLISHER = 'fitmacros';

export const PUBLIC_EDUCATIONAL_DISCLAIMER =
  'Educational information only. It is not medical advice, diagnosis, or treatment, and individual nutrition needs can vary.';

export const publicContentStandards = [
  {
    title: 'Publisher identity',
    body: 'fitmacros publishes its public guides as an organization. We do not invent individual authors, clinical credentials, medical reviewers, or endorsements that do not exist.',
  },
  {
    title: 'Evidence and product guidance',
    body: 'Nutrition and physiology claims should be supported by relevant primary research, systematic reviews, or other high-quality sources. fitmacros-specific workflows and decision guardrails are identified as product methodology rather than presented as universal clinical rules.',
  },
  {
    title: 'Updates and corrections',
    body: 'Published and updated dates are tied to real content changes. When a material factual or methodological correction is made, the page update date should change with it rather than changing automatically on every deployment.',
  },
  {
    title: 'Educational boundaries',
    body: 'Public content is designed to explain tracking, planning, and interpretation. It does not diagnose conditions, prescribe treatment, or replace individualized care from a qualified health professional when that level of support is appropriate.',
  },
];

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatPublicContentDate(value = '') {
  const match = String(value || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) {
    return '';
  }

  const [, year, month, day] = match;
  const monthIndex = Number(month) - 1;
  const dayNumber = Number(day);

  if (!monthNames[monthIndex] || !Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 31) {
    return '';
  }

  return `${monthNames[monthIndex]} ${dayNumber}, ${year}`;
}
