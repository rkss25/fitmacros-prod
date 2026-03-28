import { Bell, Crown } from 'lucide-react';

import RoundIconButton from '../ui/RoundIconButton';
import { typography } from '../../styles/typography';
import { useSetActiveTabAction } from '../../stores/uiStore.selectors';

export default function TopNav({ hidden = false }) {
  const setActiveTab = useSetActiveTabAction();

  if (hidden) {
    return null;
  }

  return (
    <header className="fitmacros-top-nav" style={fixedHeaderStyle}>
      <div style={headerInnerStyle}>
        <div style={brandWrapStyle}>
          <div style={brandTitleStyle}>fitmacros</div>
        </div>

        <div style={centerWrapStyle}>
          <button
            type="button"
            onClick={() => setActiveTab('premium')}
            data-no-press="true"
            style={premiumButtonStyle}
            title="Go Premium"
            aria-label="Go Premium"
          >
            <span style={premiumButtonIconStyle}>
              <Crown size={13} strokeWidth={2.3} />
            </span>
            <span style={premiumButtonLabelStyle}>Go Premium</span>
          </button>
        </div>

        <div style={rightWrapStyle}>
          <RoundIconButton
            icon={Bell}
            onClick={() => setActiveTab('notifications')}
            title="Notifications"
            size={18}
            strokeWidth={2.2}
            noPressEffect
            variant="plain"
          />
        </div>
      </div>
    </header>
  );
}

const fixedHeaderStyle = {
  transition: 'transform 180ms ease, opacity 180ms ease',
  position: 'relative',
  height: 'var(--header-offset-height)',
  paddingTop: 'var(--safe-area-top)',
  background: 'color-mix(in srgb, var(--chrome-surface) 92%, transparent)',
  backdropFilter: 'blur(18px)',
  WebkitBackdropFilter: 'blur(18px)',
  borderBottom: '1px solid var(--border-strong)',
  zIndex: 30,
};

const headerInnerStyle = {
  maxWidth: 'var(--content-max-width)',
  height: '100%',
  margin: '0 auto',
  padding:
    '0 max(12px, var(--safe-area-right)) 0 max(12px, var(--safe-area-left))',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
  alignItems: 'center',
  gap: 8,
  boxSizing: 'border-box',
  minWidth: 0,
};

const brandWrapStyle = {
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
};

const brandTitleStyle = {
  ...typography.displayCompact,
  fontSize: 'clamp(1rem, 3vw, var(--type-size-title-lg))',
  textTransform: 'lowercase',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const centerWrapStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 0,
};

const premiumButtonStyle = {
  minHeight: 34,
  padding: '0 12px 0 10px',
  borderRadius: '999px',
  border: '1px solid rgba(201, 146, 23, 0.32)',
  background:
    'linear-gradient(135deg, rgba(255, 245, 200, 0.95) 0%, rgba(245, 214, 122, 0.9) 42%, rgba(211, 154, 22, 0.92) 100%)',
  color: '#553500',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 7,
  cursor: 'pointer',
  boxShadow:
    '0 8px 18px rgba(201, 146, 23, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.42)',
  whiteSpace: 'nowrap',
  maxWidth: '100%',
};

const premiumButtonIconStyle = {
  width: 18,
  height: 18,
  borderRadius: 999,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'rgba(255, 255, 255, 0.38)',
  flexShrink: 0,
};

const premiumButtonLabelStyle = {
  ...typography.button,
  fontWeight: 'var(--font-weight-bold)',
  color: '#553500',
  letterSpacing: '-0.01em',
};

const rightWrapStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  minWidth: 0,
};
