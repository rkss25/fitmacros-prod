import { useEffect } from 'react';

import { resolveMetadataForPath } from '../../app/seo/routeMetadata';
import { applyDocumentMetadata } from '../seo/documentMetadata';

export default function useDocumentMetadata(pathname = '/') {
  useEffect(() => {
    applyDocumentMetadata(resolveMetadataForPath(pathname));
  }, [pathname]);
}
