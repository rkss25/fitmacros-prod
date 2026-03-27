import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import Text from '../../../components/ui/Text';
import { appTabs } from '../../../app/navigation';

const LABEL_BY_KEY = Object.freeze(
  Object.fromEntries(appTabs.map((tab) => [tab.key, tab.label]))
);

export default function TabTourOverlay({ step, index, total, onNext, onPrevious }) {
  return (
    <Card variant="subtle" padding="16px" style={cardStyle}>
      <div style={headerStyle}>
        <Text as="div" variant="eyebrow">
          Core screens
        </Text>
        <Text as="div" variant="sectionTitle">
          {LABEL_BY_KEY[step.key] || step.label}
        </Text>
        <Text as="div" variant="bodyStrong">
          {step.primary}
        </Text>
        <Text as="div" variant="body">
          {step.secondary}
        </Text>
      </div>

      <div style={footerStyle}>
        <Text as="div" variant="helperSoft">
          {index + 1} of {total}
        </Text>
        <div style={actionStyle}>
          <Button variant="ghost" onClick={onPrevious} disabled={index === 0}>
            Back
          </Button>
          <Button onClick={onNext}>{index === total - 1 ? 'Continue' : 'Next screen'}</Button>
        </div>
      </div>
    </Card>
  );
}

const cardStyle = {
  display: 'grid',
  gap: 'var(--space-3)',
};

const headerStyle = {
  display: 'grid',
  gap: '6px',
};

const footerStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
};

const actionStyle = {
  display: 'flex',
  gap: 'var(--space-2)',
  flexWrap: 'wrap',
};
