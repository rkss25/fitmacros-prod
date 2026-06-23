import { useState } from 'react';

import LogSectionCard from '../../../components/ui/LogSectionCard';
import { appIcons } from '../../../components/ui/appIcons';
import ProjectionBodyGoalSection from './ProjectionBodyGoalSection';
import ProjectionMacroSection from './ProjectionMacroSection';
import ProjectionPlanningSection from './ProjectionPlanningSection';

import styles from './ProjectionInputsPanel.module.css';

export default function ProjectionInputsPanel({
  scenario,
  referenceMetrics,
  onUpdateField,
  targetValidation,
  onResetToProfile,
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <LogSectionCard
      icon={appIcons.projection.configuration}
      title="Configuration"
      metaText="Adjust the profile, targets, and timeline used by the simulator."
      expanded={expanded}
      onToggle={() => setExpanded((current) => !current)}
      bodyClassName={styles.panelBody}
      headerActions={[
        {
          key: 'reset',
          icon: appIcons.projection.reset,
          title: 'Reset simulator configuration',
          'aria-label': 'Reset simulator configuration',
          onClick: onResetToProfile,
        },
      ]}
    >
      <div className={styles.panelStack}>
        <ProjectionBodyGoalSection
          scenario={scenario}
          referenceMetrics={referenceMetrics}
          onUpdateField={onUpdateField}
        />

        <ProjectionMacroSection
          scenario={scenario}
          onUpdateField={onUpdateField}
          targetValidation={targetValidation}
        />

        <ProjectionPlanningSection
          scenario={scenario}
          referenceMetrics={referenceMetrics}
          onUpdateField={onUpdateField}
        />
      </div>
    </LogSectionCard>
  );
}
