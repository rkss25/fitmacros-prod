import { useEffect, useMemo, useRef, useState } from 'react';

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

const WIKI_LABEL = 'fitmacros Wiki';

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

function articleMatchesQuery(article = {}, query = '') {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return true;
  }

  const searchableText = [
    article.title,
    article.category,
    article.summary,
    ...(article.keywords || []),
    ...(article.sections || []).map(sectionToSearchText),
  ].filter(Boolean).join(' ');

  return normalizeSearchText(searchableText).includes(normalizedQuery);
}

function getMatchingSections(article = {}, query = '') {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return article.sections || [];
  }

  return (article.sections || []).filter((section) => {
    const articleLevelText = [article.title, article.category, article.summary, ...(article.keywords || [])]
      .filter(Boolean)
      .join(' ');

    return normalizeSearchText(`${articleLevelText} ${sectionToSearchText(section)}`).includes(normalizedQuery);
  });
}

function getSearchResults(articles = [], query = '') {
  const normalizedQuery = normalizeSearchText(query);

  return articles
    .map((article) => ({
      article,
      sections: getMatchingSections(article, normalizedQuery),
    }))
    .filter(({ article, sections }) => articleMatchesQuery(article, normalizedQuery) || sections.length > 0);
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
      <section className={`${styles.accessCard} ${status === 'denied' ? styles.accessDenied : ''}`}>
        <div className={styles.accessIcon} aria-hidden="true">
          <appIcons.more.wiki size={18} strokeWidth={2.35} />
        </div>
        <div className={styles.accessCopy}>
          <p className={styles.eyebrow}>Admin only</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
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
        {(item.items || []).map((listItem) => (
          <li key={listItem}>{listItem}</li>
        ))}
      </ul>
    );
  }

  if (item.type === 'ordered-list') {
    return (
      <ol className={styles.listBlock}>
        {(item.items || []).map((listItem) => (
          <li key={listItem}>{listItem}</li>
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
              {(item.columns || []).map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(item.rows || []).map((row, rowIndex) => (
              <tr key={`${row.join('-')}-${rowIndex}`}>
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

function WikiArticle({ article, sectionRefs }) {
  return (
    <article className={styles.article} aria-labelledby={`${article.id}-title`}>
      <header className={styles.articleHeader}>
        <p className={styles.category}>{article.category}</p>
        <h2 id={`${article.id}-title`}>{article.title}</h2>
        <p>{article.summary}</p>
      </header>

      <div className={styles.sectionStack}>
        {(article.sections || []).map((section) => (
          <section
            key={section.id}
            id={section.id}
            ref={(node) => {
              if (node) {
                sectionRefs.current[section.id] = node;
              }
            }}
            className={styles.docSection}
          >
            <h3>{section.title}</h3>
            {(section.body || []).map((item, index) => (
              <ArticleBodyItem key={`${section.id}-${item.type}-${index}`} item={item} />
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}

function WikiNavResultButton({ article, section, active, onClick }) {
  const label = section ? section.title : article.title;

  return (
    <TapFeedbackButton
      type="button"
      className={styles.navResult}
      data-active={active ? 'true' : 'false'}
      aria-current={active ? 'true' : undefined}
      onClick={onClick}
    >
      <span>{label}</span>
      <small>{section ? article.title : article.summary}</small>
    </TapFeedbackButton>
  );
}

export default function FitmacrosWikiScreen() {
  const adminClaims = useAdminClaims();
  const adminClaimsStatus = useAdminClaimsStatus();
  const [navOpen, setNavOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [selectedArticleId, setSelectedArticleId] = useState(wikiArticles[0]?.id || '');
  const [selectedSectionId, setSelectedSectionId] = useState(wikiArticles[0]?.sections?.[0]?.id || '');
  const sectionRefs = useRef({});

  const searchResults = useMemo(() => getSearchResults(wikiArticles, query), [query]);
  const selectedArticle = wikiArticles.find((article) => article.id === selectedArticleId) || wikiArticles[0];
  const visibleResultCount = searchResults.reduce((count, result) => {
    if (!normalizeSearchText(query)) return count + 1;
    return count + Math.max(1, result.sections.length);
  }, 0);

  useEffect(() => {
    const normalizedQuery = normalizeSearchText(query);
    if (!normalizedQuery || !searchResults.length) {
      return;
    }

    const selectedStillVisible = searchResults.some(({ article, sections }) => {
      if (article.id !== selectedArticleId) return false;
      if (!selectedSectionId) return true;
      return !sections.length || sections.some((section) => section.id === selectedSectionId);
    });

    if (selectedStillVisible) {
      return;
    }

    const nextArticle = searchResults[0].article;
    const nextSection = searchResults[0].sections[0] || nextArticle.sections?.[0] || null;
    setSelectedArticleId(nextArticle.id);
    setSelectedSectionId(nextSection?.id || '');
  }, [query, searchResults, selectedArticleId, selectedSectionId]);

  useEffect(() => {
    if (!selectedSectionId) {
      return;
    }

    const sectionNode = sectionRefs.current[selectedSectionId];
    sectionNode?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }, [selectedArticleId, selectedSectionId]);

  function handleSelect(articleId, sectionId = '') {
    const article = wikiArticles.find((item) => item.id === articleId) || wikiArticles[0];
    const firstSectionId = article?.sections?.[0]?.id || '';
    setSelectedArticleId(article?.id || '');
    setSelectedSectionId(sectionId || firstSectionId);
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
        description="fitmacros Wiki is limited to admin accounts with server-issued custom claims."
        status="denied"
      />
    );
  }

  return (
    <main className={styles.screen} aria-label={WIKI_LABEL}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <p className={styles.eyebrow}>Admin documentation</p>
          <h1>fitmacros Wiki</h1>
          <p>
            Internal product, technical, and operational documentation. This first pass keeps the wiki static, searchable, and admin-only.
          </p>
        </div>
        <IconButton
          icon={navOpen ? appIcons.controls.collapse : appIcons.layout.menu}
          title={navOpen ? 'Hide wiki navigation' : 'Show wiki navigation'}
          aria-label={navOpen ? 'Hide wiki navigation' : 'Show wiki navigation'}
          aria-expanded={navOpen}
          onClick={() => setNavOpen((current) => !current)}
          variant="bordered"
          className={styles.navToggleIcon}
        />
      </header>

      <div className={styles.layout} data-nav-open={navOpen ? 'true' : 'false'}>
        {navOpen ? (
          <aside className={styles.navPane} aria-label="Wiki navigation">
            <div className={styles.navHeader}>
              <div>
                <h2>Navigation</h2>
                <p>{visibleResultCount} result{visibleResultCount === 1 ? '' : 's'}</p>
              </div>
              <Button type="button" variant="secondary" size="small" onClick={() => setNavOpen(false)}>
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
              {searchResults.length ? (
                searchResults.map(({ article, sections }) => {
                  const sectionResults = normalizeSearchText(query)
                    ? (sections.length ? sections : article.sections?.slice(0, 1) || [])
                    : article.sections || [];

                  return (
                    <div key={article.id} className={styles.navGroup}>
                      <WikiNavResultButton
                        article={article}
                        active={selectedArticleId === article.id && !selectedSectionId}
                        onClick={() => handleSelect(article.id, article.sections?.[0]?.id)}
                      />
                      <div className={styles.sectionLinks}>
                        {sectionResults.map((section) => (
                          <WikiNavResultButton
                            key={section.id}
                            article={article}
                            section={section}
                            active={selectedArticleId === article.id && selectedSectionId === section.id}
                            onClick={() => handleSelect(article.id, section.id)}
                          />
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
        ) : (
          <Button type="button" variant="secondary" size="small" className={styles.showNavButton} onClick={() => setNavOpen(true)}>
            Show navigation
          </Button>
        )}

        <section className={styles.contentPane} aria-live="polite">
          {selectedArticle ? (
            <WikiArticle article={selectedArticle} sectionRefs={sectionRefs} />
          ) : (
            <div className={styles.emptyContent}>No wiki article is selected.</div>
          )}
        </section>
      </div>
    </main>
  );
}
