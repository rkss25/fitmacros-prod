import { useState } from 'react';

import PremiumPaywallPlaceholder from './PremiumPaywallPlaceholder';
import UpgradeInlinePrompt from './UpgradeInlinePrompt';

export default function PremiumAccessHandoff({
  featureKey,
  access,
  promptTitle,
  promptDescription,
  buttonLabel = 'See premium',
  previewTitle = 'Premium billing flow still needs to be connected',
  previewDescription = 'This screen uses a stable inline placeholder instead of a browser alert. When the billing flow is ready, this handoff can be replaced without changing the surrounding layout.',
  previewPoints = [],
  previewPrimaryLabel = 'Close preview',
  previewSecondaryLabel = 'Stay on free plan',
}) {
  const [showPreview, setShowPreview] = useState(false);

  function handleOpenPreview() {
    setShowPreview(true);
  }

  function handleClosePreview() {
    setShowPreview(false);
  }

  return (
    <div style={stackStyle}>
      <UpgradeInlinePrompt
        featureKey={featureKey}
        access={access}
        title={promptTitle}
        description={promptDescription}
        buttonLabel={buttonLabel}
        onUpgrade={handleOpenPreview}
      />

      {showPreview ? (
        <PremiumPaywallPlaceholder
          title={previewTitle}
          description={previewDescription}
          points={previewPoints}
          primaryLabel={previewPrimaryLabel}
          secondaryLabel={previewSecondaryLabel}
          onPrimary={handleClosePreview}
          onSecondary={handleClosePreview}
        />
      ) : null}
    </div>
  );
}

const stackStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};
