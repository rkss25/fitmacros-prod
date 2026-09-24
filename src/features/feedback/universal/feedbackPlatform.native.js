import { File } from 'expo-file-system';
import firebaseDataService from '@/data/firebase/firebaseDataService';
import { buildPublicSubmissionAttachmentDrafts, serializePublicSubmissionAttachments } from '@/features/public/lib/publicSubmissionAttachments';
export async function preparePickedAttachments(currentAttachments, assets) {
  const files = assets.map(asset => ({ name: asset.name, type: asset.mimeType, size: asset.size || new File(asset.uri).size }));
  const checked = buildPublicSubmissionAttachmentDrafts({ currentAttachments, files });
  if (checked.error) throw new Error(checked.error);
  const prepared = await Promise.all(assets.map(async (asset, index) => ({ ...files[index], contentBase64: await new File(asset.uri).base64() })));
  return serializePublicSubmissionAttachments([...currentAttachments, ...prepared]);
}
export function sendFeedback(values) {
  const repo = firebaseDataService.implementation?.publicSubmissions;
  if (!repo) throw new Error('Feedback is unavailable right now.');
  return repo.submitFeedback({ ...values, route: '/feedback', userAgent: 'fitmacros-native', platform: 'native' });
}
