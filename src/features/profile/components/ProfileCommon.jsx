import { useId } from 'react';

import { typography } from '../../../styles/typography';
import FormattedDateField from '../../../components/ui/FormattedDateField';
import {
  lockedFieldControlStyle,
  lockedSelectFieldControlStyle,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
  standardFormControlStyle,
} from '../../../components/ui/sharedFieldStyles';
import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';

export function ProfileFieldCard({ label, children, helper = null }) {
  return (
    <div style={fieldCardStyle}>
      <div style={fieldLabelRowStyle}>{label}</div>
      <div style={fieldBodyStyle}>{children}</div>
      {helper ? <div style={fieldHelperStyle}>{helper}</div> : null}
    </div>
  );
}

export function ProfileSectionCard({
  title,
  subtitle = '',
  actions = null,
  children,
  style = {},
}) {
  return (
    <CompactFeatureSection
      title={title}
      description={subtitle}
      actions={actions}
      cardStyle={style}
    >
      {children}
    </CompactFeatureSection>
  );
}

export function ProfileSubsectionCard({
  title,
  description = '',
  children,
  style = {},
}) {
  return (
    <div style={{ ...subsectionCardStyle, ...style }}>
      <div style={subsectionHeaderStyle}>
        <div style={subsectionTitleStyle}>{title}</div>
        {description ? (
          <div style={subsectionDescriptionStyle}>{description}</div>
        ) : null}
      </div>

      <div style={subsectionBodyStyle}>{children}</div>
    </div>
  );
}

export function ProfileControl({
  as = 'input',
  disabled = false,
  style = {},
  ...props
}) {
  const generatedFieldId = `profile-control-${useId().replace(/:/g, '')}`;
  const Component = as;
  const isSelect = as === 'select';

  const resolvedStyle = disabled
    ? {
        ...(isSelect
          ? lockedSelectFieldControlStyle
          : compactLockedControlStyle),
        ...style,
      }
    : {
        ...standardFormControlStyle,
        ...style,
      };

  const sharedClassName = isSelect
    ? sharedSelectControlClassName
    : sharedTextEntryControlClassName;

  return (
    <Component
      {...props}
      id={props.id || generatedFieldId}
      name={props.name || props.id || generatedFieldId}
      className={[sharedClassName, props.className].filter(Boolean).join(' ')}
      disabled={disabled}
      style={resolvedStyle}
    />
  );
}

export function ProfileDateControl({ value, onChange, disabled = false }) {
  return (
    <FormattedDateField
      label={null}
      value={value}
      onChange={onChange}
      disabled={disabled}
      ariaLabel="Open birth date picker"
    />
  );
}

export function ProfileReadOnlyControl(props) {
  const generatedFieldId = `profile-readonly-${useId().replace(/:/g, '')}`;

  return (
    <input
      {...props}
      id={props.id || generatedFieldId}
      name={props.name || props.id || generatedFieldId}
      className={[sharedTextEntryControlClassName, props.className]
        .filter(Boolean)
        .join(' ')}
      readOnly
      style={compactLockedControlStyle}
    />
  );
}

export function ProfileMacroInput({
  value,
  onChange,
  recommendationText,
  disabled = false,
}) {
  return (
    <div style={macroInputWrapStyle}>
      <ProfileControl
        type="number"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      />
      <div style={recommendationStyle}>{recommendationText}</div>
    </div>
  );
}

export function ProfileFieldGroupHeading({ title, description = '' }) {
  return (
    <div style={groupHeadingStyle}>
      <div style={groupHeadingTitleStyle}>{title}</div>
      {description ? (
        <div style={groupHeadingDescriptionStyle}>{description}</div>
      ) : null}
    </div>
  );
}

export const profileFormGridStyle = {
  display: 'grid',
  gridTemplateColumns:
    'repeat(auto-fit, minmax(var(--responsive-field-min-width), 1fr))',
  gap: '10px 10px',
};

export const profileScreenSectionStyle = {
  display: 'grid',
  gap: '10px',
};

export const profileSharedHelperLabelStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  minWidth: 0,
};

export const profileSharedHelperLabelTextStyle = {
  lineHeight: 1.2,
};

const compactLockedControlStyle = {
  ...lockedFieldControlStyle,
  minHeight: 36,
  height: 36,
  padding: '6px 10px',
  ...typography.controlMuted,
};

const subsectionCardStyle = {
  display: 'grid',
  gap: 10,
  padding: '10px',
  borderRadius: 'var(--radius-md)',
  border: '1px solid var(--divider)',
  background: 'color-mix(in srgb, var(--surface) 96%, transparent)',
};

const subsectionHeaderStyle = {
  display: 'grid',
  gap: 2,
};

const subsectionTitleStyle = {
  fontSize: 'var(--font-body)',
  fontWeight: 700,
  color: 'var(--text)',
  lineHeight: 1.3,
};

const subsectionDescriptionStyle = {
  fontSize: 'var(--font-caption)',
  lineHeight: 1.4,
  color: 'var(--text-muted)',
};

const subsectionBodyStyle = {
  display: 'grid',
  gap: 10,
};

const fieldCardStyle = {
  display: 'grid',
  gap: 4,
  minWidth: 0,
};

const fieldLabelRowStyle = {
  minHeight: 14,
  display: 'flex',
  alignItems: 'center',
  fontSize: 'var(--font-caption)',
  fontWeight: 700,
  color: 'var(--text-muted)',
  lineHeight: 1.2,
  letterSpacing: '0.04em',
  textTransform: 'uppercase',
};

const fieldBodyStyle = {
  display: 'grid',
};

const fieldHelperStyle = {
  fontSize: 'var(--font-caption)',
  lineHeight: 1.4,
  color: 'var(--text-muted)',
};

const macroInputWrapStyle = {
  display: 'grid',
  gap: 4,
};

const recommendationStyle = {
  fontSize: 'var(--font-caption)',
  lineHeight: 1.4,
  color: 'var(--text-muted)',
};

const groupHeadingStyle = {
  display: 'grid',
  gap: 2,
  paddingTop: '2px',
};

const groupHeadingTitleStyle = {
  fontSize: '11px',
  fontWeight: 700,
  color: 'var(--text)',
  lineHeight: 1.25,
};

const groupHeadingDescriptionStyle = {
  fontSize: '11px',
  lineHeight: 1.45,
  color: 'var(--text-muted)',
};

// FILE: /src/features/profile/components/ProfileCommon.jsx
