import Head from 'expo-router/head';

import { resolveMetadataForPath } from '@/legacy-app/seo/routeMetadata';

type RouteSeoProps = {
  path: string;
};

export default function RouteSeo({ path }: RouteSeoProps) {
  const metadata = resolveMetadataForPath(path);

  return (
    <Head>
      <title>{metadata.title}</title>
      <meta name="description" content={metadata.description} />
      <meta name="robots" content={metadata.robots} />
      <meta name="googlebot" content={metadata.robots} />
      {metadata.canonicalUrl ? <link rel="canonical" href={metadata.canonicalUrl} /> : null}
      {metadata.social && metadata.canonicalUrl ? (
        <>
          <meta name="twitter:card" content={metadata.social.card || 'summary'} />
          <meta name="twitter:title" content={metadata.title} />
          <meta name="twitter:description" content={metadata.description} />
          <meta name="twitter:image" content={metadata.social.ogImageUrl || ''} />
          <meta property="og:type" content={metadata.social.ogType || 'website'} />
          <meta property="og:site_name" content="fitmacros" />
          <meta property="og:title" content={metadata.title} />
          <meta property="og:description" content={metadata.description} />
          <meta property="og:url" content={metadata.canonicalUrl} />
          <meta property="og:image" content={metadata.social.ogImageUrl || ''} />
        </>
      ) : null}
    </Head>
  );
}
