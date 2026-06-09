import { appIcons } from '../../../components/ui/appIcons';

import { featureKeys } from '../../../domain/features';
import { usePremiumGateState } from '../../../stores/billingStore.selectors';
import Button from '../../../components/ui/Button';
import IconButton from '../../../components/ui/IconButton';
import usePremiumPrompt from '../../../components/premium/usePremiumPrompt';
import { exportProjectionReportToPdf } from '../lib/projectionReportPdf';

import styles from './ProjectionReportPdfButton.module.css';

const EXPORT_PROMPT_COPY = {
  title: 'Export PDF',
  description: 'Export projection reports with Premium.',
};

export default function ProjectionReportPdfButton({ iconOnly = false, ...props }) {
  const exportGate = usePremiumGateState(featureKeys.exports);
  const { openPremiumPrompt } = usePremiumPrompt('projection-export');
  const exportPending = exportGate.pending && !exportGate.allowed;
  const exportLocked = !exportPending && !exportGate.allowed;
  const title = exportPending
    ? 'Checking export access…'
    : 'Export projection report PDF';

  function handleExportClick() {
    if (exportPending) {
      return;
    }

    if (exportLocked) {
      openPremiumPrompt(featureKeys.exports, EXPORT_PROMPT_COPY);
      return;
    }

    exportProjectionReportToPdf(props);
  }

  if (iconOnly) {
    return (
      <IconButton
        icon={appIcons.projection.exportPdf}
        onClick={handleExportClick}
        disabled={exportPending}
        title={title}
        aria-label={title}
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
      onClick={handleExportClick}
      disabled={exportPending}
      className={styles.button}
      title={title}
    >
      <appIcons.projection.exportPdf size={13} strokeWidth={2.1} />
      Export PDF
    </Button>
  );
}
