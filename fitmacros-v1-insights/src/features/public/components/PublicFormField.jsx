export default function PublicFormField({
  label,
  name,
  value,
  onChange,
  error = '',
  as = 'input',
  options = [],
  rows = 5,
  type = 'text',
  placeholder = '',
  required = false,
  disabled = false,
}) {
  const sharedProps = {
    name,
    value,
    onChange,
    placeholder,
    disabled,
    'aria-invalid': Boolean(error),
    style: { ...fieldStyle, ...(error ? errorFieldStyle : null) },
  };

  let control = null;
  if (as === 'textarea') {
    control = <textarea {...sharedProps} rows={rows} />;
  } else if (as === 'select') {
    control = (
      <select {...sharedProps}>
        <option value="">Choose one</option>
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    );
  } else {
    control = <input {...sharedProps} type={type} />;
  }

  return (
    <label style={shellStyle}>
      <span style={labelStyle}>{label}{required ? ' *' : ''}</span>
      {control}
      {error ? <span style={errorStyle}>{error}</span> : null}
    </label>
  );
}

const shellStyle = { display: 'grid', gap: 6 };
const labelStyle = { fontSize: 'var(--type-size-label)', fontWeight: 'var(--font-weight-medium)', color: 'var(--text)' };
const fieldStyle = {
  width: '100%', boxSizing: 'border-box', minHeight: 44, borderRadius: 12, border: '1px solid var(--border-strong)',
  background: 'var(--surface)', color: 'var(--text)', padding: '12px 14px', font: 'inherit'
};
const errorFieldStyle = { borderColor: 'var(--danger)' };
const errorStyle = { color: 'var(--danger)', fontSize: 'var(--type-size-caption)' };
