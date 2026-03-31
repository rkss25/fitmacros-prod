import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { getPublicPageContent } from './publicContentRuntime';

export default function ContactScreen() {
  return <ContentPageScreen {...getPublicPageContent('contact')} />;
}
