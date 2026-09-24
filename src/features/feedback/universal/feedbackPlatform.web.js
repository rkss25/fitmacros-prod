import { buildPublicSubmissionAttachmentDrafts, serializePublicSubmissionAttachments } from '@/features/public/lib/publicSubmissionAttachments';
import { submitFeedback } from '@/features/public/lib/publicSubmissionApi';
export async function preparePickedAttachments(currentAttachments, assets) {
  const result = buildPublicSubmissionAttachmentDrafts({ currentAttachments, files: assets.map(asset => asset.file).filter(Boolean) });
  if (result.error) throw new Error(result.error);
  return serializePublicSubmissionAttachments(result.attachments);
}
export function sendFeedback(values) { return submitFeedback({ ...values, route: '/feedback', userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent }); }
