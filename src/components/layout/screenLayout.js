import { typography } from '../../styles/typography';

export const pageLayoutStyle = {
  display: 'grid',
  gap: 'var(--completed-screen-section-gap, var(--section-gap))',
  paddingTop: 'var(--content-top-gap)',
  paddingBottom: 'max(var(--space-2), env(safe-area-inset-bottom, 0px))',
};

export const sectionsLayoutStyle = {
  display: 'grid',
  gap: 'var(--completed-screen-section-gap, var(--section-gap))',
};

export const sectionBlockLayoutStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
};

export const sectionHeaderRowLayoutStyle = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
};

export const sectionHeaderCopyLayoutStyle = {
  display: 'grid',
  gap: 2,
  minWidth: 0,
  flex: 1,
};

export const sectionHeaderTrailingLayoutStyle = {
  display: 'inline-flex',
  alignItems: 'flex-start',
  justifyContent: 'flex-end',
  minHeight: '100%',
  flexShrink: 0,
};

export const sectionEyebrowTextStyle = {
  ...typography.eyebrow,
  letterSpacing: '0.06em',
};

export const sectionTitleTextStyle = {
  ...typography.sectionTitle,
};

export const sectionDescriptionTextStyle = {
  ...typography.sectionDescription,
  maxWidth: 680,
};

export const sectionHeaderMetaTextStyle = {
  ...typography.helperSoft,
};

export const inlineNoticeInsetStyle = {
  marginTop: '-4px',
};

export const stickyRegionLayoutStyle = {
  position: 'sticky',
  top: 0,
  zIndex: 6,
  marginTop: '-2px',
};

export const stickyPanelLayoutStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  padding: '0 0 8px',
  background:
    'linear-gradient(180deg, color-mix(in srgb, var(--bg) 95%, transparent) 0%, color-mix(in srgb, var(--bg) 90%, transparent) 82%, transparent 100%)',
  backdropFilter: 'blur(10px)',
  WebkitBackdropFilter: 'blur(10px)',
};

export const stickyStackLayoutStyle = {
  ...stickyRegionLayoutStyle,
  zIndex: 5,
  display: 'grid',
  gap: 'var(--space-2)',
  marginTop: 0,
  paddingBottom: 'var(--space-2)',
  background: 'var(--bg)',
};

// FILE: /src/components/layout/screenLayout.js
