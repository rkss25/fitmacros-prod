import { Repeat } from 'lucide-react';

export default function AutoLogIndicator() {
  return (
    <span
      aria-label="Auto logged"
      title="Auto logged"
      style={autoLogIndicatorStyle}
    >
      <Repeat size={12} strokeWidth={2.1} />
    </span>
  );
}

const autoLogIndicatorStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  color: '#16A34A',
};

// FILE: /src/components/ui/AutoLogIndicator.jsx
