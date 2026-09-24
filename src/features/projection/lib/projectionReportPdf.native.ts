import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import { buildProjectionReportHtml } from './projectionReportHtml';

export async function exportProjectionReportToPdf(props: Parameters<typeof buildProjectionReportHtml>[0]) {
  const { html, title } = buildProjectionReportHtml(props);
  const { uri } = await printToFileAsync({ html });
  await shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
}
