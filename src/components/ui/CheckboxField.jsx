import { CheckboxEntryControl } from './SharedFormControls';
import styles from './CheckboxField.module.css';

export default function CheckboxField({
  id,
  name,
  label,
  checked = false,
  disabled = false,
  onChange,
  className = '',
}) {
  return (
    <label className={[styles.root, className].filter(Boolean).join(' ')} htmlFor={id}>
      <CheckboxEntryControl
        id={id}
        name={name || id}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
