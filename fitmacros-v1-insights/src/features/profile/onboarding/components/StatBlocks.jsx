import {
  evalStatStyle,
  infoChipBodyStyle,
  infoChipStyle,
  macroMiniStatStyle,
  metricHelperStyle,
  metricIconWrapStyle,
  metricLabelStyle,
  metricOrbStyle,
  metricValueStyle,
  questionEyebrowStyle,
  reportLabelStyle,
  reportValueStyle,
  synthesisRowStyle,
  synthesisStrongValueStyle,
} from '../styles';

export function MetricOrb({ icon: Icon, label, value, helper }) {
  return (
    <div style={metricOrbStyle}>
      <div style={metricIconWrapStyle}><Icon size={16} strokeWidth={2.1} /></div>
      <div style={metricLabelStyle}>{label}</div>
      <div style={metricValueStyle}>{value}</div>
      <div style={metricHelperStyle}>{helper}</div>
    </div>
  );
}

export function MacroMiniStat({ label, value }) {
  return (
    <div style={macroMiniStatStyle}>
      <div style={reportLabelStyle}>{label}</div>
      <div style={reportValueStyle}>{value}</div>
    </div>
  );
}

export function SynthesisRow({ label, value, strong = false }) {
  return (
    <div style={synthesisRowStyle}>
      <div style={reportLabelStyle}>{label}</div>
      <div style={strong ? synthesisStrongValueStyle : reportValueStyle}>{value}</div>
    </div>
  );
}

export function EvalStat({ label, value }) {
  return (
    <div style={evalStatStyle}>
      <div style={reportLabelStyle}>{label}</div>
      <div style={reportValueStyle}>{value}</div>
    </div>
  );
}

export function InfoChip({ title, body }) {
  return (
    <div style={infoChipStyle}>
      {title ? <div style={questionEyebrowStyle}>{title}</div> : null}
      <div style={infoChipBodyStyle}>{body}</div>
    </div>
  );
}
