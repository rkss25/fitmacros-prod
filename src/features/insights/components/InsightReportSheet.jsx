import { useId, useRef } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import Card from '../../../components/ui/Card';
import { createTextStyle } from '../../../styles/typography';
import InsightMasterChartCard from './InsightMasterChartCard';
import useFocusTrap from '../../../lib/hooks/useFocusTrap';

export default function InsightReportSheet({ chart, onClose }) {
  const titleId = useId();
  const dialogRef = useRef(null);

  useFocusTrap({ enabled: Boolean(chart), containerRef: dialogRef, onClose });

  if (!chart || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div style={backdropStyle} onClick={onClose}>
      <div ref={dialogRef} style={sheetStyle} onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div style={headerStyle}>
          <div style={headerCopyStyle}>
            <div style={createTextStyle('eyebrow', { color: 'var(--text-soft-ui)' })}>Insight report</div>
            <div id={titleId} style={createTextStyle('pageTitle', { fontSize: '1.1rem', lineHeight: 1.1 })}>{chart.report?.title || chart.title}</div>
          </div>
          <button type="button" onClick={onClose} style={closeButtonStyle} aria-label="Close report">
            <X size={18} />
          </button>
        </div>

        <div style={bodyStyle}>
          <InsightMasterChartCard chart={chart} />

          <Card style={sectionCardStyle}>
            <Section title="What happened" body={chart.report?.summary} />
            <Section title="How to read it" body={chart.report?.read} />
            <Section title="Why it matters" body={chart.report?.impact} />
            <Section title="What to do next" body={chart.report?.action} />
          </Card>
        </div>
      </div>
    </div>,
    document.body
  );
}

function Section({ title, body }) {
  return (
    <div style={sectionStyle}>
      <div style={createTextStyle('helper', { color: 'var(--text-soft-ui)' })}>{title}</div>
      <div style={createTextStyle('body', { color: 'var(--text-primary)' })}>{body}</div>
    </div>
  );
}

const backdropStyle = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(6, 10, 18, 0.68)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
  zIndex: 100,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'stretch',
  padding: 'max(16px, env(safe-area-inset-top, 0px)) 12px 12px',
};

const sheetStyle = {
  width: 'min(720px, 100%)',
  maxHeight: '100%',
  background: 'var(--bg)',
  border: '1px solid var(--border)',
  borderRadius: 24,
  boxShadow: 'var(--shadow-lg)',
  display: 'grid',
  gridTemplateRows: 'auto 1fr',
  overflow: 'hidden',
};

const headerStyle = {
  position: 'sticky',
  top: 0,
  zIndex: 2,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  padding: '16px 18px 14px',
  borderBottom: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--bg) 92%, transparent)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
};

const headerCopyStyle = { display: 'grid', gap: 2 };
const closeButtonStyle = { width: 44, height: 44, borderRadius: 999, border: '1px solid var(--border)', background: 'var(--surface-elevated)', color: 'var(--text-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' };
const bodyStyle = { overflowY: 'auto', display: 'grid', gap: 12, padding: 18 };
const sectionCardStyle = { display: 'grid', gap: 14, padding: 16 };
const sectionStyle = { display: 'grid', gap: 4 };
