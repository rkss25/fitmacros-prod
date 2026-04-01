import { useState } from 'react';

import Button from '../ui/Button';
import BottomComposer from '../ui/BottomComposer';
import { createTextStyle } from '../../styles/typography';
import useConsentPreferences from '../../lib/hooks/useConsentPreferences';
import { useAuthUser } from '../../stores/authStore.selectors';
import ConsentPreferencesSheet from './ConsentPreferencesSheet';

export default function ConsentBanner() {
  const { hasDecision, acceptAll, rejectNonEssential } = useConsentPreferences();
  const user = useAuthUser();
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  if (!user || hasDecision) {
    return null;
  }

  return (
    <>
      <BottomComposer
        open
        onClose={() => {}}
        title="Cookie preferences"
        subtitle="Choose which non-essential technologies fitmacros may use on this device."
        variant="compact"
        width="760px"
        zIndex={1180}
        showCloseButton={false}
        footer={
          <div style={actionsStyle}>
            <Button variant="compactUtility" onClick={() => setPreferencesOpen(true)}>
              Manage
            </Button>
            <Button variant="compactUtility" onClick={rejectNonEssential}>
              Reject
            </Button>
            <Button variant="compactUtility" onClick={acceptAll}>
              Accept
            </Button>
          </div>
        }
      >
        <div style={bannerContentStyle} role="region" aria-label="Cookie consent banner">
          <div style={copyBlockStyle}>
            <div style={titleStyle}>Your analytics choice is off by default</div>
            <p style={bodyStyle}>
              fitmacros only enables non-essential analytics after you choose. Necessary storage stays on so the web app can work reliably.
            </p>
          </div>
        </div>
      </BottomComposer>

      <ConsentPreferencesSheet open={preferencesOpen} onClose={() => setPreferencesOpen(false)} />
    </>
  );
}

const bannerContentStyle = {
  display: 'grid',
  gap: 12,
};

const copyBlockStyle = {
  display: 'grid',
  gap: 4,
};

const titleStyle = createTextStyle('cardTitle', {
  margin: 0,
});

const bodyStyle = createTextStyle('cardBody', {
  margin: 0,
  color: 'var(--text-muted-ui)',
});

const actionsStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  justifyContent: 'flex-end',
  alignItems: 'center',
};
