import AnalyticsSectionFrame from '../../../components/ui/AnalyticsSectionFrame';

export default function HeroSection({ widgets = [] }) {
  const safeWidgets = widgets.filter(Boolean);

  if (!safeWidgets.length) {
    return null;
  }

  return (
    <AnalyticsSectionFrame label="OVERVIEW">
      <div style={heroGridStyle}>
        {safeWidgets.map((widget, index) => (
          <div key={widget.key || index} style={heroGridCellStyle}>
            {widget.node}
          </div>
        ))}
      </div>
    </AnalyticsSectionFrame>
  );
}

const heroGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
  gap: 'var(--space-3)',
};

const heroGridCellStyle = {
  minWidth: 0,
};
