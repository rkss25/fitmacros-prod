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

function buildSectionLink(sectionId) {
  if (typeof window === 'undefined') {
    return `#${sectionId}`;
  }

  const nextUrl = new URL(window.location.href);
  nextUrl.hash = sectionId;
  return nextUrl.toString();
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

  if (item.type === 'code') {
    return <pre className={styles.codeBlock}><code>{item.text}</code></pre>;
  }

  return <p>{item.text}</p>;
}

function WikiSection({ article, section, onCopyLink, copiedSectionId, sectionRef }) {
  return (
    <section
      id={section.id}
      ref={sectionRef}
      className={styles.docSection}
      aria-labelledby={`${section.id}-title`}
    >
      <div className={styles.sectionHeader}>
        <div className={styles.sectionHeadingBlock}>
          <p className={styles.sectionEyebrow}>{article.title}</p>
          <h3 id={`${section.id}-title`}>{section.title}</h3>
        </div>
        <Button
          type="button"
          variant="plain"
          size="small"
          className={styles.copyLinkButton}
          onClick={() => onCopyLink(section.id)}
        >
          {copiedSectionId === section.id ? 'Copied' : 'Copy link'}
        </Button>
      </div>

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
  onCopyLink,
  copiedSectionId,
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
        <p className={styles.category}>{String(articleIndex + 1).padStart(2, '0')} · {article.category}</p>
        <h2 id={`${article.id}-title`}>{article.title}</h2>
        <p>{article.summary}</p>
      </header>

      <div className={styles.sectionStack}>
        {sections.map((section) => (
          <WikiSection
            key={section.id}
            article={article}
            section={section}
            onCopyLink={onCopyLink}
            copiedSectionId={copiedSectionId}
            sectionRef={registerSectionRef(section.id)}
          />
        ))}
      </div>
    </article>
  );
}

function WikiNavButton({ children, active, secondary = false, onClick }) {
  return (
    <TapFeedbackButton
      type="button"
      className={`${styles.navButton} ${secondary ? styles.navButtonSecondary : ''}`}
      data-active={active ? 'true' : 'false'}
      aria-current={active ? 'location' : undefined}
      onClick={onClick}
    >
      {children}
    </TapFeedbackButton>
  );
}

export default function FitmacrosWikiScreen() {
  const adminClaims = useAdminClaims();
  const adminClaimsStatus = useAdminClaimsStatus();
  const [navOpen, setNavOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [activeSectionId, setActiveSectionId] = useState(getFirstSectionId(wikiArticles[0] || {}));
  const [copiedSectionId, setCopiedSectionId] = useState('');
  const articleRefs = useRef({});
  const sectionRefs = useRef({});
  const copyResetTimerRef = useRef(null);

  const visibleArticles = useMemo(() => getVisibleWikiArticles(wikiArticles, query), [query]);
  const visibleSectionIds = useMemo(
    () => visibleArticles.flatMap(({ sections }) => sections.map((section) => section.id)),
    [visibleArticles]
  );
  const visibleSectionCount = visibleSectionIds.length;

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
  }, [replaceHash]);

  useEffect(() => {
    return () => {
      if (copyResetTimerRef.current && typeof window !== 'undefined') {
        window.clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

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

    const nodes = visibleSectionIds
      .map((sectionId) => sectionRefs.current[sectionId])
      .filter(Boolean);

    if (!nodes.length) {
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
        root: null,
        rootMargin: '-18% 0px -62% 0px',
        threshold: [0.2, 0.4, 0.65],
      }
    );

    nodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
    };
  }, [visibleSectionIds]);

  async function handleCopySectionLink(sectionId) {
    const nextLink = buildSectionLink(sectionId);

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(nextLink);
      }
      replaceHash(sectionId);
      setCopiedSectionId(sectionId);
      if (copyResetTimerRef.current && typeof window !== 'undefined') {
        window.clearTimeout(copyResetTimerRef.current);
      }
      if (typeof window !== 'undefined') {
        copyResetTimerRef.current = window.setTimeout(() => {
          setCopiedSectionId('');
        }, 1800);
      }
    } catch {
      replaceHash(sectionId);
      setCopiedSectionId(sectionId);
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
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Admin documentation</p>
          <h1>Wiki</h1>
          <p>
            Internal fitmacros product, technical, and operational documentation. This version keeps the wiki
            admin-only, searchable, deep-linkable, and written from code-verified implementation notes.
          </p>
        </div>
        <div className={styles.headerActions}>
          {!navOpen ? (
            <Button type="button" variant="secondary" size="small" onClick={() => setNavOpen(true)}>
              Show contents
            </Button>
          ) : null}
          <IconButton
            icon={navOpen ? appIcons.controls.collapse : appIcons.layout.menu}
            title={navOpen ? 'Hide wiki navigation' : 'Show wiki navigation'}
            aria-label={navOpen ? 'Hide wiki navigation' : 'Show wiki navigation'}
            aria-expanded={navOpen}
            onClick={() => setNavOpen((current) => !current)}
            variant="bordered"
            className={styles.navToggleButton}
          />
        </div>
      </header>

      <div className={styles.layout} data-nav-open={navOpen ? 'true' : 'false'}>
        {navOpen ? (
          <aside className={styles.navPane} aria-label="Wiki navigation">
            <div className={styles.navHeader}>
              <div>
                <h2>Contents</h2>
                <p>{visibleSectionCount} section{visibleSectionCount === 1 ? '' : 's'}</p>
              </div>
              <Button type="button" variant="plain" size="small" className={styles.navHideButton} onClick={() => setNavOpen(false)}>
                Hide
              </Button>
            </div>

            <SearchField
              id="fitmacros-wiki-search"
              value={query}
              onChange={setQuery}
              onClear={() => setQuery('')}
              placeholder="Search wiki"
              ariaLabel="Search wiki"
              className={styles.searchField}
            />

            <nav className={styles.navResults} aria-label="Wiki sections">
              {visibleArticles.length ? (
                visibleArticles.map(({ article, sections }, articleIndex) => {
                  const articleOwnsActiveSection = sections.some((section) => section.id === activeSectionId);

                  return (
                    <div key={article.id} className={styles.navGroup}>
                      <WikiNavButton
                        active={articleOwnsActiveSection}
                        onClick={() => scrollToTarget(article.id)}
                      >
                        <span className={styles.navArticleIndex}>{String(articleIndex + 1).padStart(2, '0')}</span>
                        <span className={styles.navArticleCopy}>
                          <span className={styles.navArticleTitle}>{article.title}</span>
                          <small>{article.summary}</small>
                        </span>
                      </WikiNavButton>

                      <div className={styles.sectionLinks}>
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
                    </div>
                  );
                })
              ) : (
                <p className={styles.noResults}>No wiki sections match that search yet.</p>
              )}
            </nav>
          </aside>
        ) : null}

        <section className={styles.documentPane} aria-live="polite">
          <div className={styles.documentIntro}>
            <p className={styles.documentIntroLabel}>How to use this page</p>
            <p>
              Browse by the left contents column, search across headings and section text, or copy a deep link from any
              section heading. The page is designed as one continuous document so you can keep scrolling naturally.
            </p>
          </div>

          {visibleArticles.length ? (
            visibleArticles.map(({ article, sections }, articleIndex) => (
              <WikiArticle
                key={article.id}
                article={article}
                articleIndex={articleIndex}
                sections={sections}
                onCopyLink={handleCopySectionLink}
                copiedSectionId={copiedSectionId}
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
    </main>
  );
}
