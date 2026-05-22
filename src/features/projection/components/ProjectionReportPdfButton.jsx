import { appIcons } from '../../../components/ui/appIcons';

import Button from '../../../components/ui/Button';
import { exportProjectionReportToPdf } from '../lib/projectionReportPdf';

export default function ProjectionReportPdfButton(props) {
  return (
    <Button
      variant="secondary"
      onClick={() => exportProjectionReportToPdf(props)}
      style={buttonStyle}
    >
      <appIcons.projection.exportPdf size={13} strokeWidth={2.1} />
      Export PDF
    </Button>
  );
}

const buttonStyle = {
  minHeight: 30,
  padding: '0 10px',
  borderRadius: 'var(--radius-md)',
  fontSize: '11px',
  fontWeight: 700,
};

// FILE: /src/features/projection/components/ProjectionReportPdfButton.jsx