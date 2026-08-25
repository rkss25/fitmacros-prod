function decodeHtmlEntities(value = '') {
  return String(value)
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#(\d+);/g, (_match, codePoint) => String.fromCodePoint(Number(codePoint)))
    .replace(/&#x([0-9a-f]+);/gi, (_match, codePoint) => String.fromCodePoint(Number.parseInt(codePoint, 16)));
}

export function stripHtmlToText(html = '') {
  return decodeHtmlEntities(
    String(html)
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function getAttribute(tag = '', attributeName = '') {
  const escaped = attributeName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = String(tag).match(new RegExp(`\\b${escaped}\\s*=\\s*["']([^"']*)["']`, 'i'));
  return match?.[1] ?? '';
}

export function extractCanonicalHrefs(html = '') {
  const links = String(html).match(/<link\b[^>]*>/gi) || [];
  return links
    .filter((tag) => getAttribute(tag, 'rel').split(/\s+/).some((value) => value.toLowerCase() === 'canonical'))
    .map((tag) => getAttribute(tag, 'href'))
    .filter(Boolean);
}

export function extractJsonLdDocuments(html = '') {
  const documents = [];
  const pattern = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match = pattern.exec(String(html));

  while (match) {
    const raw = match[1].trim();
    let data = null;
    let error = null;
    try {
      data = JSON.parse(raw);
    } catch (caughtError) {
      error = caughtError;
    }
    documents.push({ raw, data, error });
    match = pattern.exec(String(html));
  }

  return documents;
}

export function getStructuredDataNodes(payload = null) {
  if (!payload || typeof payload !== 'object') {
    return [];
  }

  if (Array.isArray(payload)) {
    return payload.flatMap((entry) => getStructuredDataNodes(entry));
  }

  const graph = Array.isArray(payload['@graph']) ? payload['@graph'] : [];
  return graph.length > 0 ? graph : [payload];
}

export function extractHeadings(html = '') {
  const headings = [];
  const pattern = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match = pattern.exec(String(html));

  while (match) {
    headings.push({
      level: Number(match[1]),
      text: stripHtmlToText(match[2]),
    });
    match = pattern.exec(String(html));
  }

  return headings;
}

export function validateHeadingOutline(html = '') {
  const headings = extractHeadings(html);
  const failures = [];

  if (headings.length === 0) {
    return ['must contain at least one semantic heading.'];
  }
  if (headings[0].level !== 1) {
    failures.push('must start with an h1 heading.');
  }
  if (headings.filter((heading) => heading.level === 1).length !== 1) {
    failures.push('must contain exactly one h1 heading.');
  }

  for (let index = 0; index < headings.length; index += 1) {
    const heading = headings[index];
    if (!heading.text) {
      failures.push(`contains an empty h${heading.level} heading.`);
    }
    if (index > 0 && heading.level > headings[index - 1].level + 1) {
      failures.push(`jumps from h${headings[index - 1].level} to h${heading.level} at “${heading.text || '(empty)'}”.`);
    }
  }

  return failures;
}

export function extractInternalLinks(html = '') {
  const links = [];
  const pattern = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match = pattern.exec(String(html));

  while (match) {
    const attributes = match[1] || '';
    const href = getAttribute(attributes, 'href');
    if (href.startsWith('/') && !href.startsWith('//')) {
      links.push({
        href,
        text: stripHtmlToText(match[2]),
        tabIndex: getAttribute(attributes, 'tabindex'),
        ariaHidden: getAttribute(attributes, 'aria-hidden'),
      });
    }
    match = pattern.exec(String(html));
  }

  return links;
}
