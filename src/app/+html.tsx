import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function RootHtml({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0, viewport-fit=cover"
        />
        <meta name="google-adsense-account" content="ca-pub-1133564146278621" />
        <ScrollViewStyleReset />
        <meta name="theme-color" content="#151515" />
        <meta
          name="theme-color"
          content="#f1f2f4"
          media="(prefers-color-scheme: light)"
        />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="fitmacros" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="icon" type="image/svg+xml" href="/brand/fitmacros-favicon.svg" />
        <script src="/auth-session-hint.js" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        <style>{`
          html,
          body {
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 0;
            overflow: hidden;
            overscroll-behavior: none;
          }

          body {
            font-family: Inter, system-ui, sans-serif;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }

          #root {
            position: fixed;
            inset: 0;
            display: flex;
            flex-direction: column;
            width: auto;
            height: auto;
            min-width: 0;
            min-height: 0;
            overflow: hidden;
          }

          #root > * {
            flex: 1 1 auto;
            width: 100%;
            min-width: 0;
            min-height: 0;
          }

          /*
           * iOS installed PWAs can expose a launch-time layout viewport that is
           * shorter than the physical standalone display by the top safe-area
           * inset. The shared runtime only enables this override in that exact
           * environment and publishes --app-height from the largest reliable
           * standalone viewport signal.
           */
          html[data-ios-standalone-viewport='true'],
          html[data-ios-standalone-viewport='true'] body {
            height: var(--app-height);
            min-height: var(--app-height);
          }

          html[data-ios-standalone-viewport='true'] #root {
            position: absolute;
            top: 0;
            right: 0;
            bottom: auto;
            left: 0;
            height: var(--app-height);
            min-height: var(--app-height);
            transform: translateZ(0);
          }

          html[data-auth-entry-surface='protected'] .fm-public-chrome {
            visibility: hidden !important;
          }
        `}</style>
      </head>
      <body data-fitmacros-web-runtime="expo">{children}</body>
    </html>
  );
}
