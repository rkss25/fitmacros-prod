import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import Button from '../../components/ui/Button';
import IconButton from '../../components/ui/IconButton';
import SearchField from '../../components/ui/SearchField';
import TapFeedbackButton from '../../components/ui/TapFeedbackButton';
import { appIcons } from '../../components/ui/appIcons';
import {
  useAdminClaims,
  useAdminClaimsStatus,
  useRefreshAdminClaimsAction,
} from '../../stores/authStore.selectors';
import { useSetActiveTabAction } from '../../stores/uiStore.selectors';
import { wikiArticles } from './wikiContent';

import styles from './FitmacrosWikiScreen.module.css';

const WIKI_LABEL = 'Wiki';
const DOCUMENT_END_THRESHOLD_PX = 28;

function normalizeSearchText(value) {
  return String(value || '').trim().toLowerCase();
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
    const rows = (item.rows || []).flat().join(' ');
    return `${columns} ${rows}`;
  }

  if (item.type === 'formula') {
    return [item.label, item.formula, item.explanation].filter(Boolean).join(' ');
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

function getVisibleWikiArticles(articles = [], query = '') {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return articles.map((article) => ({
      article,
      sections: article.sections || [],
    }));
  }

  return articles
    .map((article) => {
      const articleLevelMatch = normalizeSearchText(articleToSearchText(article)).includes(normalizedQuery);
      const matchingSections = (article.sections || []).filter((section) => {
        if (articleLevelMatch) return true;
        return normalizeSearchText(sectionToSearchText(section)).includes(normalizedQuery);
      });

      return {
        article,
        sections: matchingSections,
      };
    })
    .filter(({ sections }) => sections.length > 0);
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
  const setActiveTab = useSetActiveTabAction();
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
          <Button type="button" variant="secondary" size="small" onClick={() => setActiveTab('dashboard')}>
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
    return (
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {(item.columns || []).map((column, index) => (
                <th key={`${column}-${index}`}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(item.rows || []).map((row, rowIndex) => (
              <tr key={`${rowIndex}-${row.join('-')}`}>
                {row.map((cell, cellIndex) => (
                  <td key={`${cell}-${cellIndex}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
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
      onClick={onClick}
    >
      {children}
    </TapFeedbackButton>
  );
}

function RailProgress({ visibleArticles, activeSectionId, onSelectArticle }) {
  return (
    <div className={styles.railProgress} aria-label="Wiki document progress">
      {visibleArticles.map(({ article, sections }, articleIndex) => {
        const articleOwnsActiveSection = sections.some((section) => section.id === activeSectionId);

        return (
          <TapFeedbackButton
            key={article.id}
            type="button"
            className={styles.railBullet}
            data-active={articleOwnsActiveSection ? 'true' : 'false'}
            onClick={() => onSelectArticle(article.id)}
            title={article.title}
            aria-label={`Go to ${article.title}`}
          >
            <span>{String(articleIndex + 1).padStart(2, '0')}</span>
          </TapFeedbackButton>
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
  const [documentAtEnd, setDocumentAtEnd] = useState(false);
  const articleRefs = useRef({});
  const sectionRefs = useRef({});
  const documentScrollerRef = useRef(null);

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

  const updateDocumentEndState = useCallback(() => {
    const scroller = documentScrollerRef.current;

    if (!scroller) {
      return;
    }

    const remainingScroll = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
    setDocumentAtEnd(remainingScroll <= DOCUMENT_END_THRESHOLD_PX);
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

    targetNode.scrollIntoView?.({ block: 'start', behavior });
    window.requestAnimationFrame?.(updateDocumentEndState);
  }, [replaceHash, updateDocumentEndState]);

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

    setNavOpen(true);
    setExpandedArticleIds(new Set(visibleArticles.map(({ article }) => article.id)));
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
    const scroller = documentScrollerRef.current;

    if (!scroller || typeof window === 'undefined' || typeof window.IntersectionObserver !== 'function') {
      return undefined;
    }

    const nodes = visibleSectionIds
      .map((sectionId) => sectionRefs.current[sectionId])
      .filter(Boolean);

    if (!nodes.length) {
      updateDocumentEndState();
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
        root: scroller,
        rootMargin: '-12% 0px -68% 0px',
        threshold: [0.2, 0.4, 0.65],
      }
    );

    nodes.forEach((node) => observer.observe(node));
    updateDocumentEndState();

    return () => {
      observer.disconnect();
    };
  }, [updateDocumentEndState, visibleSectionIds]);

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

  function handleSelectArticle(articleId) {
    setExpandedArticleIds((current) => {
      const next = new Set(current);
      next.add(articleId);
      return next;
    });
    scrollToTarget(articleId);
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
        data-at-end={documentAtEnd ? 'true' : 'false'}
      >
        <aside className={styles.navRegion} aria-label="Wiki navigation region">
          <div className={styles.navRail}>
            <RailProgress
              visibleArticles={visibleArticles}
              activeSectionId={activeSectionId}
              onSelectArticle={handleSelectArticle}
            />
            <IconButton
              icon={navOpen ? appIcons.layout.back : appIcons.layout.menu}
              title={navOpen ? 'Hide wiki navigation' : 'Show wiki navigation'}
              aria-label={navOpen ? 'Hide wiki navigation' : 'Show wiki navigation'}
              aria-expanded={navOpen}
              onClick={() => setNavOpen((current) => !current)}
              variant="plain"
              surface="hover"
              className={styles.railToggleButton}
            />
          </div>

          {navOpen ? (
            <div className={styles.navPanel}>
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

                        {expanded ? (
                          <div className={styles.sectionLinks}>
                            <TapFeedbackButton
                              type="button"
                              className={styles.navArticleJump}
                              onClick={() => handleSelectArticle(article.id)}
                            >
                              Start of section
                            </TapFeedbackButton>
                            {sections.map((section) => (
                              <WikiNavButton
                                key={section.id}
                                secondary
                                active={activeSectionId === section.id}
                                onClick={() => scrollToTarget(section.id)}
                              >
                                <span className={styles.navSectionTitle}>{section.title}</span>
                              </WikiNavButton>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    );
                  })
                ) : (
                  <p className={styles.noResults}>No wiki sections match that search yet.</p>
                )}
              </nav>
            </div>
          ) : null}
        </aside>

        <div
          ref={documentScrollerRef}
          className={styles.documentScroller}
          onScroll={updateDocumentEndState}
        >
          <section className={styles.documentPane} aria-live="polite">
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
        </div>
      </section>
    </main>
  );
}
