export default function PublicFormSubmitState({ error = '', success = '' }) {
  if (!error && !success) return null;
  return (
    <div style={{
      padding: '12px 14px',
      borderRadius: 12,
      border: `1px solid ${error ? 'var(--danger)' : 'var(--border-strong)'}`,
      background: error ? 'color-mix(in srgb, var(--danger) 10%, var(--main-background))' : 'color-mix(in srgb, var(--success, #2d8a34) 10%, var(--main-background))',
      color: 'var(--text)',
      fontSize: 'var(--type-size-body)',
    }}>
      {error || success}
    </div>
  );
}
