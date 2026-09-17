import styles from './TodayMobileSummary.module.css';

function number(value) {
  return Math.round(Number(value || 0)).toLocaleString('en-US');
}

export default function TodayMobileSummary({ totals, target, remainingCalories, macroCards = [], pending, onAddFood }) {
  const energyGoal = Math.max(0, Number(target?.kcal || 0));
  const consumed = Math.max(0, Number(totals?.kcal || 0));
  const remaining = Number(remainingCalories || 0);
  const ready = !pending && energyGoal > 0;
  const macros = macroCards.filter((item) => item.key !== 'kcal');

  return (
    <section className={styles.summary} aria-label="Today's nutrition summary" aria-busy={pending} data-uiux-today-summary="true">
      <div className={styles.headingRow}>
        <span className={styles.eyebrow}>Daily summary</span>
        {onAddFood ? <button type="button" className={styles.addButton} onClick={onAddFood}>+ Add food</button> : null}
      </div>
      <div className={styles.energyRow}>
        <div className={styles.energyAmount}>
          <strong className={styles.number}>{pending ? '—' : number(consumed)}</strong>
          <span className={styles.unit}>of {ready ? number(energyGoal) : '—'} kcal</span>
        </div>
        <div className={styles.remaining}>
          <strong>{ready ? number(Math.abs(remaining)) : '—'}</strong>
          <span>{ready && remaining < 0 ? 'kcal over' : 'kcal left'}</span>
        </div>
      </div>
      <div className={styles.energyTrack} role={ready ? 'progressbar' : undefined} aria-label={ready ? 'Calorie goal progress' : undefined} aria-valuemin={ready ? 0 : undefined} aria-valuemax={ready ? energyGoal : undefined} aria-valuenow={ready ? Math.min(consumed, energyGoal) : undefined}>
        <span style={{ width: ready ? `${Math.min(100, (consumed / energyGoal) * 100)}%` : '0%' }} />
      </div>
      <div className={styles.macros} aria-label="Macro progress">
        {macros.map((macro) => {
          const goal = Math.max(0, Number(macro.target || 0));
          const current = Math.max(0, Number(macro.current || 0));
          const macroReady = ready && goal > 0;
          return (
            <div key={macro.key} className={styles.macro} style={{ '--macro-color': macro.color }}>
              <div className={styles.macroHeading}>
                <span className={styles.macroLabel}><i aria-hidden="true" />{macro.label}</span>
                <span className={styles.macroValue}>{pending ? '—' : number(current)} / {macroReady ? number(goal) : '—'}g</span>
              </div>
              <div className={styles.macroTrack} role={macroReady ? 'progressbar' : undefined} aria-label={macroReady ? `${macro.label} goal progress` : undefined} aria-valuemin={macroReady ? 0 : undefined} aria-valuemax={macroReady ? goal : undefined} aria-valuenow={macroReady ? Math.min(current, goal) : undefined}>
                <span style={{ width: macroReady ? `${Math.min(100, (current / goal) * 100)}%` : '0%' }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
