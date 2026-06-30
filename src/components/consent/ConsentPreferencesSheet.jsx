import { useEffect, useMemo, useState } from 'react';

import BottomComposer from '../ui/BottomComposer';
import { CheckboxEntryControl } from '../ui/SharedFormControls';
import Button from '../ui/Button';
import useConsentPreferences from '../../lib/hooks/useConsentPreferences';
import styles from './ConsentPreferencesSheet.module.css';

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
      width="460px"
      footer={
        <div className={styles.footerActions}>
          <Button variant="bordered" onClick={handleSave} size="small" shape="rounded">Save</Button>
        </div>
      }
    >
      <div className={styles.sheetContent}>
        <div className={styles.statusLine} aria-live="polite">{consentUpdatedLabel}</div>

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
    <label className={[styles.row, disabled ? styles.rowDisabled : ''].filter(Boolean).join(' ')}>
      <span className={styles.copy}>
        <span className={styles.rowTitle}>{title}</span>
        <span className={styles.rowDescription}>{description}</span>
      </span>
      <span className={styles.toggleWrap}>
        <CheckboxEntryControl
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          ariaLabel={`${title} consent`}
          className={styles.checkbox}
        />
      </span>
    </label>
  );
}
