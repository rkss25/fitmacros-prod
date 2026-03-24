function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function shareOverlap(leftTags = [], rightTags = []) {
  if (!leftTags.length || !rightTags.length) {
    return false;
  }

  const set = new Set(leftTags);
  return rightTags.some((tag) => set.has(tag));
}

export function dedupeInsightAngles(angles = []) {
  const accepted = [];

  angles
    .slice()
    .sort((left, right) => Number(right.score || 0) - Number(left.score || 0))
    .forEach((candidate) => {
      const normalized = normalizeText(candidate.text);
      if (!normalized) {
        return;
      }

      const isDuplicate = accepted.some((existing) => {
        if (existing.section === candidate.section && shareOverlap(existing.overlapTags, candidate.overlapTags)) {
          return true;
        }

        const existingText = normalizeText(existing.text);
        if (existingText === normalized) {
          return true;
        }

        const overlapWords = normalized
          .split(' ')
          .filter((word) => word.length > 4 && existingText.includes(word));
        return overlapWords.length >= 4;
      });

      if (!isDuplicate) {
        accepted.push(candidate);
      }
    });

  return accepted;
}
