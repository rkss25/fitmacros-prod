import { appIcons } from './appIcons';

const AutoLogIcon = appIcons.actions.autoLog;

export default function AutoLogIndicator() {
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
};
