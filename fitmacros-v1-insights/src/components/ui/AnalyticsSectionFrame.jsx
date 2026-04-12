import { sectionEyebrowTextStyle } from '../layout/screenLayout';
import { analyticsSectionStyles } from './analyticsSurfacePrimitives';

export default function AnalyticsSectionFrame({
  label,
  action = null,
  children,
  style = {},
  headerStyle = {},
  eyebrowStyle = {},
}) {
  return (
    <section style={{ ...analyticsSectionStyles.section, ...style }}>
      <div style={{ ...analyticsSectionStyles.headerRow, ...headerStyle }}>
        <div style={{ ...sectionEyebrowTextStyle, ...eyebrowStyle }}>{label}</div>
        {action}
      </div>
      {children}
    </section>
  );
}
