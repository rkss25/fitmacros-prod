import RouteSeo from "@/web/seo/RouteSeo";
import { getSeoRoute } from "@/web/seo/routeManifest";
import { buildStructuredDataForRoute } from "@/lib/seo/structuredData";
import { PublicPage } from "../modern/pages.web";

export default function PublicRouteScreen({ path }: { path: string }) {
  const structuredData = buildStructuredDataForRoute(getSeoRoute(path));
  return (
    <>
      <RouteSeo path={path} />
      {structuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <PublicPage path={path} />
    </>
  );
}
