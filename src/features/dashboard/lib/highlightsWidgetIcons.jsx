export function ProteinIcon({ size = 14, strokeWidth = 1.8, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8.2 7.2c1.6-1.7 4.5-1.8 6.2-.2l2.6 2.5c1.7 1.6 1.8 4.4.2 6.1l-2.4 2.6c-1.6 1.7-4.4 1.8-6.1.2l-2.6-2.5c-1.7-1.6-1.8-4.4-.2-6.1l2.3-2.6Z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M16.9 6.2a2.2 2.2 0 1 1 3.1 3.1l-2 2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M18.8 4.3a1.2 1.2 0 1 1 1.7 1.7" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function AvocadoIcon({ size = 14, strokeWidth = 1.8, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 4.2c-3.8 0-6.9 3.6-6.9 8.1 0 4.2 3 7.5 6.9 7.5s6.9-3.3 6.9-7.5c0-4.5-3.1-8.1-6.9-8.1Z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12 9.4c-1.6 0-2.8 1.4-2.8 3.1 0 1.7 1.2 3 2.8 3s2.8-1.3 2.8-3c0-1.7-1.2-3.1-2.8-3.1Z" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M12.8 4.2c-.4-1.2.1-2.5 1.2-3.2" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
