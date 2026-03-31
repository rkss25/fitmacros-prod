import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { getPublicPageContent } from './publicContentRuntime';

export default function SupportCenterScreen() {
  return <ContentPageScreen {...getPublicPageContent('support')} />;
}
