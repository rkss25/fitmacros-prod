export function prioritizeInsights(diagnoses = []) {
  const sortedDiagnoses = [...diagnoses].sort(
    (left, right) => Number(right.priorityScore || 0) - Number(left.priorityScore || 0)
  );

  const hero = sortedDiagnoses[0] || null;
  const secondary = [];
  const usedTypes = new Set(hero ? [hero.type] : []);
  const usedDomains = new Set(hero ? [hero.domain] : []);

  sortedDiagnoses.slice(1).forEach((diagnosis) => {
    if (secondary.length >= 2) {
      return;
    }

    if (usedTypes.has(diagnosis.type) || usedDomains.has(diagnosis.domain)) {
      return;
    }

    usedTypes.add(diagnosis.type);
    usedDomains.add(diagnosis.domain);
    secondary.push(diagnosis);
  });

  return {
    hero,
    secondary,
    ordered: hero ? [hero, ...secondary, ...sortedDiagnoses.filter((d) => d !== hero && !secondary.includes(d))] : sortedDiagnoses,
  };
}
