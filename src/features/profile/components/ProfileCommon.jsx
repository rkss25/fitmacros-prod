import FormattedDateField from '../../../components/ui/FormattedDateField';
import {
  NumberEntryControl,
  ReadOnlyEntryControl,
  SelectEntryControl,
  TextEntryControl,
} from '../../../components/ui/SharedFormControls';
import CompactFeatureSection from '../../../components/layout/CompactFeatureSection';
import { limitNumericInput } from '../../../lib/forms/inputBounds';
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
  type = undefined,
  ...props
}) {
  const sharedProps = {
    ...props,
    disabled,
    style,
    className: [styles.controlCompact, props.className].filter(Boolean).join(' '),
  };

  if (as === 'select') {
    return <SelectEntryControl {...sharedProps} />;
  }

  if (type === 'number' || limitKey) {
    return <NumberEntryControl {...sharedProps} type={type} limitKey={limitKey} />;
  }

  return <TextEntryControl {...sharedProps} type={type} limitKey={limitKey} />;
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
  return (
    <ReadOnlyEntryControl
      {...props}
      className={[styles.controlCompact, props.className].filter(Boolean).join(' ')}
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
