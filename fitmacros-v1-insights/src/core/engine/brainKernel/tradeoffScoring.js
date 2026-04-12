export function buildProjectionTradeoffOwner({
  plateau = {},
  sensitivities = [],
  harmonySentence = '',
} = {}) {
  const tradeoffParts = [
    plateau.reasons?.[0]
      || (plateau.label === 'Not likely yet'
        ? 'No major plateau signal stands out yet inside the selected setup.'
        : `Plateau risk is ${String(plateau.label || '').toLowerCase()} in this scenario.`),
  ];
  const tradeoffTone = plateau.label === 'High plateau risk' ? 'warning' : 'default';
  if (sensitivities[2]) {
    tradeoffParts.push(`${sensitivities[2].label} ${String(sensitivities[2].impact || '').toLowerCase()} In many cases, better execution beats an overly aggressive calorie target.`);
  }
  return {
    title: 'Trade-off',
    tone: tradeoffTone,
    body: `${tradeoffParts.join(' ')}${harmonySentence ? ` ${harmonySentence}` : ''}`.trim(),
    rank: tradeoffTone === 'warning' ? 80 : 60,
  };
}
