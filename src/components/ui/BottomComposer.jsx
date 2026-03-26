import { useEffect } from 'react';
import { X } from 'lucide-react';
import Card from './Card';
import IconButton from './IconButton';
import { typography } from '../../styles/typography';

export default function BottomComposer({
  open = false,
  onClose,
  title = '',
  subtitle = '',
  children,
  footer = null,
  width = '460px',
  variant = 'compact',
  zIndex = 1200,
}) {
  useEffect(() => {
    if (!open || typeof document === "undefined") {
      return undefined;
    }

    const { body, documentElement } = document;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyTouchAction = body.style.touchAction;
    const previousBodyOverscrollBehavior = body.style.overscrollBehavior;
    const previousRootOverscrollBehavior = documentElement.style.overscrollBehavior;

    body.style.overflow = 'hidden';
    body.style.touchAction = 'none';
    body.style.overscrollBehavior = 'none';
    documentElement.style.overscrollBehavior = 'none';

    return () => {
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousBodyTouchAction;
      body.style.overscrollBehavior = previousBodyOverscrollBehavior;
      documentElement.style.overscrollBehavior = previousRootOverscrollBehavior;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      data-bottom-composer-root="true"
      style={{ ...viewportStyle, zIndex }}
      aria-modal="true"
      role="dialog"
    >
      <div style={backdropStyle} onClick={onClose} />
      <div style={railStyle}>
        <Card
          padding="0"
          style={{
            ...sheetStyle,
            width: `min(calc(100vw - 20px), ${width})`,
            maxHeight:
              variant === 'config'
                ? 'min(84vh, calc(var(--visual-viewport-height) - var(--header-offset-height) - 16px))'
                : 'min(78vh, calc(var(--visual-viewport-height) - var(--header-offset-height) - 16px))',
          }}
        >
          <div style={handleWrapStyle}>
            <div style={handleStyle} />
          </div>
          <div style={headerStyle}>
            <div style={headerCopyStyle}>
              {title ? <div style={titleStyle}>{title}</div> : null}
              {subtitle ? <div style={subtitleStyle}>{subtitle}</div> : null}
            </div>
            <IconButton icon={X} onClick={onClose} title="Close" size={16} strokeWidth={2.2} />
          </div>
          <div style={bodyStyle}>{children}</div>
          {footer ? <div style={footerStyle}>{footer}</div> : null}
        </Card>
      </div>
    </div>
  );
}

const viewportStyle = {
  position: 'fixed',
  top: 'var(--visual-viewport-offset-top)',
  right: 0,
  left: 0,
  height: 'var(--visual-viewport-height)',
  overscrollBehavior: 'contain',
};

const backdropStyle = {
  position: 'absolute',
  inset: 0,
  background: 'rgba(15, 23, 42, 0.28)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  touchAction: 'none',
};

const railStyle = {
  position: 'relative',
  height: '100%',
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  padding:
    '10px 10px calc(max(var(--safe-area-bottom), 6px) + var(--bottom-nav-effective-height, var(--bottom-nav-total-height)) + 6px)',
  pointerEvents: 'none',
};

const sheetStyle = {
  pointerEvents: 'auto',
  display: 'grid',
  gridTemplateRows: 'auto auto minmax(0, 1fr) auto',
  overflow: 'hidden',
  borderRadius: '22px',
  boxShadow: '0 24px 60px rgba(15, 23, 42, 0.24)',
};

const handleWrapStyle = {
  display: 'flex',
  justifyContent: 'center',
  paddingTop: 8,
};

const handleStyle = {
  width: 34,
  height: 4,
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--text-muted-ui) 36%, transparent)',
};

const headerStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  gap: 12,
  alignItems: 'start',
  padding: '10px 14px 12px',
  borderBottom: '1px solid var(--divider)',
};

const headerCopyStyle = {
  display: 'grid',
  gap: 4,
  minWidth: 0,
};

const titleStyle = {
  ...typography.cardTitle,
};

const subtitleStyle = {
  ...typography.helper,
  lineHeight: 'var(--line-height-body)',
};

const bodyStyle = {
  minHeight: 0,
  overflowY: 'auto',
  WebkitOverflowScrolling: 'touch',
  padding: '12px 14px',
  overscrollBehavior: 'contain',
};

const footerStyle = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 10,
  padding: '12px 14px calc(max(var(--safe-area-bottom), 8px) + 6px)',
  background: 'color-mix(in srgb, var(--surface-elevated) 96%, transparent)',
  borderTop: '1px solid var(--divider)',
};
