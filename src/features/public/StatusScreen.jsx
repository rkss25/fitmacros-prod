import ContentPageScreen from '../../components/layout/ContentPageScreen';
import { pageContent } from './pageContent';

export default function StatusScreen() {
  return <ContentPageScreen {...pageContent.status} />;
}
