import EngineSmartInsightsList from "./EngineSmartInsightsList";

const VARIANT_CONFIG = {
  general: {
    label: 'GUIDANCE',
    emptyTitle: 'No guidance yet',
    emptyDescription: 'Keep logging to unlock clearer engine guidance.',
    hideWhenEmpty: true,
  },
  target: {
    label: 'TARGET GUIDANCE',
    emptyTitle: 'No target guidance yet',
    emptyDescription: 'Complete the core setup steps to see cleaner engine guidance.',
    hideWhenEmpty: true,
  },
};

export default function EngineGuidanceSection({
  insights = [],
  variant = 'general',
  label,
  emptyTitle,
  emptyDescription,
  hideWhenEmpty,
}) {
  const config = VARIANT_CONFIG[variant] || VARIANT_CONFIG.general;

  return (
    <EngineSmartInsightsList
      label={label || config.label}
      insights={insights}
      emptyTitle={emptyTitle || config.emptyTitle}
      emptyDescription={emptyDescription || config.emptyDescription}
      hideWhenEmpty={hideWhenEmpty ?? config.hideWhenEmpty}
    />
  );
}
