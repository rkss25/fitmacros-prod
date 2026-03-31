import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { getPublicPageContent } from './publicContentRuntime';

export default function StatusScreen() {
  return <ContentPageScreen {...getPublicPageContent('status')} />;
}
