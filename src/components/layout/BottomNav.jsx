import { typography } from '../../styles/typography';
import {
  useActiveTab,
  useSetActiveTabAction,
} from '../../stores/uiStore.selectors';
import { appTabs } from '../../app/navigation';

export default function BottomNav({ hidden = false }) {
  const activeTab = useActiveTab();
  const setActiveTab = useSetActiveTabAction();

  function handleTab(tabKey) {
    if (tabKey === activeTab) {
      return;
    }

    setActiveTab(tabKey);
  }

  if (hidden) {
    return null;
  }

  return (
    <nav className="fitmacros-bottom-nav" style={shellStyle} aria-label="Bottom navigation">
      <div style={innerStyle}>
        {appTabs.map((tab) => {
          const active = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleTab(tab.key)}
              data-no-press="true"
              style={{
                ...navItemStyle,
                ...(active ? navItemActiveStyle : null),
              }}
              aria-current={active ? 'page' : undefined}
              title={tab.label}
            >
              <tab.icon size={18} strokeWidth={2.15} />
              <span style={active ? navLabelActiveStyle : navLabelStyle}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

const shellStyle = {
  transition: 'transform 180ms ease, opacity 180ms ease',
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: 0,
  height: 'var(--bottom-nav-total-height)',
  paddingBottom: 'var(--safe-area-bottom)',
  background: 'color-mix(in srgb, var(--chrome-surface) 92%, transparent)',
  backdropFilter: 'blur(20px)',
  WebkitBackdropFilter: 'blur(20px)',
  borderTop: '1px solid var(--border-strong)',
  zIndex: 40,
};

const innerStyle = {
  maxWidth: 'var(--content-max-width)',
  height: 'var(--bottom-nav-height)',
  margin: '0 auto',
  padding:
    '6px max(10px, var(--safe-area-right)) 8px max(10px, var(--safe-area-left))',
  display: 'grid',
  gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
  alignItems: 'stretch',
  gap: 6,
  boxSizing: 'border-box',
};

const navItemStyle = {
  minHeight: 56,
  border: 'none',
  borderRadius: 'var(--radius-md)',
  background: 'transparent',
  color: 'var(--bottom-nav-icon-inactive)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  cursor: 'pointer',
};

const navItemActiveStyle = {
  background: 'var(--surface-highlight-subtle)',
  color: 'var(--bottom-nav-icon-active)',
};

const navLabelStyle = {
  ...typography.tab,
  fontSize: '11px',
  color: 'var(--bottom-nav-label-inactive)',
  fontWeight: 'var(--font-weight-semibold)',
  lineHeight: 1,
  whiteSpace: 'nowrap',
};

const navLabelActiveStyle = {
  ...navLabelStyle,
  color: 'var(--bottom-nav-label-active)',
};
