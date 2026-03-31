import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { getPublicPageContent } from './publicContentRuntime';

export default function TroubleshootingScreen() {
  return <ContentPageScreen {...getPublicPageContent('troubleshooting')} />;
}
