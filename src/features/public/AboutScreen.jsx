import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { getPublicPageContent } from './publicContentRuntime';

export default function AboutScreen() {
  return <ContentPageScreen {...getPublicPageContent('about')} />;
}
