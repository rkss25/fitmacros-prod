import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { getPublicPageContent } from './publicContentRuntime';

export default function DeleteAccountScreen() {
  return <ContentPageScreen {...getPublicPageContent('deleteAccount')} />;
}
