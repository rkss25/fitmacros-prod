import { useState } from 'react';

import Button from '../../../components/ui/Button';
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
  onToggleMacroMode,
  targetValidation,
  onApplyAdaptivePlan,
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
          onToggleMacroMode={onToggleMacroMode}
          targetValidation={targetValidation}
        />

        <ProjectionPlanningSection
          scenario={scenario}
          referenceMetrics={referenceMetrics}
          onUpdateField={onUpdateField}
        />

        <div className={styles.actionsCard} aria-label="Configuration actions">
          <p className={styles.actionsText}>Reset to your saved profile or apply the adaptive target for this scenario.</p>
          <div className={styles.actionButtonGrid}>
            <Button variant="secondary" fullWidth onClick={onResetToProfile} className={styles.actionButton}>
              Reset
            </Button>
            <Button variant="secondary" fullWidth onClick={onApplyAdaptivePlan} className={styles.actionButton}>
              Adaptive
            </Button>
          </div>
        </div>
      </div>
    </LogSectionCard>
  );
}
