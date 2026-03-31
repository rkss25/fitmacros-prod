import { FileDown } from 'lucide-react';

import Button from '../../../components/ui/Button';
import { exportInsightsReportToPdf } from '../lib/insightsReportPdf';

export default function InsightsReportPdfButton(props) {
  return (
    <Button variant="secondary" onClick={() => exportInsightsReportToPdf(props)} style={buttonStyle}>
      <FileDown size={13} strokeWidth={2.1} />
      Export PDF
    </Button>
  );
}

const buttonStyle = {
  minHeight: 34,
  padding: '0 12px',
  borderRadius: 'var(--radius-md)',
  fontSize: '11px',
  fontWeight: 700,
};
