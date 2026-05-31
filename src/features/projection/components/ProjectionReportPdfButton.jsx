import { appIcons } from '../../../components/ui/appIcons';

import Button from '../../../components/ui/Button';
import { exportProjectionReportToPdf } from '../lib/projectionReportPdf';

import styles from './ProjectionReportPdfButton.module.css';

export default function ProjectionReportPdfButton(props) {
  return (
    <Button
      variant="secondary"
      onClick={() => exportProjectionReportToPdf(props)}
      className={styles.button}
    >
      <appIcons.projection.exportPdf size={13} strokeWidth={2.1} />
      Export PDF
    </Button>
  );
}
