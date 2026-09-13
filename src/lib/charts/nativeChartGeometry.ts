export type ChartPadding = { top: number; right: number; bottom: number; left: number };

export type ChartGeometry = {
  width: number;
  height: number;
  plotWidth: number;
  plotHeight: number;
  padding: ChartPadding;
  domain: readonly [number, number];
};

export function createChartGeometry({
  width,
  height,
  padding,
  domain,
}: {
  width: number;
  height: number;
  padding: ChartPadding;
  domain: readonly [number, number];
}): ChartGeometry {
  return {
    width,
    height,
    padding,
    domain,
    plotWidth: Math.max(1, width - padding.left - padding.right),
    plotHeight: Math.max(1, height - padding.top - padding.bottom),
  };
}

export function getChartX(index: number, count: number, geometry: ChartGeometry) {
  if (count <= 1) return geometry.padding.left + geometry.plotWidth / 2;
  return geometry.padding.left + (Math.max(0, Math.min(index, count - 1)) / (count - 1)) * geometry.plotWidth;
}

export function getChartY(value: number, geometry: ChartGeometry) {
  const [min, max] = geometry.domain;
  const extent = max - min || 1;
  const clamped = Math.max(min, Math.min(Number(value), max));
  return geometry.padding.top + ((max - clamped) / extent) * geometry.plotHeight;
}

export function getNearestChartIndex(x: number, count: number, geometry: ChartGeometry) {
  if (count <= 1) return 0;
  const local = Math.max(0, Math.min(x - geometry.padding.left, geometry.plotWidth));
  return Math.max(0, Math.min(count - 1, Math.round((local / geometry.plotWidth) * (count - 1))));
}

export function buildLinePath(data: any[], key: string, geometry: ChartGeometry) {
  const segments: string[] = [];
  let drawing = false;

  data.forEach((point, index) => {
    const rawValue = point?.[key];
    if (rawValue === null || rawValue === undefined || !Number.isFinite(Number(rawValue))) {
      drawing = false;
      return;
    }
    const x = getChartX(index, data.length, geometry);
    const y = getChartY(Number(rawValue), geometry);
    segments.push(`${drawing ? 'L' : 'M'} ${round(x)} ${round(y)}`);
    drawing = true;
  });

  return segments.join(' ');
}

export function buildStackedAreaPath(
  data: any[],
  key: string,
  previousKeys: string[],
  geometry: ChartGeometry,
) {
  if (!data.length) return '';
  const topPoints: string[] = [];
  const bottomPoints: string[] = [];

  data.forEach((point, index) => {
    const bottom = previousKeys.reduce((sum, previousKey) => sum + Number(point?.[previousKey] || 0), 0);
    const top = bottom + Number(point?.[key] || 0);
    const x = getChartX(index, data.length, geometry);
    topPoints.push(`${round(x)} ${round(getChartY(top, geometry))}`);
    bottomPoints.push(`${round(x)} ${round(getChartY(bottom, geometry))}`);
  });

  const [firstTop, ...restTop] = topPoints;
  const reversedBottom = bottomPoints.reverse();
  return [
    `M ${firstTop}`,
    ...restTop.map((point) => `L ${point}`),
    ...reversedBottom.map((point) => `L ${point}`),
    'Z',
  ].join(' ');
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}
