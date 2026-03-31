import { useId, useRef } from 'react';
import { X } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { createTextStyle } from '../../../styles/typography';
import InsightChartCard from './InsightChartCard';
import useFocusTrap from '../../../lib/hooks/useFocusTrap';

function buildSectionText(relatedDiagnosis, chart) {
  if (!relatedDiagnosis) {
    return {
      headline: chart?.takeaway || 'This chart highlights the clearest pattern inside the selected range.',
      evidence: [chart?.question || 'The chart answers a single decision question.'],
      impact: 'Use this chart to confirm whether the current pattern is staying near plan or drifting away from it.',
      action: 'Treat the strongest visible deviation as the first correction to make before changing everything else.',
    };
  }

  return {
    headline: relatedDiagnosis.summary || chart?.takeaway || 'This is the clearest read for the selected range.',
    evidence: Array.isArray(relatedDiagnosis.evidence) && relatedDiagnosis.evidence.length
      ? relatedDiagnosis.evidence
      : [chart?.question || 'The chart shows the strongest signal in the current range.'],
    impact: relatedDiagnosis.goalImpact || relatedDiagnosis.impact || 'This matters because it changes how well the current pattern supports the target.',
    action: relatedDiagnosis.nextAction || relatedDiagnosis.action || 'Make one correction first, then review the next range before changing more variables.',
  };
}

export default function InsightDrillDownSheet({ chart, relatedDiagnosis, onClose }) {
  const titleId = useId();
  const dialogRef = useRef(null);

  useFocusTrap({ enabled: Boolean(chart), containerRef: dialogRef, onClose });

  if (!chart) {
    return null;
  }

  const content = buildSectionText(relatedDiagnosis, chart);

  return (
    <div style={backdropStyle} onClick={onClose}>
      <div ref={dialogRef} style={panelStyle} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div style={headerStyle}>
          <div style={headerCopyStyle}>
            <div style={eyebrowStyle}>Chart report</div>
            <div id={titleId} style={titleStyle}>{chart.title}</div>
            <div style={subtitleStyle}>{chart.question}</div>
          </div>
          <Button variant="ghost" compact onClick={onClose} title="Close detail view">
            <X size={18} strokeWidth={2.2} />
          </Button>
        </div>

        <div style={bodyStyle}>
          <InsightChartCard chart={chart} reportMode />

          <section style={sectionStyle}>
            <div style={sectionTitleStyle}>Main read</div>
            <div style={sectionBodyStyle}>{content.headline}</div>
          </section>

          <section style={sectionStyle}>
            <div style={sectionTitleStyle}>What this proves</div>
            <div style={evidenceListStyle}>
              {content.evidence.map((item, index) => (
                <div key={`${item}-${index}`} style={evidenceItemStyle}>
                  <span style={evidenceDotStyle} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section style={dualSectionGridStyle}>
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Impact</div>
              <div style={sectionBodyStyle}>{content.impact}</div>
            </div>
            <div style={sectionStyle}>
              <div style={sectionTitleStyle}>Next move</div>
              <div style={sectionBodyStyle}>{content.action}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

const backdropStyle = {
  position: 'fixed',
  inset: 0,
  zIndex: 120,
  background: 'rgba(2, 6, 23, 0.72)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'stretch',
  padding: 'max(16px, env(safe-area-inset-top)) 16px max(16px, env(safe-area-inset-bottom))',
};

const panelStyle = {
  width: 'min(920px, 100%)',
  height: '100%',
  maxHeight: '100%',
  borderRadius: '20px',
  background: 'var(--surface)',
  border: '1px solid var(--border)',
  boxShadow: 'var(--shadow-lg)',
  display: 'grid',
  gridTemplateRows: 'auto minmax(0, 1fr)',
  overflow: 'hidden',
};

const headerStyle = {
  position: 'sticky',
  top: 0,
  zIndex: 2,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 16,
  padding: '18px 18px 16px',
  borderBottom: '1px solid color-mix(in srgb, var(--divider) 76%, transparent)',
  background: 'color-mix(in srgb, var(--surface) 94%, transparent)',
  backdropFilter: 'blur(10px)',
};

const headerCopyStyle = { display: 'grid', gap: 4, minWidth: 0 };
const eyebrowStyle = createTextStyle('helper', { color: 'var(--text-soft-ui)', fontWeight: 'var(--font-weight-medium)' });
const titleStyle = createTextStyle('sectionTitle', { fontSize: '20px', fontWeight: 'var(--font-weight-semibold)' });
const subtitleStyle = createTextStyle('body', { color: 'var(--text-secondary)' });

const bodyStyle = {
  overflowY: 'auto',
  padding: '18px',
  display: 'grid',
  gap: 16,
  alignContent: 'start',
};

const sectionStyle = {
  display: 'grid',
  gap: 8,
  padding: '14px 16px',
  borderRadius: '16px',
  border: '1px solid color-mix(in srgb, var(--divider) 74%, transparent)',
  background: 'color-mix(in srgb, var(--surface-elevated) 92%, transparent)',
};

const dualSectionGridStyle = {
  display: 'grid',
  gap: 16,
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
};

const sectionTitleStyle = createTextStyle('bodyStrong', { fontWeight: 'var(--font-weight-semibold)' });
const sectionBodyStyle = createTextStyle('body', { color: 'var(--text-secondary)', lineHeight: 'var(--line-height-relaxed)' });
const evidenceListStyle = { display: 'grid', gap: 8 };
const evidenceItemStyle = { display: 'grid', gridTemplateColumns: '10px minmax(0,1fr)', gap: 10, alignItems: 'start', ...createTextStyle('body') };
const evidenceDotStyle = { width: 6, height: 6, marginTop: 6, borderRadius: 999, background: 'var(--premium)' };
