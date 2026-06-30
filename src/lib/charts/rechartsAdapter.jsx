/* eslint-disable react-refresh/only-export-components -- This Vite alias intentionally mirrors Recharts component exports while applying the global animation guard. */
import React, { useEffect, useState, useSyncExternalStore } from 'react';

import { Area as RechartsArea } from 'recharts/es6/cartesian/Area.js';
import { Bar as RechartsBar } from 'recharts/es6/cartesian/Bar.js';
import { Line as RechartsLine } from 'recharts/es6/cartesian/Line.js';
import { Pie as RechartsPie } from 'recharts/es6/polar/Pie.js';
import { Radar as RechartsRadar } from 'recharts/es6/polar/Radar.js';
import { RadialBar as RechartsRadialBar } from 'recharts/es6/polar/RadialBar.js';
import { Scatter as RechartsScatter } from 'recharts/es6/cartesian/Scatter.js';
import { AreaChart } from 'recharts/es6/chart/AreaChart.js';
import { BarChart } from 'recharts/es6/chart/BarChart.js';
import { ComposedChart } from 'recharts/es6/chart/ComposedChart.js';
import { LineChart } from 'recharts/es6/chart/LineChart.js';
import { PieChart } from 'recharts/es6/chart/PieChart.js';
import { RadarChart } from 'recharts/es6/chart/RadarChart.js';
import { RadialBarChart } from 'recharts/es6/chart/RadialBarChart.js';
import { ScatterChart } from 'recharts/es6/chart/ScatterChart.js';
import { CartesianGrid } from 'recharts/es6/cartesian/CartesianGrid.js';
import { ReferenceArea } from 'recharts/es6/cartesian/ReferenceArea.js';
import { ReferenceDot } from 'recharts/es6/cartesian/ReferenceDot.js';
import { ReferenceLine } from 'recharts/es6/cartesian/ReferenceLine.js';
import { XAxis } from 'recharts/es6/cartesian/XAxis.js';
import { YAxis } from 'recharts/es6/cartesian/YAxis.js';
import { Cell } from 'recharts/es6/component/Cell.js';
import { Legend } from 'recharts/es6/component/Legend.js';
import { ResponsiveContainer } from 'recharts/es6/component/ResponsiveContainer.js';
import { Tooltip } from 'recharts/es6/component/Tooltip.js';
import { PolarAngleAxis } from 'recharts/es6/polar/PolarAngleAxis.js';
import { PolarGrid } from 'recharts/es6/polar/PolarGrid.js';
import { PolarRadiusAxis } from 'recharts/es6/polar/PolarRadiusAxis.js';
import { Sector } from 'recharts/es6/shape/Sector.js';

import {
  getChartAnimationSuppressedSnapshot,
  subscribeChartAnimationSuppression,
} from './chartAnimationRuntime';

function useChartAnimationSuppressedForInstance() {
  const suppressed = useSyncExternalStore(
    subscribeChartAnimationSuppression,
    getChartAnimationSuppressedSnapshot,
    () => false
  );
  const [disableForInstance, setDisableForInstance] = useState(() =>
    getChartAnimationSuppressedSnapshot()
  );

  useEffect(() => {
    if (suppressed && !disableForInstance) {
      setDisableForInstance(true);
    }
  }, [disableForInstance, suppressed]);

  return suppressed || disableForInstance;
}

function withGlobalAnimationGuard(Component) {
  const WrappedChartPrimitive = React.forwardRef(function WrappedChartPrimitive(props, ref) {
    const suppressAnimation = useChartAnimationSuppressedForInstance();
    const nextProps = suppressAnimation
      ? { ...props, isAnimationActive: false }
      : props;

    return <Component ref={ref} {...nextProps} />;
  });

  WrappedChartPrimitive.displayName = `fitmacrosRecharts${Component?.displayName || Component?.name || 'Primitive'}`;
  return WrappedChartPrimitive;
}

export const Area = withGlobalAnimationGuard(RechartsArea);
export const Bar = withGlobalAnimationGuard(RechartsBar);
export const Line = withGlobalAnimationGuard(RechartsLine);
export const Pie = withGlobalAnimationGuard(RechartsPie);
export const Radar = withGlobalAnimationGuard(RechartsRadar);
export const RadialBar = withGlobalAnimationGuard(RechartsRadialBar);
export const Scatter = withGlobalAnimationGuard(RechartsScatter);

export {
  AreaChart,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  LineChart,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  RadarChart,
  RadialBarChart,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  ScatterChart,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
};
