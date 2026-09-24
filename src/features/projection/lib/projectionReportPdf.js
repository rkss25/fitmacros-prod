import { buildProjectionReportHtml } from './projectionReportHtml';

export function exportProjectionReportToPdf(props) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const { html, title } = buildProjectionReportHtml(props);
  const printWindow = window.open('', '_blank');

  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    window.setTimeout(() => {
      try {
        printWindow.focus();
        printWindow.print();
      } catch {
        // Browser print support can vary, especially on mobile Safari.
      }
    }, 250);
    return;
  }

  const iframe = document.createElement('iframe');
  iframe.setAttribute('title', title);
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.opacity = '0';
  iframe.style.pointerEvents = 'none';

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  iframe.onload = () => {
    const printFrame = iframe.contentWindow;
    if (!printFrame) {
      cleanup();
      return;
    }

    window.setTimeout(() => {
      try {
        printFrame.focus();
        printFrame.print();
      } finally {
        cleanup();
      }
    }, 250);
  };

  document.body.appendChild(iframe);

  const iframeDocument =
    iframe.contentDocument || iframe.contentWindow?.document || null;

  if (!iframeDocument) {
    cleanup();
    return;
  }

  iframeDocument.open();
  iframeDocument.write(html);
  iframeDocument.close();
}
