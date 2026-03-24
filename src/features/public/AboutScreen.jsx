import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { pageContent } from './pageContent';

export default function AboutScreen() {
  return <ContentPageScreen {...pageContent.about} />;
}
