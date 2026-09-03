import { useEffect } from 'react';

import { resolveMetadataForPath } from '../../legacy-app/seo/routeMetadata';
import { applyDocumentMetadata } from '../seo/documentMetadata';
import { applyStructuredData, removeStructuredData } from '../seo/structuredData';

export default function useDocumentMetadata(pathname = '/') {
  useEffect(() => {
    applyDocumentMetadata(resolveMetadataForPath(pathname));
    applyStructuredData(pathname);

    return () => {
      removeStructuredData();
    };
  }, [pathname]);
}
