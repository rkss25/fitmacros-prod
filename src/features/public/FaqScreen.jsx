import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { getPublicPageContent } from './publicContentRuntime';

export default function FaqScreen() {
  return <ContentPageScreen {...getPublicPageContent('faq')} />;
}
