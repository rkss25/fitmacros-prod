import { useEffect, useMemo, useState } from 'react';

import BottomComposer from '../ui/BottomComposer';
import Button from '../ui/Button';
import { createTextStyle } from '../../styles/typography';
import useConsentPreferences from '../../lib/hooks/useConsentPreferences';

export default function ConsentPreferencesSheet({ open = false, onClose }) {
  const { consent, savePreferences } = useConsentPreferences();
  const safeConsent = useMemo(
    () => ({
      analytics: Boolean(consent?.analytics),
      marketing: Boolean(consent?.marketing),
      updatedAt: consent?.updatedAt ?? null,
    }),
    [consent]
  );
  const [analyticsEnabled, setAnalyticsEnabled] = useState(Boolean(safeConsent.analytics));
  const [marketingEnabled, setMarketingEnabled] = useState(Boolean(safeConsent.marketing));

  useEffect(() => {
    if (!open) {
      return;
    }

    setAnalyticsEnabled(Boolean(safeConsent.analytics));
    setMarketingEnabled(Boolean(safeConsent.marketing));
  }, [open, safeConsent.analytics, safeConsent.marketing]);

  const consentUpdatedLabel = useMemo(() => {
    if (!safeConsent.updatedAt) {
      return 'No saved choice yet';
    }

    try {
      return `Saved ${new Date(safeConsent.updatedAt).toLocaleString()}`;
    } catch {
      return 'Saved recently';
    }
  }, [safeConsent.updatedAt]);

  function handleSave() {
    savePreferences({
      analytics: analyticsEnabled,
      marketing: marketingEnabled,
    });
    onClose?.();
  }

  return (
    <BottomComposer
      open={open}
      onClose={onClose}
      title="Cookie preferences"
      subtitle="Choose which non-essential analytics and advertising technologies fitmacros may use on this device."
      variant="config"
      width="520px"
      footer={
        <div style={footerActionsStyle}>
          <Button variant="compactUtility" onClick={handleSave}>Save</Button>
        </div>
      }
    >
      <div style={sheetContentStyle}>
        <div style={statusLineStyle} aria-live="polite">{consentUpdatedLabel}</div>

        <ConsentRow
          title="Necessary"
          description="Always enabled. Required for authentication continuity, core app operation, and saved interface state."
          checked
          disabled
        />

        <ConsentRow
          title="Analytics"
          description="Helps us measure product usage, route activity, and feature engagement to improve fitmacros responsibly."
          checked={analyticsEnabled}
          onChange={(event) => setAnalyticsEnabled(event.target.checked)}
        />

        <ConsentRow
          title="Marketing"
          description="Controls optional advertising and future campaign technologies. Sponsored placements stay blocked unless you explicitly allow this category."
          checked={marketingEnabled}
          onChange={(event) => setMarketingEnabled(event.target.checked)}
        />
      </div>
    </BottomComposer>
  );
}

function ConsentRow({
  title,
  description,
  checked,
  disabled = false,
  onChange,
}) {
  return (
    <label style={{ ...rowStyle, ...(disabled ? disabledRowStyle : null) }}>
      <span style={copyStyle}>
        <span style={rowTitleStyle}>{title}</span>
        <span style={rowDescriptionStyle}>{description}</span>
      </span>
      <span style={toggleWrapStyle}>
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          aria-label={`${title} consent`}
          style={checkboxStyle}
        />
      </span>
    </label>
  );
}

const sheetContentStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

const statusLineStyle = createTextStyle('uiMeta', {
  color: 'var(--text-muted-ui)',
  margin: 0,
});

const rowStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  gap: '14px',
  alignItems: 'center',
  padding: '12px 0',
  borderBottom: '1px solid var(--divider)',
};

const disabledRowStyle = {
  opacity: 0.86,
};

const copyStyle = {
  display: 'grid',
  gap: 4,
};

const rowTitleStyle = createTextStyle('cardTitle', {
  margin: 0,
});

const rowDescriptionStyle = createTextStyle('cardBody', {
  margin: 0,
  color: 'var(--text-muted-ui)',
});

const toggleWrapStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const checkboxStyle = {
  width: 18,
  height: 18,
  accentColor: 'var(--accent)',
  cursor: 'pointer',
};

const footerActionsStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  justifyContent: 'flex-end',
  alignItems: 'center',
};
