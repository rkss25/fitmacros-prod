import { useCallback, useRef } from 'react';
import { typography } from '../../styles/typography';
import {
  useActiveTab,
  useSetActiveTabAction,
} from '../../stores/uiStore.selectors';
import { appTabs } from '../../app/navigation';

export default function BottomNav() {
  const activeTab = useActiveTab();
  const setActiveTab = useSetActiveTabAction();
  const tabRefs = useRef({});

  function handleTab(tabKey) {
    if (tabKey === activeTab) {
      return;
    }

    setActiveTab(tabKey);
  }

  const handleKeyDown = useCallback(
    (event) => {
      const currentIndex = appTabs.findIndex((t) => t.key === activeTab);

      if (currentIndex === -1) {
        return;
      }

      let nextIndex = -1;

      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        nextIndex = (currentIndex + 1) % appTabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        nextIndex = (currentIndex - 1 + appTabs.length) % appTabs.length;
      } else if (event.key === 'Home') {
        event.preventDefault();
        nextIndex = 0;
      } else if (event.key === 'End') {
        event.preventDefault();
        nextIndex = appTabs.length - 1;
      }

      if (nextIndex >= 0) {
        const nextTab = appTabs[nextIndex];
        setActiveTab(nextTab.key);
        tabRefs.current[nextTab.key]?.focus();
      }
    },
    [activeTab, setActiveTab]
  );

  return (
    <nav className="fitmacros-bottom-nav" style={shellStyle} aria-label="Main navigation">
      <div style={innerStyle} role="tablist" aria-label="App sections">
        {appTabs.map((tab) => {
          const active = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              ref={(el) => {
                tabRefs.current[tab.key] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => handleTab(tab.key)}
              onKeyDown={handleKeyDown}
              data-no-press="true"
              style={{
                ...navItemStyle,
                ...(active ? navItemActiveStyle : null),
              }}
              title={tab.label}
            >
              <tab.icon size={18} strokeWidth={2.15} aria-hidden="true" />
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

// FILE: /src/components/layout/BottomNav.jsx
