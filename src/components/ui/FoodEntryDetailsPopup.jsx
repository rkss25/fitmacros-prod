import { useMemo, useState } from 'react';
import { formatNumber } from '../../lib/utils/format';
import FoodIconBadge from './FoodIconBadge';
import LogInfoPopup from './LogInfoPopup';
import styles from './FoodEntryDetailsPopup.module.css';

export default function FoodEntryDetailsPopup({
  title,
  category,
  foodIconId = '',
  kcal,
  proteinG,
  carbsG,
  fatG,
  action = null,
  children,
}) {
  const [open, setOpen] = useState(false);
  const detailItems = useMemo(
    () => buildMacroDetailItems({ proteinG, carbsG, fatG }),
    [proteinG, carbsG, fatG]
  );

  return (
    <LogInfoPopup
      open={open}
      onOpenChange={setOpen}
      title={title}
      hero={
        <FoodDetailHero
          category={category}
          foodIconId={foodIconId}
          title={title}
          action={action}
        />
      }
      detailSummary={<FoodDetailSummary kcal={kcal} items={detailItems} />}
    >
      {children}
    </LogInfoPopup>
  );
}

function FoodDetailHero({ category, foodIconId, title, action = null }) {
  return (
    <div className={styles.foodDetailHero}>
      {action ? <div className={styles.foodDetailHeroAction}>{action}</div> : null}
      <FoodIconBadge foodIconId={foodIconId} category={category} label={title ? `${title} icon` : 'Food icon'} size="lg" className={styles.foodDetailHeroIcon} />
      <h3 className={styles.foodDetailTitle} title={title}>{title}</h3>
    </div>
  );
}

function FoodDetailSummary({ kcal, items }) {
  return (
    <div className={styles.foodDetailSummary}>
      <MacroDonut kcal={kcal} items={items} />
      <div className={styles.foodDetailMetricList}>
        {items.map((item) => (
          <div key={item.key} className={styles.foodDetailMetricRow}>
            <div className={styles.foodDetailMetricLabelWrap}>
              <span className={styles.foodDetailMetricDot} style={{ '--food-detail-metric-color': item.color }} aria-hidden="true" />
              <span className={styles.foodDetailMetricLabel}>{item.label}</span>
            </div>
            <span className={styles.foodDetailMetricValue}>{formatNumber(item.grams)} ({formatPercentage(item.share)})</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function MacroDonut({ kcal, items }) {
  const gradient = buildMacroDonutGradient(items);
  return (
    <div className={styles.foodDetailDonutWrap}>
      <div className={styles.foodDetailDonut} style={{ '--food-detail-donut-gradient': gradient }}>
        <div className={styles.foodDetailDonutCenter}>
          <span className={styles.foodDetailDonutValue}>{formatNumber(kcal)}</span>
          <span className={styles.foodDetailDonutUnit}>kcal</span>
        </div>
      </div>
    </div>
  );
}

function buildMacroDetailItems({ proteinG, carbsG, fatG }) {
  const safeCarbs = Number(carbsG || 0);
  const safeProtein = Number(proteinG || 0);
  const safeFat = Number(fatG || 0);
  const rawItems = [
    { key: 'protein', label: 'Protein', grams: safeProtein, calories: safeProtein * 4, color: 'var(--macro-protein)' },
    { key: 'carbs', label: 'Carbs', grams: safeCarbs, calories: safeCarbs * 4, color: 'var(--macro-carbs)' },
    { key: 'fat', label: 'Fats', grams: safeFat, calories: safeFat * 9, color: 'var(--macro-fat)' },
  ];
  const totalCalories = rawItems.reduce((sum, item) => sum + item.calories, 0);
  return rawItems.map((item) => ({ ...item, share: totalCalories > 0 ? (item.calories / totalCalories) * 100 : 0 }));
}

function buildMacroDonutGradient(items) {
  const filledItems = items.filter((item) => item.share > 0);
  if (!filledItems.length) return 'conic-gradient(var(--today-food-entry-surface, color-mix(in srgb, var(--surface-alt) 86%, var(--surface-elevated))) 0 100%)';
  let current = 0;
  const segments = [];
  filledItems.forEach((item, index) => {
    const next = index === filledItems.length - 1 ? 100 : current + item.share;
    segments.push(`${item.color} ${current}% ${next}%`);
    current = next;
  });
  return `conic-gradient(${segments.join(', ')})`;
}

function formatPercentage(value) {
  const safeValue = Number(value || 0);
  return `${safeValue.toFixed(1)}%`;
}
