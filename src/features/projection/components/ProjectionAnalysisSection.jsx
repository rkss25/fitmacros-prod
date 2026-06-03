import styles from './ProjectionAnalysisSection.module.css';

export default function ProjectionAnalysisSection({ insights = [], scenario = {}, metrics = {} }) {
  const analysisItems = normalizeProjectionInsights(insights, { scenario, metrics });

  if (analysisItems.length === 0) {
    return (
      <section className={styles.section} aria-label="Projection analysis">
        <div className={styles.empty}>
          <div className={styles.emptyTitle}>No projection read yet</div>
          <div className={styles.emptyDescription}>
            Adjust the configuration to generate a clearer read on timeline, macro support, and risk.
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.section} aria-label="Projection analysis">
      <div className={styles.group}>
        {analysisItems.map((item) => (
          <article key={item.id} className={styles.card} data-tone={item.tone}>
            <div className={styles.titleRow}>
              {item.title ? <h3 className={styles.title}>{item.title}</h3> : null}
              {item.statusLabel ? (
                <span className={styles.status} data-tone={item.tone}>
                  {item.statusLabel}
                </span>
              ) : null}
            </div>
            {item.description ? <p className={styles.description}>{item.description}</p> : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function normalizeProjectionInsights(insights, context) {
  if (!Array.isArray(insights)) {
    return [];
  }

  return insights
    .filter(Boolean)
    .map((insight, index) => ({
      id: insight.id || `projection-analysis-${index}`,
      title: getInsightTitle(insight, index, context),
      description: insight.description || insight.body || '',
      tone: normalizeTone(insight.tone),
      statusLabel: insight.statusLabel || getStatusLabel(insight.tone),
    }))
    .filter((insight) => insight.title || insight.description);
}

function getInsightTitle(insight, index, { scenario, metrics }) {
  const title = String(insight.title || '').trim();

  if (title && title.toLowerCase() !== 'scenario read') {
    return title;
  }

  if (index === 0) {
    return getPrimaryReadTitle({ scenario, metrics, tone: insight.tone });
  }

  return title || 'Projection read';
}

function getPrimaryReadTitle({ scenario = {}, metrics = {}, tone = '' }) {
  const goal = String(scenario.goal || '').toLowerCase();
  const toneLabel = String(tone || '').toLowerCase();

  if (metrics.targetLikelyReached) {
    if (goal === 'gain') return 'Gain path looks reachable';
    if (goal === 'maintain') return 'Maintenance path looks steady';
    return 'Cut path looks reachable';
  }

  if (toneLabel === 'warning' || toneLabel === 'danger') {
    if (goal === 'gain') return 'Gain path needs review';
    if (goal === 'maintain') return 'Maintenance path needs review';
    return 'Cut path needs review';
  }

  if (goal === 'gain') return 'Gain trajectory';
  if (goal === 'maintain') return 'Maintenance trajectory';
  return 'Cut trajectory';
}

function normalizeTone(tone) {
  if (tone === 'success') return 'positive';
  if (tone === 'warning') return 'warning';
  if (tone === 'danger') return 'warning';
  if (tone === 'default') return 'info';
  return tone || 'info';
}

function getStatusLabel(tone) {
  if (tone === 'success') return 'On track';
  if (tone === 'warning' || tone === 'danger') return 'Review';
  return 'Info';
}
