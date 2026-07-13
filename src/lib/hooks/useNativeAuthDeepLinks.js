import { useEffect } from 'react';
import { subscribeToNativeAppUrls } from '../native/nativeAppUrlBridge';
import { reportError } from '../observability/errorReporter';

export default function useNativeAuthDeepLinks(completeEmailLinkFromUrl) {
  useEffect(() => {
    let disposed = false;
    let unsubscribe = () => {};

    void subscribeToNativeAppUrls((url) => {
      if (disposed) return;
      void completeEmailLinkFromUrl(url).catch((error) => {
        reportError(error, {
          area: 'auth',
          action: 'complete_native_email_link',
        });
      });
    })
      .then((cleanup) => {
        if (disposed) cleanup();
        else unsubscribe = cleanup;
      })
      .catch((error) => {
        reportError(error, {
          area: 'auth',
          action: 'initialize_native_app_url_listener',
        });
      });

    return () => {
      disposed = true;
      unsubscribe();
    };
  }, [completeEmailLinkFromUrl]);
}
