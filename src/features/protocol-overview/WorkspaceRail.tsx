import { useTranslation } from 'react-i18next';
import type { ProtocolDefinition, Step } from '../../domain/types';
import { ProtocolOverview } from './ProtocolOverview';
import { StepDetail } from './StepDetail';
import styles from './WorkspaceRail.module.css';

interface WorkspaceRailProps {
  protocol: ProtocolDefinition;
  currentStep: Step | null;
  seenSteps: number;
  totalSteps: number;
  completed: boolean;
  detailMode: 'overview' | 'step';
  onShowOverview: () => void;
  onResetProgress: () => void;
}

export function WorkspaceRail({
  protocol,
  currentStep,
  seenSteps,
  totalSteps,
  completed,
  detailMode,
  onShowOverview,
  onResetProgress,
}: WorkspaceRailProps) {
  const { t } = useTranslation();

  return (
    <aside
      className={styles.rail}
      aria-label={t('workspace.contextRail')}
      data-testid="context-rail"
    >
      {detailMode === 'step' ? (
        <StepDetail step={currentStep} onBack={onShowOverview} />
      ) : (
        <ProtocolOverview
          protocol={protocol}
          seen={seenSteps}
          total={totalSteps}
          completed={completed}
          onResetProgress={onResetProgress}
        />
      )}
    </aside>
  );
}
