import { useId } from 'react';

import FormattedDateField from '../../../components/ui/FormattedDateField';
import {
  lockedFieldControlClassName,
  sharedSelectControlClassName,
  sharedTextEntryControlClassName,
} from '../../../components/ui/sharedFieldStyles';
import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';
import { getInputLimitAttributes, limitNumericInput } from '../../../lib/forms/inputBounds';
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

export { default as ProfileSubsectionCard } from '../../../components/ui/FormSubsectionCard';

export function ProfileControl({
  as = 'input',
  disabled = false,
  style = {},
  limitKey = '',
  ...props
}) {
  const generatedFieldId = `profile-control-${useId().replace(/:/g, '')}`;
  const Component = as;
  const isSelect = as === 'select';

  const sharedClassName = isSelect
    ? sharedSelectControlClassName
    : sharedTextEntryControlClassName;

  const boundedProps = limitKey ? getInputLimitAttributes(limitKey) : {};
  const boundedOnChange = limitKey && typeof props.onChange === 'function'
    ? (event) => props.onChange({ ...event, target: { ...event.target, value: limitNumericInput(event.target.value, limitKey) } })
    : props.onChange;

  return (
    <Component
      {...props}
      {...boundedProps}
      onChange={boundedOnChange}
      id={props.id || generatedFieldId}
      name={props.name || props.id || generatedFieldId}
      className={[
        sharedClassName,
        styles.controlCompact,
        props.className,
      ].filter(Boolean).join(' ')}
      disabled={disabled}
      style={style}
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
      className={[sharedTextEntryControlClassName, styles.controlCompact, lockedFieldControlClassName, props.className]
        .filter(Boolean)
        .join(' ')}
      readOnly
      disabled
      aria-readonly="true"
      tabIndex={-1}
    />
  );
}

export function ProfileMacroInput({
  value,
  onChange,
  recommendationText,
  disabled = false,
  limitKey = 'targetCalories',
}) {
  return (
    <div className={styles.macroInputWrap}>
      <ProfileControl
        type="number"
        value={value}
        onChange={(event) => onChange(limitNumericInput(event.target.value, limitKey))}
        {...getInputLimitAttributes(limitKey)}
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

export const profileFormGridClassName = styles.formGrid;
export const profileScreenSectionClassName = styles.screenSection;
export const profileSharedHelperLabelClassName = styles.helperLabel;
export const profileSharedHelperLabelTextClassName = styles.helperLabelText;

export const profileSharedHelperLabelStyle = {};
export const profileSharedHelperLabelTextStyle = {};
