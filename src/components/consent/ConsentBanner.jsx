import { useState } from 'react';

import Button from '../ui/Button';
import Card from '../ui/Card';
import { createTextStyle } from '../../styles/typography';
import useConsentPreferences from '../../lib/hooks/useConsentPreferences';
import ConsentPreferencesSheet from './ConsentPreferencesSheet';

export default function ConsentBanner() {
  const { hasDecision, acceptAll, rejectNonEssential } = useConsentPreferences();
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  if (hasDecision) {
    return null;
  }

  return (
    <>
      <div style={bannerWrapStyle} role="region" aria-label="Cookie consent banner">
        <Card padding="12px" style={bannerCardStyle}>
          <div style={bannerContentStyle}>
            <div style={copyBlockStyle}>
              <div style={titleStyle}>Your analytics choice is off by default</div>
              <p style={bodyStyle}>
                fitmacros only enables non-essential analytics after you choose. Necessary storage stays on so the web app can work reliably.
              </p>
            </div>
            <div style={actionsStyle}>
              <Button variant="ghost" onClick={() => setPreferencesOpen(true)}>Manage preferences</Button>
              <Button variant="secondary" onClick={rejectNonEssential}>Reject non-essential</Button>
              <Button onClick={acceptAll}>Accept all</Button>
            </div>
          </div>
        </Card>
      </div>

      <ConsentPreferencesSheet open={preferencesOpen} onClose={() => setPreferencesOpen(false)} />
    </>
  );
}

const bannerWrapStyle = {
  position: 'fixed',
  right: 0,
  bottom: 'max(12px, calc(env(safe-area-inset-bottom, 0px) + 12px))',
  left: 0,
  zIndex: 1180,
  padding: '0 12px',
  pointerEvents: 'none',
};

const bannerCardStyle = {
  width: 'min(100%, 760px)',
  margin: '0 auto',
  pointerEvents: 'auto',
  boxShadow: 'var(--shadow-md)',
};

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
};
