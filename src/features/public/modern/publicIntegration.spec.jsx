import React from "react";
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import postcss from "postcss";
import { articleRegistry } from "../articles/articleRegistry";
import { seoRouteManifest } from "../../../web/seo/routeManifest";
import { articlePillars } from "../articles/articlePillars";

const state = vi.hoisted(() => ({
  path: "/",
  session: { status: "anonymous" },
  push: vi.fn(),
  save: vi.fn(),
  reject: vi.fn(),
}));
vi.mock("expo-router", () => ({
  usePathname: () => state.path,
  useRouter: () => ({ push: state.push }),
  Redirect: ({ href }) => <div data-testid="redirect">{href}</div>,
}));
vi.mock("../../../runtime/auth/AuthSessionContext", () => ({
  useAuthSession: () => state.session,
}));
vi.mock("../../../lib/hooks/useConsentPreferences", () => ({
  default: () => ({
    consent: { analytics: false, marketing: false },
    savePreferences: state.save,
    rejectNonEssential: state.reject,
  }),
}));
vi.mock("../components/ContactForm", () => ({
  default: ({ presentation }) => (
    <div data-testid="real-contact-form">{presentation}</div>
  ),
}));
vi.mock("../universal/PublicAuthEntryChrome.web", () => ({
  default: ({ children }) => (
    <div data-testid="unchanged-login-shell">{children}</div>
  ),
}));
import { PublicPage } from "./pages.web";
import {
  Header,
  ProductPreview,
  LoggingDemo,
  ArticleFilter,
  CookiePreferences,
} from "./interactions.web";
import PublicSiteChrome from "../universal/PublicSiteChrome.web";

beforeEach(() => {
  state.path = "/";
  state.session = { status: "anonymous" };
  vi.clearAllMocks();
  window.matchMedia = vi.fn(() => ({ matches: false }));
  HTMLElement.prototype.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
});
afterEach(cleanup);

describe("approved public design integration", () => {
  const routes = seoRouteManifest.filter(
    (r) => r.kind === "public" && r.path !== "/login",
  );
  it("covers the complete 33-route contract", () =>
    expect(routes).toHaveLength(33));
  it.each(routes.map((r) => [r.path]))(
    "renders one H1 and valid links on %s",
    (path) => {
      const { container } = render(<PublicPage path={path} />);
      expect(container.querySelectorAll("h1")).toHaveLength(1);
      for (const link of container.querySelectorAll("a[href]")) {
        const href = link.getAttribute("href");
        if (href.startsWith("#"))
          expect(container.querySelector(href)).not.toBeNull();
        else if (href.startsWith("/"))
          expect([...routes.map((r) => r.path), "/login"].includes(href)).toBe(
            true,
          );
        expect(href).not.toMatch(
          /chatgpt\.site|https:\/\/fitmacros\.app\/(contact|status|cookies|login)$/,
        );
      }
    },
  );
  it.each(articleRegistry.map((a) => [a.slug, a]))(
    "preserves complete canonical article %s",
    (_slug, a) => {
      const { container } = render(<PublicPage path={"/articles/" + a.slug} />);
      const body = container.querySelector(".prose").textContent;
      for (const text of [
        ...a.introduction,
        ...a.conclusion,
        ...a.sections.flatMap((s) => [
          ...(s.paragraphs || []),
          ...(s.bullets || []),
        ]),
      ])
        expect(body).toContain(text);
      for (const source of a.sourceReferences)
        expect(
          [...container.querySelectorAll(".references a")].some(
            (el) => el.getAttribute("href") === source.url,
          ),
        ).toBe(true);
    },
  );
  it("switches product states with click and arrow keys", () => {
    render(<ProductPreview />);
    fireEvent.click(screen.getByRole("tab", { name: "Meals" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent(
      "Your everyday favourites.",
    );
    fireEvent.keyDown(screen.getByRole("tab", { name: "Meals" }), {
      key: "ArrowRight",
    });
    expect(screen.getByRole("tab", { name: "History" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Calories logged");
  });
  it("completes the local food/serving/log flow without account writes", () => {
    render(<LoggingDemo />);
    fireEvent.click(
      screen.getByRole("button", { name: /Chicken & rice bowl/ }),
    );
    fireEvent.change(screen.getByLabelText("Log to"), {
      target: { value: "Dinner" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Increase servings" }));
    expect(screen.getByText("903")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Log demo meal" }));
    expect(screen.getByText("Added to your demo dinner.")).toBeInTheDocument();
    expect(
      screen.getByText(/Nothing was saved to an account/),
    ).toBeInTheDocument();
  });
  it("filters the canonical article list by text and topic", () => {
    render(
      <ArticleFilter articles={articleRegistry} pillars={articlePillars} />,
    );
    fireEvent.change(screen.getByLabelText("Search articles"), {
      target: { value: "protein" },
    });
    expect(screen.getByText("3 guides")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Article topic"), {
      target: { value: "planning-trends" },
    });
    expect(screen.getByText("0 guides")).toBeInTheDocument();
    expect(screen.getByText(/No matching guides/)).toBeInTheDocument();
  });
  it("uses the real contact component, not the preview submission", () => {
    render(<PublicPage path="/contact" />);
    expect(screen.getByTestId("real-contact-form")).toHaveTextContent("modern");
    expect(screen.queryByText(/Test submission/)).not.toBeInTheDocument();
  });
  it("delegates cookie choices to existing consent persistence", () => {
    render(<CookiePreferences />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Analytics" }));
    fireEvent.click(screen.getByRole("button", { name: "Save preferences" }));
    expect(state.save).toHaveBeenCalledWith({
      analytics: true,
      marketing: false,
    });
    fireEvent.click(screen.getByRole("button", { name: "Reject optional" }));
    expect(state.reject).toHaveBeenCalledOnce();
  });
  it("opens and dismisses the mobile menu with focus restoration", () => {
    render(<Header />);
    const trigger = screen.getByRole("button", { name: "Open navigation" });
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toHaveAttribute("open");
    fireEvent(screen.getByRole("dialog"), new Event("cancel"));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });
  it("keeps login in its preserved original shell", () => {
    state.path = "/login";
    render(<PublicSiteChrome>Login content</PublicSiteChrome>);
    expect(screen.getByTestId("unchanged-login-shell")).toHaveTextContent(
      "Login content",
    );
    expect(document.querySelector(".fm-public-design")).toBeNull();
  });
  it("preserves session-aware public redirects", () => {
    state.session = { status: "authenticated", postAuthPath: "/onboarding" };
    const r = render(<PublicSiteChrome />);
    expect(screen.getByTestId("redirect")).toHaveTextContent("/onboarding");
    state.session = { status: "authenticated", postAuthPath: "/today" };
    r.rerender(<PublicSiteChrome />);
    expect(screen.getByTestId("redirect")).toHaveTextContent("/today");
  });
  it("uses Expo navigation and leaves modified clicks alone", () => {
    render(
      <PublicSiteChrome>
        <a href="/features">Test features link</a>
      </PublicSiteChrome>,
    );
    fireEvent.click(screen.getByText("Test features link"));
    expect(state.push).toHaveBeenCalledWith("/features");
    state.push.mockClear();
    // Prevent jsdom's unsupported document navigation after React's handler.
    const prevent = (event) => event.preventDefault();
    document.addEventListener("click", prevent);
    fireEvent.click(screen.getByText("Test features link"), { ctrlKey: true });
    expect(state.push).not.toHaveBeenCalled();
    document.removeEventListener("click", prevent);
  });
  it("scopes every style rule to the public design boundary", () => {
    const css = postcss.parse(
      readFileSync("src/features/public/modern/publicDesign.web.css", "utf8"),
    );
    css.walkRules((rule) => {
      if (
        rule.parent.type === "atrule" &&
        rule.parent.name.endsWith("keyframes")
      )
        return;
      for (const selector of rule.selectors)
        expect(selector).toMatch(/^\.fm-public-design(?:\b|:)/);
    });
    expect(css.toString()).toContain("prefers-reduced-motion");
  });
  it.each(["Terms", "Privacy"])(
    "preserves every original %s policy section",
    (kind) => {
      const source = readFileSync(
        `src/features/legal/${kind}Screen.jsx`,
        "utf8",
      );
      const literal = source.slice(
        source.indexOf("const sections = ") + 17,
        source.indexOf("\n\nexport default"),
      );
      const original = Function("return " + literal)();
      const snapshot = JSON.parse(
        readFileSync(
          `src/features/public/modern/${kind.toLowerCase()}.json`,
          "utf8",
        ),
      );
      expect(snapshot).toEqual(original);
      const { container } = render(
        <PublicPage path={"/" + kind.toLowerCase()} />,
      );
      for (const section of original) {
        expect(container.textContent).toContain(section.title);
        expect(container.textContent).toContain(section.body);
      }
    },
  );
});
