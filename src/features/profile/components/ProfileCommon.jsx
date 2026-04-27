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
import styles from './ProfileCommon.module.css';

export function ProfileFieldCard({ label, children, helper = null }) {
  return (
    <div className={styles.fieldCard}>
      <div className={styles.fieldLabelRow}>{label}</div>
      <div className={styles.fieldBody}>{children}</div>
      {helper ? <div className={styles.fieldHelper}>{helper}</div> : null}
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
    <div className={styles.subsectionCard} style={style}>
      <div className={styles.subsectionHeader}>
        <div className={styles.subsectionTitle}>{title}</div>
        {description ? (
          <div className={styles.subsectionDescription}>{description}</div>
        ) : null}
      </div>

      <div className={styles.subsectionBody}>{children}</div>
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
    <div className={styles.macroInputWrap}>
      <ProfileControl
        type="number"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      />
      <div className={styles.recommendation}>{recommendationText}</div>
    </div>
  );
}

export function ProfileFieldGroupHeading({ title, description = '' }) {
  return (
    <div className={styles.groupHeading}>
      <div className={styles.groupHeadingTitle}>{title}</div>
      {description ? (
        <div className={styles.groupHeadingDescription}>{description}</div>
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

export const profileFormGridClassName = styles.formGrid;
export const profileScreenSectionClassName = styles.screenSection;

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
