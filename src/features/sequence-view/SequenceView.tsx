import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { Packet, ProtocolDefinition } from '../../domain/types';
import styles from './SequenceView.module.css';

interface SequenceViewProps {
  protocol: ProtocolDefinition;
  revealedPackets: Packet[];
  currentPacket: Packet | null;
}

export function SequenceView({ protocol, revealedPackets, currentPacket }: SequenceViewProps) {
  const { t } = useTranslation();
  const descriptionId = `sequence-description-${useId().replace(/:/g, '')}`;
  const nodes = protocol.scene.nodes;
  const nodeIndex = new Map(nodes.map((node, index) => [node.id, index]));
  const packetIndex = new Map(protocol.timeline.packets.map((packet, index) => [packet.id, index]));
  const width = 720;
  const left = 80;
  const gap = nodes.length > 1 ? (width - left * 2) / (nodes.length - 1) : 0;
  const xFor = (nodeId: string) => left + (nodeIndex.get(nodeId) ?? 0) * gap;

  return (
    <section
      className={styles.section}
      aria-label={t('sequence.title')}
      data-testid="sequence-view"
    >
      <svg
        className={styles.canvas}
        viewBox="0 0 720 460"
        role="img"
        aria-label={t('sequence.title')}
        aria-describedby={descriptionId}
      >
        <title>{t('sequence.title')}</title>
        <desc id={descriptionId}>
          {t('sequence.description', {
            protocol: t(protocol.nameKey),
            participants: nodes.length,
            messages: revealedPackets.length,
          })}
        </desc>
        {nodes.map((node) => {
          const x = xFor(node.id);
          return (
            <g key={node.id}>
              <line x1={x} y1={54} x2={x} y2={420} className={styles.lifeline} />
              <text x={x} y={34} className={styles.participant}>
                {t(node.labelKey)}
              </text>
            </g>
          );
        })}
        {revealedPackets.map((packet) => {
          const x1 = xFor(packet.srcNodeId);
          const x2 = xFor(packet.dstNodeId);
          const y = 80 + (packetIndex.get(packet.id) ?? 0) * 40;
          const current = packet.id === currentPacket?.id;
          return (
            <g
              key={packet.id}
              className={current ? styles.currentMessage : undefined}
              data-testid="sequence-message"
              data-current={current || undefined}
            >
              <line
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                className={current ? styles.currentLine : styles.messageLine}
                markerEnd="url(#arrow)"
              />
              <text x={(x1 + x2) / 2} y={y - 6} className={styles.messageLabel}>
                {packet.protocolLabel}
              </text>
            </g>
          );
        })}
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" className={styles.arrow} />
          </marker>
        </defs>
      </svg>
    </section>
  );
}
