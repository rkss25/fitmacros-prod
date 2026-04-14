import { typography } from '../../../styles/typography';

export const shellStyle = {
  minHeight: '100dvh',
  padding:
    'max(12px, var(--safe-area-top)) max(12px, var(--safe-area-right)) max(calc(var(--keyboard-inset-height) + 10px), 12px, var(--safe-area-bottom)) max(12px, var(--safe-area-left))',
  background:
    'radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--accent) 9%, transparent) 0%, transparent 32%), var(--bg)',
  color: 'var(--text)',
  boxSizing: 'border-box',
  position: 'relative',
  overflow: 'hidden',
};

export const ambientGlowStyle = {
  position: 'absolute',
  inset: '2% auto auto 50%',
  width: 420,
  height: 420,
  transform: 'translateX(-50%)',
  borderRadius: '50%',
  background: 'radial-gradient(circle, color-mix(in srgb, var(--accent) 10%, transparent) 0%, transparent 72%)',
  pointerEvents: 'none',
};

export const frameWrapStyle = {
  width: '100%',
  maxWidth: 760,
  minHeight: 'calc(100dvh - 24px - var(--keyboard-inset-height))',
  margin: '0 auto',
  display: 'grid',
  gridTemplateRows: 'auto 1fr',
  gap: '6px',
  position: 'relative',
  zIndex: 1,
};

export const headerStripStyle = {
  display: 'grid',
  justifyItems: 'center',
  gap: '4px',
  paddingTop: 0,
};

export const brandCopyStyle = { display: 'grid', gap: 0, justifyItems: 'center' };
export const brandEyebrowStyle = { ...typography.eyebrow, fontSize: '0.62rem', textTransform: 'none', letterSpacing: '0.03em' };
export const progressWrapStyle = { width: 'min(120px, 28vw)' };
export const progressLabelStyle = { ...typography.helperSoft, fontSize: '0.72rem' };
export const progressTrackStyle = {
  width: '100%',
  height: 4,
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--surface-alt) 92%, transparent)',
  overflow: 'hidden',
};
export const progressFillStyle = {
  height: '100%',
  borderRadius: 999,
  background: 'var(--accent)',
  transition: 'width 220ms ease',
};

export const stageStyle = {
  minHeight: 0,
  display: 'grid',
  gridTemplateRows: '1fr auto',
};

export const frameBodyStyle = {
  minHeight: 0,
  display: 'grid',
  alignItems: 'center',
  justifyItems: 'center',
  padding: 'clamp(0px, 0.35vh, 4px) 0',
};

export const actionRailStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '12px',
  paddingTop: '6px',
};
export const actionRailLeftStyle = { display: 'flex', alignItems: 'center', gap: 12, minWidth: 72 };
export const actionRailRightStyle = { display: 'flex', alignItems: 'center', gap: 8 };
export const ghostBackButtonStyle = { paddingLeft: 0, minHeight: 32 };
export const actionSpacerStyle = { display: 'block', width: 1, height: 32 };

export const questionFrameStyle = {
  width: '100%',
  maxWidth: 700,
  display: 'grid',
  gap: 8,
  alignItems: 'center',
  justifyItems: 'center',
  textAlign: 'center',
};
export const questionCopyStyle = { display: 'grid', gap: 3, maxWidth: 500, justifyItems: 'center' };
export const questionEyebrowStyle = { ...typography.eyebrow, fontSize: '0.64rem' };
export const questionTitleStyle = {
  ...typography.pageTitle,
  maxWidth: 620,
  fontSize: 'clamp(0.94rem, 1.25vw, 1.08rem)',
  lineHeight: 1.06,
  letterSpacing: '-0.03em',
};
export const questionDescriptionStyle = {
  ...typography.body,
  maxWidth: 560,
  fontSize: '0.62rem',
  lineHeight: 1.45,
  color: 'var(--text-soft)',
};
export const questionContentStyle = { display: 'grid', gap: 6, width: '100%', justifyItems: 'center' };

export const introEyebrowStyle = { ...typography.eyebrow, fontSize: '0.64rem', justifySelf: 'center' };

export const nameInputShellStyle = {
  width: 'min(100%, 320px)',
  padding: '1px',
  borderRadius: 14,
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 96%, transparent), color-mix(in srgb, var(--surface) 92%, transparent))',
  border: '1px solid transparent',
  outline: 'none',
  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)',
};
export const nameInputStyle = {
  width: '100%',
  border: 'none',
  outline: 'none',
  boxShadow: 'none',
  background: 'transparent',
  color: 'var(--text)',
  fontSize: '0.68rem',
  fontWeight: 600,
  letterSpacing: '-0.02em',
  padding: '9px 12px',
  textAlign: 'center',
};

export const storyGridStyle = {
  width: '100%',
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: 6,
};
export const infoChipStyle = {
  display: 'grid',
  gap: 2,
  padding: '7px 10px',
  textAlign: 'left',
  borderRadius: 14,
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
  border: '1px solid transparent',
  outline: 'none',
};
export const infoChipBodyStyle = { ...typography.body, fontSize: '0.68rem', color: 'var(--text-soft)' };


export const dateSelectGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 12,
  width: 'min(100%, 560px)',
};
export const dateSelectFieldStyle = { display: 'grid', gap: 6 };
export const dateSelectLabelStyle = { ...typography.bodySmall, color: 'var(--text-secondary)' };
export const dateSelectControlStyle = {
  minHeight: 44,
  padding: '0 12px',
  borderRadius: 14,
  border: '1px solid var(--divider)',
  background: 'var(--surface-strong)',
  color: 'var(--text-primary)',
  ...typography.body,
  fontSize: 'var(--type-size-control-input)',
  lineHeight: 'var(--line-height-tight)',
};

export const reelShellStyle = {
  position: 'relative',
  height: 148,
  margin: '0 auto',
  overflow: 'hidden',
  display: 'grid',
  placeItems: 'center',
  userSelect: 'none',
  touchAction: 'pan-y',
};
export const reelBandStyle = {
  position: 'absolute',
  left: 0,
  right: 0,
  top: '50%',
  height: 34,
  transform: 'translateY(-50%)',
  borderRadius: 14,
  border: '1px solid color-mix(in srgb, var(--border-strong) 56%, transparent)',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 92%, transparent), color-mix(in srgb, var(--surface) 88%, transparent))',
  boxShadow: '0 8px 28px rgba(0, 0, 0, 0.16)',
};
export const reelItemStyle = {
  position: 'absolute',
  left: 0,
  right: 0,
  margin: '0 auto',
  width: '100%',
  border: 'none',
  background: 'transparent',
  color: 'var(--text)',
  fontSize: '0.68rem',
  lineHeight: 1,
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'transform 140ms ease, opacity 140ms ease',
};
export const reelGhostItemStyle = { position: 'absolute', left: 0, right: 0, height: 20 };

export const sliderShellStyle = { display: 'grid', gap: 6, width: 'min(100%, 500px)' };
export const sliderValueWrapStyle = {
  justifySelf: 'center',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  padding: '6px 10px',
  minWidth: 88,
  borderRadius: 14,
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 96%, transparent), color-mix(in srgb, var(--surface) 92%, transparent))',
  border: '1px solid transparent',
  outline: 'none',
  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.14)',
};
export const sliderValueInputStyle = {
  width: 58,
  background: 'transparent',
  border: 'none',
  outline: 'none',
  color: 'var(--text)',
  fontSize: '0.86rem',
  fontWeight: 700,
  letterSpacing: '-0.04em',
  textAlign: 'center',
};
export const sliderValueSuffixStyle = { ...typography.helperSoft, fontSize: '0.64rem', color: 'var(--text)' };
export const sliderTrackShellStyle = { position: 'relative', height: 18, display: 'grid', alignItems: 'center' };
export const sliderTrackBackgroundStyle = {
  position: 'absolute',
  left: 0,
  right: 0,
  height: 4,
  borderRadius: 999,
  background: 'color-mix(in srgb, var(--surface-alt) 90%, transparent)',
};
export const sliderTrackFillStyle = {
  position: 'absolute',
  left: 0,
  height: 4,
  borderRadius: 999,
  background: 'linear-gradient(90deg, color-mix(in srgb, var(--accent) 64%, white), var(--accent))',
  pointerEvents: 'none',
};
export const sliderInputStyle = {
  position: 'relative',
  width: '100%',
  margin: 0,
  opacity: 0,
  cursor: 'pointer',
  height: 18,
};
export const sliderCenterMarkerStyle = {
  position: 'absolute',
  top: 1,
  bottom: 1,
  width: 2,
  transform: 'translateX(-50%)',
  background: 'color-mix(in srgb, var(--text) 80%, transparent)',
  borderRadius: 999,
  pointerEvents: 'none',
};
export const sliderTicksStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 };
export const sliderTickItemStyle = { display: 'grid', gap: 2 };
export const sliderTickTopStyle = { ...typography.helperSoft, fontSize: '0.64rem', color: 'var(--text-soft)' };
export const sliderTickLabelStyle = { ...typography.helperSoft, fontSize: '0.64rem', color: 'var(--text)' };

export const metricRailStyle = { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 };
export const metricOrbStyle = {
  display: 'grid',
  gap: 8,
  padding: '16px 14px',
  borderRadius: 20,
  border: '1px solid transparent',
  outline: 'none',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
};
export const metricIconWrapStyle = {
  width: 30,
  height: 30,
  borderRadius: 999,
  display: 'grid',
  placeItems: 'center',
  background: 'color-mix(in srgb, var(--surface-highlight-subtle) 90%, transparent)',
};
export const metricLabelStyle = { ...typography.helperSoft, fontSize: '0.72rem' };
export const metricValueStyle = { ...typography.sectionTitle, fontSize: '1.06rem', lineHeight: 1.05 };
export const metricHelperStyle = { ...typography.body, fontSize: '0.68rem', color: 'var(--text-soft)' };

export const macroIntroRailStyle = { width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 };
export const macroMiniStatStyle = {
  display: 'grid',
  gap: 6,
  padding: '11px 10px',
  borderRadius: 14,
  border: '1px solid transparent',
  outline: 'none',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
};

export const synthesisListStyle = { width: 'min(100%, 520px)', display: 'grid', gap: 6 };
export const synthesisRowStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 18,
  padding: '10px 0',
  borderBottom: '1px solid color-mix(in srgb, var(--divider) 86%, transparent)',
};
export const synthesisStrongValueStyle = { ...typography.body, fontWeight: 700 };

export const evaluationShellStyle = {
  width: 'min(100%, 560px)',
  display: 'grid',
  gap: 8,
  padding: '12px',
  borderRadius: 14,
  border: '1px solid transparent',
  outline: 'none',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
};
export const evaluationStatsStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 };
export const evalStatStyle = { display: 'grid', gap: 6 };
export const cautionCopyStyle = { ...typography.body, fontSize: '0.74rem', color: 'var(--warning-text, #f0b56a)' };

export const reportShellStyle = {
  width: 'min(100%, 620px)',
  display: 'grid',
  gap: 8,
  padding: '14px',
  borderRadius: 14,
  border: '1px solid transparent',
  outline: 'none',
  background: 'linear-gradient(180deg, color-mix(in srgb, var(--surface-elevated) 88%, transparent), transparent)',
};
export const reportTitleStyle = { ...typography.sectionTitle, fontSize: '0.94rem' };
export const reportSubtitleStyle = { ...typography.helperSoft, color: 'var(--text-soft)' };
export const reportGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginTop: 4 };
export const reportCellStyle = { display: 'grid', gap: 6, padding: '8px 0' };
export const reportLabelStyle = { ...typography.helperSoft, fontSize: '0.72rem', color: 'var(--text-soft)' };
export const reportValueStyle = { ...typography.body, fontSize: '0.68rem', fontWeight: 650 };

export const entryListStyle = { width: 'min(100%, 520px)', display: 'grid', gap: 6 };
export const entryItemStyle = {
  ...typography.body,
  fontSize: '0.62rem',
  padding: '9px 0',
  borderBottom: '1px solid color-mix(in srgb, var(--divider) 86%, transparent)',
};


