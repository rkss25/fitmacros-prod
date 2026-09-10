import { useMemo } from 'react';

import { getUpgradePromptCopy } from '../../domain/features';
import { usePremiumGateState } from '../../stores/billingStore.selectors';
import { useProtectedNavigation } from '../../navigation/protected/ProtectedNavigationContext';
import Button from '../ui/Button';
import Card from '../ui/Card';
import usePremiumPrompt from './usePremiumPrompt';
import styles from './PremiumFeatureGate.module.css';

export default function PremiumFeatureGate({
  children,
  featureKey,
  source = 'premium-gate',
  fallbackTab = 'dashboard',
  title = '',
  description = '',
}) {
  const gate = usePremiumGateState(featureKey);
  const { navigateToTab } = useProtectedNavigation();
  const { openPremiumPrompt } = usePremiumPrompt(source);

  const copy = useMemo(() => getUpgradePromptCopy(featureKey), [featureKey]);
  const resolvedTitle = title || copy.title || gate.title || 'Premium Feature';
  const resolvedDescription =
    description ||
    copy.description ||
    gate.description ||
    'This feature is available for Premium users.';

  if (gate.allowed) {
    return children;
  }

  if (gate.pending) {
    return (
      <div className={styles.lockedShell} aria-live="polite">
        <Card variant="subtle" className={styles.card} padding="18px">
          <div className={styles.eyebrow}>Premium</div>
          <h2 className={styles.title}>Checking access…</h2>
          <p className={styles.description}>We’re confirming your Premium status.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.lockedShell}>
      <Card variant="subtle" className={styles.card} padding="18px">
        <div className={styles.eyebrow}>Premium</div>
        <h2 className={styles.title}>{resolvedTitle}</h2>
        <p className={styles.description}>{resolvedDescription}</p>
        <div className={styles.actions}>
          <Button
            variant="bordered"
            onClick={() => navigateToTab(fallbackTab)}
            noPressEffect
          >
            Not now
          </Button>
          <Button
            variant="premium"
            onClick={() => openPremiumPrompt(featureKey, {
              title: resolvedTitle,
              description: resolvedDescription,
            })}
            noPressEffect
          >
            View Plans
          </Button>
        </div>
      </Card>
    </div>
  );
}
