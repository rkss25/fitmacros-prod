import { appIcons } from './appIcons';

export default function AutoLogIndicator() {
  const AutoLogIcon = appIcons.actions.autoLog;

  return (
    <span
      aria-label="Auto logged"
      title="Auto logged"
      style={autoLogIndicatorStyle}
    >
      <AutoLogIcon size={12} strokeWidth={2.1} />
    </span>
  );
}

const autoLogIndicatorStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  color: '#16A34A',
  gap: 4,
};

// FILE: /src/components/ui/AutoLogIndicator.jsx
