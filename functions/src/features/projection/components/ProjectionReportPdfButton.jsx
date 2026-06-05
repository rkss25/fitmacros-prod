import { appIcons } from '../../../components/ui/appIcons';

import Button from '../../../components/ui/Button';
import IconButton from '../../../components/ui/IconButton';
import { exportProjectionReportToPdf } from '../lib/projectionReportPdf';

import styles from './ProjectionReportPdfButton.module.css';

export default function ProjectionReportPdfButton({ iconOnly = false, ...props }) {
  if (iconOnly) {
    return (
      <IconButton
        icon={appIcons.projection.exportPdf}
        onClick={() => exportProjectionReportToPdf(props)}
        title="Export projection report PDF"
        aria-label="Export projection report PDF"
        size={17}
        strokeWidth={2.1}
        variant="subtle"
        surface="hover"
        highlight="hover"
        highlightSurface="none"
        className={styles.iconButton}
        noPressEffect
      />
    );
  }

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
