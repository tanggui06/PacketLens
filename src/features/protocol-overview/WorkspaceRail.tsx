import { useTranslation } from 'react-i18next';
import type { Packet, ProtocolDefinition, Step } from '../../domain/types';
import { PacketInspector } from '../inspector/PacketInspector';
import { ProtocolOverview } from './ProtocolOverview';
import { StepDetail } from './StepDetail';
import styles from './WorkspaceRail.module.css';

interface WorkspaceRailProps {
  protocol: ProtocolDefinition;
  currentStep: Step | null;
  seenSteps: number;
  totalSteps: number;
  completed: boolean;
  inspectorOpen: boolean;
  currentPacket: Packet | null;
  revealedPackets: Packet[];
  onCloseInspector: () => void;
  onPreviousPacket: () => void;
  onNextPacket: () => void;
  onResetProgress: () => void;
}

export function WorkspaceRail({
  protocol,
  currentStep,
  seenSteps,
  totalSteps,
  completed,
  inspectorOpen,
  currentPacket,
  revealedPackets,
  onCloseInspector,
  onPreviousPacket,
  onNextPacket,
  onResetProgress,
}: WorkspaceRailProps) {
  const { t } = useTranslation();
  const packetIndex = currentPacket
    ? revealedPackets.findIndex((packet) => packet.id === currentPacket.id)
    : -1;

  return (
    <aside
      className={styles.rail}
      aria-label={t('workspace.contextRail')}
      data-testid="context-rail"
    >
      {inspectorOpen && currentPacket ? (
        <PacketInspector
          key={currentPacket.id}
          packet={currentPacket}
          canPrevious={packetIndex > 0}
          canNext={packetIndex >= 0 && packetIndex < revealedPackets.length - 1}
          onClose={onCloseInspector}
          onPrevious={onPreviousPacket}
          onNext={onNextPacket}
        />
      ) : (
        <>
          <ProtocolOverview
            protocol={protocol}
            seen={seenSteps}
            total={totalSteps}
            completed={completed}
            onResetProgress={onResetProgress}
          />
          <StepDetail step={currentStep} />
        </>
      )}
    </aside>
  );
}
