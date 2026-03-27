import Card from '../../../components/ui/Card';
import Text from '../../../components/ui/Text';

export default function ChoiceCardGroup({
  options = [],
  value,
  onChange,
  columns = 1,
}) {
  return (
    <div
      style={{
        ...gridStyle,
        gridTemplateColumns:
          columns > 1 ? `repeat(${columns}, minmax(0, 1fr))` : 'minmax(0, 1fr)',
      }}
    >
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            style={{
              ...buttonResetStyle,
              ...(selected ? selectedButtonStyle : idleButtonStyle),
            }}
          >
            <Card variant="subtle" padding="14px" style={{ ...cardStyle, ...(selected ? selectedCardStyle : null) }}>
              <Text as="div" variant="bodyStrong">
                {option.label}
              </Text>
              {option.description ? (
                <Text as="div" variant="helperSoft">
                  {option.description}
                </Text>
              ) : null}
              {option.helper ? (
                <Text as="div" variant="helperSoft" style={helperStyle}>
                  {option.helper}
                </Text>
              ) : null}
            </Card>
          </button>
        );
      })}
    </div>
  );
}

const gridStyle = {
  display: 'grid',
  gap: 'var(--space-2)',
  width: '100%',
};

const buttonResetStyle = {
  appearance: 'none',
  border: 'none',
  background: 'transparent',
  padding: 0,
  margin: 0,
  textAlign: 'left',
  cursor: 'pointer',
};

const idleButtonStyle = {
  borderRadius: 'var(--radius-lg)',
};

const selectedButtonStyle = {
  borderRadius: 'var(--radius-lg)',
};

const cardStyle = {
  display: 'grid',
  gap: '6px',
  minHeight: 92,
  transition: 'border-color 180ms ease, background-color 180ms ease, box-shadow 180ms ease',
};

const selectedCardStyle = {
  borderColor: 'color-mix(in srgb, var(--accent) 40%, var(--border))',
  background: 'color-mix(in srgb, var(--accent) 10%, var(--surface))',
  boxShadow: '0 0 0 1px color-mix(in srgb, var(--accent) 18%, transparent) inset',
};

const helperStyle = {
  color: 'var(--type-color-title)',
};
