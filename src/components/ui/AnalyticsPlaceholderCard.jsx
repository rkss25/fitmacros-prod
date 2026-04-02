import Card from './Card';
import {
  ANALYTICS_HERO_CARD_MIN_HEIGHT,
  analyticsPlaceholderChromeStyles,
  getAnalyticsPlaceholderBodyStyle,
  getAnalyticsPlaceholderButtonStyle,
  getAnalyticsPlaceholderCardStyle,
} from './analyticsSurfacePrimitives';

export default function AnalyticsPlaceholderCard({
  onClick,
  ariaLabel,
  copy,
  actionLabel,
  minHeight = ANALYTICS_HERO_CARD_MIN_HEIGHT,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={getAnalyticsPlaceholderButtonStyle(minHeight)}
      aria-label={ariaLabel}
    >
      <Card variant="flat" style={getAnalyticsPlaceholderCardStyle(minHeight)}>
        <div style={getAnalyticsPlaceholderBodyStyle(minHeight)}>
          <div style={analyticsPlaceholderChromeStyles.copyBlock}>
            <div style={analyticsPlaceholderChromeStyles.copy}>{copy}</div>
            <div style={analyticsPlaceholderChromeStyles.action}>{actionLabel}</div>
          </div>
        </div>
      </Card>
    </button>
  );
}
