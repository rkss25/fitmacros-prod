import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { getPublicPageContent } from './publicContentRuntime';

export default function CareersScreen() {
  return <ContentPageScreen {...getPublicPageContent('careers')} />;
}
