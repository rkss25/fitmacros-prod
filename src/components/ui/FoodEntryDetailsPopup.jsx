import { useState } from 'react';
import FoodIconBadge from './FoodIconBadge';
import LogInfoPopup from './LogInfoPopup';
import MacroSplitPreview from './MacroSplitPreview';
import styles from './FoodEntryDetailsPopup.module.css';

export default function FoodEntryDetailsPopup({
  title,
  category,
  foodIconId = '',
  foodImage = null,
  kcal,
  proteinG,
  carbsG,
  fatG,
  action = null,
  triggerClassName = '',
  anchorOffsetX = 0,
  children,
}) {
  const [open, setOpen] = useState(false);
  const macroForm = {
    proteinG,
    carbsG,
    fatG,
  };

  return (
    <LogInfoPopup
      open={open}
      onOpenChange={setOpen}
      title={title}
      hero={
        <FoodDetailHero
          category={category}
          foodIconId={foodIconId}
          foodImage={foodImage}
          title={title}
          action={action}
        />
      }
      detailSummary={
        <MacroSplitPreview
          form={macroForm}
          variant="details"
          kcal={Number(kcal || 0)}
        />
      }
      triggerClassName={triggerClassName}
      anchorOffsetX={anchorOffsetX}
    >
      {children}
    </LogInfoPopup>
  );
}

function FoodDetailHero({ category, foodIconId, foodImage, title, action = null }) {
  return (
    <div className={styles.foodDetailHero}>
      {action ? <div className={styles.foodDetailHeroAction}>{action}</div> : null}
      <FoodIconBadge foodIconId={foodIconId} foodImage={foodImage} category={category} label={title ? `${title} icon` : 'Food icon'} size="lg" className={styles.foodDetailHeroIcon} />
      <h3 className={styles.foodDetailTitle} title={title}>{title}</h3>
    </div>
  );
}
