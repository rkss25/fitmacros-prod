import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { iconTokens } from '@/design/tokens';

export type NativeTabIconName = 'today' | 'history' | 'log' | 'insights' | 'meals' | 'person';

export default function NativeTabIcon({
  name,
  color,
  size = iconTokens.sizes.action,
}: {
  name: NativeTabIconName;
  color: string;
  size?: number;
}) {
  const common = {
    fill: 'none',
    stroke: color,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeWidth: iconTokens.strokeWidths.regular,
  };

  return (
    <Svg accessibilityElementsHidden importantForAccessibility="no-hide-descendants" width={size} height={size} viewBox="0 0 24 24">
      {name === 'person' ? <><Circle cx="12" cy="8" r="3.5" {...common} /><Path d="M5 21v-2a7 7 0 0 1 14 0v2" {...common} /></> : null}
      {name === 'today' ? <><Circle cx="12" cy="12" r="8" {...common} /><Path d="M8.5 12.5 11 15l4.8-6" {...common} /></> : null}
      {name === 'history' ? <><Path d="M4 7h16M7 3v4M17 3v4M5 5h14v15H5z" {...common} /><Line x1="8" y1="11" x2="16" y2="11" {...common} /><Line x1="8" y1="15" x2="14" y2="15" {...common} /></> : null}
      {name === 'log' ? <><Circle cx="12" cy="12" r="8" {...common} /><Line x1="12" y1="8" x2="12" y2="16" {...common} /><Line x1="8" y1="12" x2="16" y2="12" {...common} /></> : null}
      {name === 'insights' ? <><Line x1="5" y1="19" x2="5" y2="13" {...common} /><Line x1="12" y1="19" x2="12" y2="8" {...common} /><Line x1="19" y1="19" x2="19" y2="4" {...common} /></> : null}
      {name === 'meals' ? <><Rect x="5" y="5" width="14" height="14" rx="3" {...common} /><Path d="M8 9h8M8 12h8M8 15h5" {...common} /></> : null}
    </Svg>
  );
}
