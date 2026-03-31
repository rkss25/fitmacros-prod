const SECTION_WEIGHT = {
  headline: 1.2,
  why: 1,
  impact: 1.05,
  projection: 0.92,
  action: 1.12,
  reassurance: 0.72,
};

export function scoreInsightAngles({ angles = [], finding, facts }) {
  return angles.map((angle) => {
    const severity = Number(finding?.severity || 0.6);
    const confidence = Number(finding?.confidence || facts?.confidence?.score || 0.5);
    const confidenceGate = confidence >= Number(angle.confidenceFloor || 0) ? 0 : -1.5;
    const genericPenalty = /(supports|important macro|can help|is useful)/i.test(angle.text)
      ? 0.35
      : 0;
    const score =
      Number(angle.scoreBase || 0) +
      severity * Number(angle.severityWeight || 1) * 0.55 +
      confidence * 0.45 +
      Number(angle.actionability || 0) * 0.22 +
      (SECTION_WEIGHT[angle.section] || 1) -
      genericPenalty +
      confidenceGate;

    return {
      ...angle,
      score: Number(score.toFixed(3)),
    };
  });
}
