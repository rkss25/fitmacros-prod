import { useEffect, useRef, type PropsWithChildren } from "react";
import { Redirect, usePathname, useRouter } from "expo-router";
import { useAuthSession } from "@/runtime/auth/AuthSessionContext";
import PublicAuthEntryChrome from "./PublicAuthEntryChrome.web";
import { Header, MotionObserver } from "../modern/interactions.web";
import { Footer } from "../modern/pages.web";
import "../modern/publicDesign.web.css";

export default function PublicSiteChrome({ children }: PropsWithChildren) {
  const path = usePathname() || "/";
  const router = useRouter();
  const session = useAuthSession();
  const authenticated = session.status === "authenticated";
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (path !== "/" && path !== "/login")
      document.documentElement.removeAttribute("data-auth-entry-surface");
    surface.current?.scrollTo(0, 0);
  }, [path]);
  if (path === "/login")
    return <PublicAuthEntryChrome>{children}</PublicAuthEntryChrome>;
  if (authenticated && session.postAuthPath === "/onboarding")
    return <Redirect href="/onboarding" />;
  if (authenticated && path === "/") return <Redirect href="/today" />;
  return (
    <div
      ref={surface}
      className="fm-public-design"
      onClick={(e) => {
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          e.shiftKey
        )
          return;
        const anchor = (e.target as Element).closest("a");
        if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
        const href = anchor.getAttribute("href");
        if (!href?.startsWith("/") || href.startsWith("//")) return;
        e.preventDefault();
        router.push(href as never);
      }}
    >
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header authenticated={authenticated} />
      <main id="main" tabIndex={-1} key={path}>
        {children}
      </main>
      <Footer />
      <MotionObserver key={"motion-" + path} />
    </div>
  );
}
