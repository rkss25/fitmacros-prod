import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import SearchField from '../../components/ui/SearchField';
import DocumentationTable from './components/DocumentationTable';
import TapFeedbackButton from '../../components/ui/TapFeedbackButton';
import DisclosureMotion from '../../components/ui/DisclosureMotion';
import { appIcons } from '../../components/ui/appIcons';
import {
  useAdminClaims,
  useAdminClaimsStatus,
  useRefreshAdminClaimsAction,
} from '../../stores/authStore.selectors';
import { useProtectedNavigation } from '../../navigation/protected/ProtectedNavigationContext';
import { wikiArticles } from './wikiContent';

import styles from './FitmacrosWikiScreen.module.css';

const WIKI_LABEL = 'Wiki';
const NAV_TOGGLE_SCROLL_COLLAPSE_IGNORE_MS = 360;

function normalizeSearchText(value) {
  return String(value || '').trim().toLowerCase();
}

function tableCellToSearchText(cell) {
  if (cell === null || cell === undefined) {
    return '';
  }

  if (typeof cell === 'object') {
    return [cell.label, cell.value, cell.note].filter(Boolean).join(' ');
  }

  return String(cell);
}

function bodyItemToSearchText(item = {}) {
  if (!item || typeof item !== 'object') {
    return '';
  }

  if (item.type === 'list' || item.type === 'ordered-list') {
    return (item.items || []).join(' ');
  }

  if (item.type === 'table') {
    const columns = (item.columns || []).join(' ');
    const rows = (item.rows || []).flatMap((row) => row.map(tableCellToSearchText)).join(' ');
    return `${columns} ${rows}`;
  }

  if (item.type === 'formula') {
    return [item.label, item.formula, item.explanation].filter(Boolean).join(' ');
  }

  if (item.type === 'flow') {
    return [
      item.title,
      ...(item.steps || []).flatMap((step) => [step.label, step.title, step.text]),
    ].filter(Boolean).join(' ');
  }

  return [item.title, item.text].filter(Boolean).join(' ');
}

function sectionToSearchText(section = {}) {
  return [
    section.title,
    ...(section.body || []).map(bodyItemToSearchText),
  ].filter(Boolean).join(' ');
}

function articleToSearchText(article = {}) {
  return [
    article.title,
    article.category,
    article.summary,
    ...(article.keywords || []),
  ].filter(Boolean).join(' ');
}

function getWikiSearchMatch(article = {}, normalizedQuery = '') {
  const sections = article.sections || [];

  if (!normalizedQuery) {
    return {
      matched: true,
      matchedSectionIds: sections.map((section) => section.id),
      firstMatchedSectionId: getFirstSectionId(article),
    };
  }

  const articleLevelMatch = normalizeSearchText(articleToSearchText(article)).includes(normalizedQuery);
  const matchedSectionIds = sections
    .filter((section) => normalizeSearchText(sectionToSearchText(section)).includes(normalizedQuery))
    .map((section) => section.id);

  if (articleLevelMatch) {
    return {
      matched: true,
      matchedSectionIds: matchedSectionIds.length
        ? matchedSectionIds
        : sections.map((section) => section.id),
      firstMatchedSectionId: matchedSectionIds[0] || getFirstSectionId(article),
    };
  }

  if (matchedSectionIds.length) {
    return {
      matched: true,
      matchedSectionIds,
      firstMatchedSectionId: matchedSectionIds[0],
    };
  }

  return {
    matched: false,
    matchedSectionIds: [],
    firstMatchedSectionId: '',
  };
}

function getVisibleWikiArticles(articles = [], query = '') {
  const normalizedQuery = normalizeSearchText(query);

  return articles
    .map((article) => {
      const searchMatch = getWikiSearchMatch(article, normalizedQuery);

      if (!searchMatch.matched) {
        return null;
      }

      return {
        article,
        sections: article.sections || [],
        matchedSectionIds: searchMatch.matchedSectionIds,
        firstMatchedSectionId: searchMatch.firstMatchedSectionId,
      };
    })
    .filter(Boolean);
}

function getFirstVisibleSearchMatchSectionId(visibleArticles = []) {
  return visibleArticles.map(({ firstMatchedSectionId }) => firstMatchedSectionId).filter(Boolean)[0] || '';
}

function getFirstSectionId(article = {}) {
  return article?.sections?.[0]?.id || '';
}

function findArticleBySectionId(sectionId = '') {
  return wikiArticles.find((article) =>
    (article.sections || []).some((section) => section.id === sectionId)
  ) || null;
}

function getFirstVisibleSectionId(visibleArticles = []) {
  return visibleArticles.flatMap(({ sections }) => sections).map((section) => section.id)[0] || '';
}

function WikiAccessMessage({ title, description, status = 'neutral' }) {
  const { navigateToTab } = useProtectedNavigation();
  const refreshAdminClaims = useRefreshAdminClaimsAction();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefreshClaims() {
    setRefreshing(true);
    try {
      await refreshAdminClaims();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <main className={styles.screen} aria-label={WIKI_LABEL}>
      <section className={`${styles.accessState} ${status === 'denied' ? styles.accessDenied : ''}`}>
        <p className={styles.eyebrow}>Admin only</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className={styles.accessActions}>
          <Button type="button" variant="secondary" size="small" onClick={() => navigateToTab('dashboard')}>
            Back to Today
          </Button>
          <Button type="button" variant="primary" size="small" onClick={handleRefreshClaims} disabled={refreshing}>
            Refresh access
          </Button>
        </div>
      </section>
    </main>
  );
}

function ArticleBodyItem({ item }) {
  if (!item) return null;

  if (item.type === 'list') {
    return (
      <ul className={styles.listBlock}>
        {(item.items || []).map((listItem, index) => (
          <li key={`${listItem}-${index}`}>{listItem}</li>
        ))}
      </ul>
    );
  }

  if (item.type === 'ordered-list') {
    return (
      <ol className={styles.listBlock}>
        {(item.items || []).map((listItem, index) => (
          <li key={`${listItem}-${index}`}>{listItem}</li>
        ))}
      </ol>
    );
  }

  if (item.type === 'table') {
    return <DocumentationTable columns={item.columns || []} rows={item.rows || []} />;
  }

  if (item.type === 'note') {
    return (
      <aside className={styles.noteBlock}>
        {item.title ? <strong>{item.title}</strong> : null}
        <p>{item.text}</p>
      </aside>
    );
  }

  if (item.type === 'formula') {
    return (
      <figure className={styles.formulaBlock}>
        {item.label ? <figcaption>{item.label}</figcaption> : null}
        <pre><code>{item.formula}</code></pre>
        {item.explanation ? <p>{item.explanation}</p> : null}
      </figure>
    );
  }

  if (item.type === 'flow') {
    return (
      <div className={styles.flowBlock} aria-label={item.title || 'Wiki flow'}>
        {item.title ? <p className={styles.flowTitle}>{item.title}</p> : null}
        <ol className={styles.flowSteps}>
          {(item.steps || []).map((step, index) => (
            <li key={`${step.label || step.title}-${index}`} className={styles.flowStep}>
              <span className={styles.flowStepIndex}>{step.label || String(index + 1).padStart(2, '0')}</span>
              <span className={styles.flowStepCopy}>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  if (item.type === 'code') {
    return <pre className={styles.codeBlock}><code>{item.text}</code></pre>;
  }

  return <p>{item.text}</p>;
}

function WikiSection({ section, sectionRef }) {
  return (
    <section
      id={section.id}
      ref={sectionRef}
      className={styles.docSection}
      aria-labelledby={`${section.id}-title`}
    >
      <h3 id={`${section.id}-title`}>{section.title}</h3>
      <div className={styles.sectionBody}>
        {(section.body || []).map((item, index) => (
          <ArticleBodyItem key={`${section.id}-${item.type}-${index}`} item={item} />
        ))}
      </div>
    </section>
  );
}

function WikiArticle({
  article,
  articleIndex,
  sections,
  articleRef,
  registerSectionRef,
}) {
  return (
    <article
      id={article.id}
      ref={articleRef}
      className={styles.article}
      aria-labelledby={`${article.id}-title`}
    >
      <header className={styles.articleHeader}>
        <p className={styles.category}>
          <span>{String(articleIndex + 1).padStart(2, '0')}</span>
          {article.category}
        </p>
        <h2 id={`${article.id}-title`}>{article.title}</h2>
        <p>{article.summary}</p>
      </header>

      <div className={styles.sectionStack}>
        {sections.map((section) => (
          <WikiSection
            key={section.id}
            section={section}
            sectionRef={registerSectionRef(section.id)}
          />
        ))}
      </div>
    </article>
  );
}

function WikiNavButton({ children, active, secondary = false, onClick, expanded }) {
  return (
    <TapFeedbackButton
      type="button"
      className={`${styles.navButton} ${secondary ? styles.navButtonSecondary : ''}`}
      data-active={active ? 'true' : 'false'}
      aria-current={active && secondary ? 'location' : undefined}
      aria-expanded={expanded}
      noPressEffect
      onClick={onClick}
    >
      {children}
    </TapFeedbackButton>
  );
}

function RailProgress({ visibleArticles, activeSectionId }) {
  return (
    <div className={styles.railProgress} aria-hidden="true">
      {visibleArticles.map(({ article, sections }, articleIndex) => {
        const articleOwnsActiveSection = sections.some((section) => section.id === activeSectionId);

        return (
          <span
            key={article.id}
            className={styles.railBullet}
            data-active={articleOwnsActiveSection ? 'true' : 'false'}
            title={article.title}
          >
            <span>{String(articleIndex + 1).padStart(2, '0')}</span>
          </span>
        );
      })}
    </div>
  );
}

export default function FitmacrosWikiScreen() {
  const adminClaims = useAdminClaims();
  const adminClaimsStatus = useAdminClaimsStatus();
  const [navOpen, setNavOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState(getFirstSectionId(wikiArticles[0] || {}));
  const [expandedArticleIds, setExpandedArticleIds] = useState(() => new Set([wikiArticles[0]?.id].filter(Boolean)));
  const articleRefs = useRef({});
  const sectionRefs = useRef({});
  const documentPaneRef = useRef(null);
  const navCardRef = useRef(null);
  const lastDocumentScrollTopRef = useRef(0);
  const ignoreScrollCollapseRef = useRef(false);
  const ignoreScrollCollapseTimerRef = useRef(0);
  const userVerticalScrollIntentRef = useRef(false);
  const userVerticalScrollIntentTimerRef = useRef(0);
  const touchStartPointRef = useRef(null);
  const navTouchStartPointRef = useRef(null);
  const surfaceTouchStartPointRef = useRef(null);

  const visibleArticles = useMemo(() => getVisibleWikiArticles(wikiArticles, query), [query]);
  const visibleSectionIds = useMemo(
    () => visibleArticles.flatMap(({ sections }) => sections.map((section) => section.id)),
    [visibleArticles]
  );
  const visibleSectionCount = visibleSectionIds.length;
  const normalizedQuery = normalizeSearchText(query);

  const replaceHash = useCallback((targetId) => {
    if (typeof window === 'undefined' || !targetId) {
      return;
    }

    const nextUrl = new URL(window.location.href);
    nextUrl.hash = targetId;
    window.history.replaceState({}, '', nextUrl);
  }, []);


  const registerArticleRef = useCallback((articleId) => (node) => {
    if (node) {
      articleRefs.current[articleId] = node;
      return;
    }

    delete articleRefs.current[articleId];
  }, []);

  const registerSectionRef = useCallback((sectionId) => (node) => {
    if (node) {
      sectionRefs.current[sectionId] = node;
      return;
    }

    delete sectionRefs.current[sectionId];
  }, []);

  function clearTransientFocus(event) {
    event?.currentTarget?.blur?.();
  }

  function holdScrollCollapseForPanelTransition() {
    ignoreScrollCollapseRef.current = true;
    window.clearTimeout(ignoreScrollCollapseTimerRef.current);
    ignoreScrollCollapseTimerRef.current = window.setTimeout(() => {
      ignoreScrollCollapseRef.current = false;
    }, NAV_TOGGLE_SCROLL_COLLAPSE_IGNORE_MS);
    clearUserVerticalScrollIntent();

    if (documentPaneRef.current) {
      lastDocumentScrollTopRef.current = Math.max(0, documentPaneRef.current.scrollTop);
    }
  }

  const scrollToTarget = useCallback((targetId = '', options = {}) => {
    if (!targetId) {
      return;
    }

    const { behavior = 'smooth', updateHash = true } = options;
    const sectionNode = sectionRefs.current[targetId];
    const articleNode = articleRefs.current[targetId];
    const targetNode = sectionNode || articleNode;

    if (!targetNode) {
      return;
    }

    const articleForSection = findArticleBySectionId(targetId);
    const nextActiveSectionId = sectionNode
      ? targetId
      : getFirstSectionId(articleForSection || wikiArticles.find((article) => article.id === targetId) || {});

    if (nextActiveSectionId) {
      setActiveSectionId(nextActiveSectionId);
    }

    if (updateHash) {
      replaceHash(targetId);
    }

    const rootNode = documentPaneRef.current;
    const targetRect = targetNode.getBoundingClientRect?.();
    const rootRect = rootNode?.getBoundingClientRect?.();

    if (rootNode && targetRect && rootRect && typeof rootNode.scrollTo === 'function') {
      const nextTop = Math.max(0, Math.round(rootNode.scrollTop + targetRect.top - rootRect.top));
      rootNode.scrollTo({ top: nextTop, behavior });
      return;
    }

    targetNode.scrollIntoView?.({ block: 'start', behavior });
  }, [replaceHash]);

  useEffect(() => {
    if (!visibleSectionIds.length) {
      setActiveSectionId('');
      return;
    }

    if (!visibleSectionIds.includes(activeSectionId)) {
      setActiveSectionId(visibleSectionIds[0]);
    }
  }, [activeSectionId, visibleSectionIds]);

  useEffect(() => {
    if (!normalizedQuery) {
      return;
    }

    const firstMatchedSectionId = getFirstVisibleSearchMatchSectionId(visibleArticles);

    setNavOpen(true);
    setExpandedArticleIds(new Set(visibleArticles.map(({ article }) => article.id)));

    if (firstMatchedSectionId) {
      setActiveSectionId(firstMatchedSectionId);
    }
  }, [normalizedQuery, visibleArticles]);

  useEffect(() => {
    const articleForSection = findArticleBySectionId(activeSectionId);

    if (!articleForSection) {
      return;
    }

    setExpandedArticleIds((current) => {
      if (current.has(articleForSection.id)) {
        return current;
      }

      const next = new Set(current);
      next.add(articleForSection.id);
      return next;
    });
  }, [activeSectionId]);

  useEffect(() => {
    if (navOpen && documentPaneRef.current) {
      lastDocumentScrollTopRef.current = documentPaneRef.current.scrollTop;
    }
  }, [navOpen]);

  useEffect(() => {
    if (!navOpen || typeof document === 'undefined') {
      return undefined;
    }

    function handleOutsideNavigationPointer(event) {
      if (navCardRef.current?.contains(event.target)) {
        return;
      }

      userVerticalScrollIntentRef.current = false;
      window.clearTimeout(userVerticalScrollIntentTimerRef.current);
      userVerticalScrollIntentTimerRef.current = 0;
      setNavOpen(false);
    }

    document.addEventListener('pointerdown', handleOutsideNavigationPointer, true);
    document.addEventListener('mousedown', handleOutsideNavigationPointer, true);
    document.addEventListener('touchstart', handleOutsideNavigationPointer, {
      capture: true,
      passive: true,
    });

    return () => {
      document.removeEventListener('pointerdown', handleOutsideNavigationPointer, true);
      document.removeEventListener('mousedown', handleOutsideNavigationPointer, true);
      document.removeEventListener('touchstart', handleOutsideNavigationPointer, true);
    };
  }, [navOpen]);

  useEffect(() => {
    return () => {
      window.clearTimeout(ignoreScrollCollapseTimerRef.current);
      window.clearTimeout(userVerticalScrollIntentTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    function syncFromHash(behavior = 'auto') {
      const nextHash = decodeURIComponent(window.location.hash.replace(/^#/, '')).trim();

      if (!nextHash) {
        return;
      }

      window.requestAnimationFrame(() => {
        scrollToTarget(nextHash, { behavior, updateHash: false });
      });
    }

    syncFromHash('auto');
    const handleHashChange = () => syncFromHash('smooth');
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [scrollToTarget]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') {
      return undefined;
    }

    const rootNode = documentPaneRef.current;
    const nodes = visibleSectionIds
      .map((sectionId) => sectionRefs.current[sectionId])
      .filter(Boolean);

    if (!rootNode || !nodes.length) {
      return undefined;
    }

    const observer = new window.IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => right.intersectionRatio - left.intersectionRatio);

        if (visibleEntries[0]?.target?.id) {
          setActiveSectionId(visibleEntries[0].target.id);
        }
      },
      {
        root: rootNode,
        rootMargin: '-14% 0px -68% 0px',
        threshold: [0.2, 0.4, 0.65],
      }
    );

    nodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
    };
  }, [visibleSectionIds]);

  function markUserVerticalScrollIntent() {
    userVerticalScrollIntentRef.current = true;
    window.clearTimeout(userVerticalScrollIntentTimerRef.current);
    userVerticalScrollIntentTimerRef.current = window.setTimeout(() => {
      userVerticalScrollIntentRef.current = false;
    }, 260);
  }

  function clearUserVerticalScrollIntent() {
    userVerticalScrollIntentRef.current = false;
    window.clearTimeout(userVerticalScrollIntentTimerRef.current);
    userVerticalScrollIntentTimerRef.current = 0;
  }

  function hasRecentUserVerticalScrollIntent() {
    return userVerticalScrollIntentRef.current;
  }

  function handleDocumentPaneWheel(event) {
    if (!navOpen) {
      return;
    }

    if (isVerticalWheelIntent(event)) {
      markUserVerticalScrollIntent();
      closeNavigationPanel();
    }
  }

  function handleDocumentPaneTouchStart(event) {
    const touch = event.touches?.[0];

    if (!touch) {
      touchStartPointRef.current = null;
      return;
    }

    touchStartPointRef.current = {
      x: touch.clientX,
      y: touch.clientY,
    };
  }

  function handleDocumentPaneTouchMove(event) {
    if (!navOpen || !touchStartPointRef.current) {
      return;
    }

    if (isVerticalTouchIntent(event, touchStartPointRef.current)) {
      markUserVerticalScrollIntent();
      closeNavigationPanel();
    }
  }

  function handleDocumentPaneKeyDown(event) {
    if (!navOpen) {
      return;
    }

    const verticalScrollKeys = new Set([
      'ArrowDown',
      'ArrowUp',
      'PageDown',
      'PageUp',
      'Home',
      'End',
      ' ',
      'Spacebar',
    ]);

    if (verticalScrollKeys.has(event.key)) {
      markUserVerticalScrollIntent();
    }
  }

  function isVerticalWheelIntent(event, threshold = 2) {
    const verticalDelta = Math.abs(event.deltaY || 0);
    const horizontalDelta = Math.abs(event.deltaX || 0);

    return verticalDelta > horizontalDelta && verticalDelta > threshold;
  }

  function isVerticalTouchIntent(event, startPoint, threshold = 6) {
    const touch = event.touches?.[0];

    if (!touch || !startPoint) {
      return false;
    }

    const deltaX = Math.abs(touch.clientX - startPoint.x);
    const deltaY = Math.abs(touch.clientY - startPoint.y);

    return deltaY > deltaX && deltaY > threshold;
  }

  function isInteractiveWikiNavTarget(target) {
    if (!target || typeof target.closest !== 'function') {
      return false;
    }

    return Boolean(
      target.closest('button, input, textarea, select, a, [role="button"], [role="searchbox"]')
    );
  }

  function closeNavigationPanel() {
    if (!navOpen) {
      return;
    }

    clearUserVerticalScrollIntent();
    setNavOpen(false);
  }

  function isInsideWikiNavScrollArea(target) {
    if (!target || typeof target.closest !== 'function') {
      return false;
    }

    return Boolean(
      target.closest(`.${styles.navResults}`) ||
        target.closest(`.${styles.searchField}`)
    );
  }

  function handleNavPanelPointerDownCapture(event) {
    if (isInteractiveWikiNavTarget(event.target) || isInsideWikiNavScrollArea(event.target)) {
      return;
    }

    closeNavigationPanel();
  }

  function handleNavPanelClick(event) {
    if (isInteractiveWikiNavTarget(event.target)) {
      return;
    }

    closeNavigationPanel();
  }

  function handleNavPanelWheel(event) {
    if (isInsideWikiNavScrollArea(event.target)) {
      return;
    }

    if (isVerticalWheelIntent(event)) {
      closeNavigationPanel();
    }
  }

  function handleNavPanelTouchStart(event) {
    const touch = event.touches?.[0];
    navTouchStartPointRef.current = touch
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  }

  function handleNavPanelTouchMove(event) {
    if (!navTouchStartPointRef.current || isInsideWikiNavScrollArea(event.target)) {
      return;
    }

    if (isVerticalTouchIntent(event, navTouchStartPointRef.current)) {
      closeNavigationPanel();
    }
  }


  function isInsideOwnedWikiScroller(target) {
    if (!target || typeof target.closest !== 'function') {
      return false;
    }

    return Boolean(
      target.closest(`.${styles.documentPane}`) ||
        target.closest(`.${styles.navResults}`) ||
        target.closest(`.${styles.searchField}`)
    );
  }

  function handleWikiSurfaceWheel(event) {
    if (navOpen && isVerticalWheelIntent(event) && !isInsideWikiNavScrollArea(event.target)) {
      closeNavigationPanel();
    }

    if (!isInsideOwnedWikiScroller(event.target)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function handleWikiSurfaceTouchStart(event) {
    const touch = event.touches?.[0];
    surfaceTouchStartPointRef.current = touch
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  }

  function handleWikiSurfaceTouchMove(event) {
    if (
      navOpen &&
      isVerticalTouchIntent(event, surfaceTouchStartPointRef.current) &&
      !isInsideWikiNavScrollArea(event.target)
    ) {
      closeNavigationPanel();
    }

    if (!isInsideOwnedWikiScroller(event.target)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function handleToggleArticle(articleId) {
    setExpandedArticleIds((current) => {
      const next = new Set(current);

      if (next.has(articleId)) {
        next.delete(articleId);
      } else {
        next.add(articleId);
      }

      return next;
    });
  }

  function closeNavAndScrollTo(targetId) {
    holdScrollCollapseForPanelTransition();
    setNavOpen(false);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => scrollToTarget(targetId));
    });
  }

  function handleSelectArticle(articleId, event) {
    clearTransientFocus(event);
    setExpandedArticleIds((current) => {
      const next = new Set(current);
      next.add(articleId);
      return next;
    });
    closeNavAndScrollTo(articleId);
  }

  function handleSelectSection(sectionId, event) {
    clearTransientFocus(event);
    closeNavAndScrollTo(sectionId);
  }

  function openNavigationPanel() {
    if (navOpen) {
      return;
    }

    holdScrollCollapseForPanelTransition();
    setNavOpen(true);
  }

  function handleOpenNavigation(event) {
    clearTransientFocus(event);
    openNavigationPanel();
  }

  function handleDocumentPaneScroll(event) {
    const nextScrollTop = Math.max(0, event.currentTarget.scrollTop);

    if (!navOpen) {
      lastDocumentScrollTopRef.current = nextScrollTop;
      clearUserVerticalScrollIntent();
      return;
    }

    if (ignoreScrollCollapseRef.current && !hasRecentUserVerticalScrollIntent()) {
      lastDocumentScrollTopRef.current = nextScrollTop;
      clearUserVerticalScrollIntent();
      return;
    }

    const deltaY = Math.abs(nextScrollTop - lastDocumentScrollTopRef.current);
    lastDocumentScrollTopRef.current = nextScrollTop;

    if (deltaY > 4 && hasRecentUserVerticalScrollIntent()) {
      clearUserVerticalScrollIntent();
      setNavOpen(false);
      return;
    }

  }

  if (adminClaimsStatus === 'loading') {
    return (
      <WikiAccessMessage
        title="Checking wiki access"
        description="fitmacros is verifying your server-issued admin claim before opening the wiki."
      />
    );
  }

  if (adminClaimsStatus === 'failed') {
    return (
      <WikiAccessMessage
        title="Wiki access could not be verified"
        description="Refresh your access after the admin claim is set, or return to Today."
        status="denied"
      />
    );
  }

  if (!adminClaims?.admin) {
    return (
      <WikiAccessMessage
        title="Access denied"
        description="Wiki is limited to admin accounts with server-issued custom claims."
        status="denied"
      />
    );
  }

  return (
    <main className={styles.screen} aria-label={WIKI_LABEL}>
      <section
        className={styles.wikiSurface}
        data-nav-open={navOpen ? 'true' : 'false'}
        onWheel={handleWikiSurfaceWheel}
        onTouchStart={handleWikiSurfaceTouchStart}
        onTouchMove={handleWikiSurfaceTouchMove}
      >
        <aside className={styles.navRegion} aria-label="Wiki navigation region">
          <Card
            ref={navCardRef}
            variant={navOpen ? 'soft' : 'subtle'}
            padding="0"
            className={styles.navCard}
          >
            <div className={styles.navRail}>
              <TapFeedbackButton
                type="button"
                className={styles.navRailButton}
                aria-label="Open wiki navigation"
                aria-expanded={navOpen}
                aria-controls="fitmacros-wiki-navigation-panel"
                noPressEffect
                onClick={handleOpenNavigation}
              >
                <RailProgress
                  visibleArticles={visibleArticles}
                  activeSectionId={activeSectionId}
                />
              </TapFeedbackButton>
            </div>

            {navOpen ? (
              <div
                  id="fitmacros-wiki-navigation-panel"
                  className={styles.navPanel}
                  onPointerDownCapture={handleNavPanelPointerDownCapture}
                  onClick={handleNavPanelClick}
                  onWheel={handleNavPanelWheel}
                  onTouchStart={handleNavPanelTouchStart}
                  onTouchMove={handleNavPanelTouchMove}
                >
                <SearchField
                  id="fitmacros-wiki-search"
                  value={query}
                  onChange={setQuery}
                  onClear={() => setQuery('')}
                  placeholder="Search wiki"
                  ariaLabel="Search wiki"
                  className={styles.searchField}
                />

                <div className={styles.navPanelMeta}>
                  <p>Contents</p>
                  <span>{visibleSectionCount} section{visibleSectionCount === 1 ? '' : 's'}</span>
                </div>

                <nav className={styles.navResults} aria-label="Wiki sections">
                  {visibleArticles.length ? (
                    visibleArticles.map(({ article, sections }, articleIndex) => {
                      const articleOwnsActiveSection = sections.some((section) => section.id === activeSectionId);
                      const expanded = expandedArticleIds.has(article.id);
                      const ExpandIcon = expanded ? appIcons.controls.collapse : appIcons.controls.expand;

                      return (
                        <div key={article.id} className={styles.navGroup}>
                          <WikiNavButton
                            active={articleOwnsActiveSection}
                            expanded={expanded}
                            onClick={() => handleToggleArticle(article.id)}
                          >
                            <span className={styles.navArticleIndex}>{String(articleIndex + 1).padStart(2, '0')}</span>
                            <span className={styles.navArticleCopy}>
                              <span className={styles.navArticleTitle}>{article.title}</span>
                              <small>{sections.length} section{sections.length === 1 ? '' : 's'}</small>
                            </span>
                            <span className={styles.navChevron} aria-hidden="true">
                              <ExpandIcon size={14} strokeWidth={2.1} />
                            </span>
                          </WikiNavButton>

                          <DisclosureMotion open={expanded} className={styles.sectionLinksMotion}>
                            <div className={styles.sectionLinks}>
                              <TapFeedbackButton
                                type="button"
                                className={styles.navArticleJump}
                                noPressEffect
                                onClick={(event) => handleSelectArticle(article.id, event)}
                              >
                                Start of section
                              </TapFeedbackButton>
                              {sections.map((section) => (
                                <WikiNavButton
                                  key={section.id}
                                  secondary
                                  active={activeSectionId === section.id}
                                  onClick={(event) => handleSelectSection(section.id, event)}
                                >
                                  <span className={styles.navSectionTitle}>{section.title}</span>
                                </WikiNavButton>
                              ))}
                            </div>
                          </DisclosureMotion>
                        </div>
                      );
                    })
                  ) : (
                    <p className={styles.noResults}>No wiki sections match that search yet.</p>
                  )}
                </nav>
              </div>
            ) : null}
          </Card>
        </aside>

        <Card variant="default" padding="0" className={styles.documentScroller}>
          <section
            ref={documentPaneRef}
            className={styles.documentPane}
            aria-label="Wiki content"
            aria-live="polite"
            onScroll={handleDocumentPaneScroll}
            onWheel={handleDocumentPaneWheel}
            onTouchStart={handleDocumentPaneTouchStart}
            onTouchMove={handleDocumentPaneTouchMove}
            onKeyDown={handleDocumentPaneKeyDown}
            tabIndex={0}
          >
            {visibleArticles.length ? (
              visibleArticles.map(({ article, sections }, articleIndex) => (
                <WikiArticle
                  key={article.id}
                  article={article}
                  articleIndex={articleIndex}
                  sections={sections}
                  articleRef={registerArticleRef(article.id)}
                  registerSectionRef={registerSectionRef}
                />
              ))
            ) : (
              <div className={styles.emptyContent}>
                No wiki sections match that search yet.
              </div>
            )}
          </section>
        </Card>
      </section>
    </main>
  );
}
