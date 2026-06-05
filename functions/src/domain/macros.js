export function calculateCaloriesFromMacros({ proteinG, carbsG, fatG }) {
  const p = Number(proteinG || 0);
  const c = Number(carbsG || 0);
  const f = Number(fatG || 0);
  return p * 4 + c * 4 + f * 9;
}

export function sumEntryTotals(entries = []) {
  return entries.reduce(
    (acc, entry) => {
      acc.proteinG += Number(entry.proteinG || 0);
      acc.carbsG += Number(entry.carbsG || 0);
      acc.fatG += Number(entry.fatG || 0);
      acc.kcal += Number(entry.kcal || 0);
      return acc;
    },
    {
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      kcal: 0,
    }
  );
}

export function calculateMacroProgress(current, target) {
  const safePct = (value, goal) => {
    const v = Number(value || 0);
    const g = Number(goal || 0);
    if (!g) return 0;
    return Math.round((v / g) * 100);
  };

  return {
    proteinPct: safePct(current.proteinG, target.proteinG),
    carbsPct: safePct(current.carbsG, target.carbsG),
    fatPct: safePct(current.fatG, target.fatG),
    kcalPct: safePct(current.kcal, target.kcal),
  };
}
