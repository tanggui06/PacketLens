import { useTranslation } from 'react-i18next';
import type { Packet, ProtocolDefinition } from '../../domain/types';
import styles from './TopologyView.module.css';

interface InFlightPacket {
  packet: Packet;
  progress: number;
}

interface TopologyViewProps {
  protocol: ProtocolDefinition;
  inFlight: InFlightPacket[];
  currentPacket: Packet | null;
}

export function TopologyView({ protocol, inFlight, currentPacket }: TopologyViewProps) {
  const { t } = useTranslation();
  const nodes = new Map(protocol.scene.nodes.map((node) => [node.id, node]));

  return (
    <section className={styles.section} aria-labelledby="topology-title">
      <h2 id="topology-title" className={styles.title}>
        {t('topology.title')}
      </h2>
      <svg
        className={styles.canvas}
        viewBox="0 0 600 400"
        role="img"
        aria-label={t('topology.title')}
      >
        {protocol.scene.links.map((link) => {
          const from = nodes.get(link.fromNodeId);
          const to = nodes.get(link.toNodeId);
          if (!from || !to) return null;
          const active =
            currentPacket !== null &&
            ((currentPacket.srcNodeId === from.id && currentPacket.dstNodeId === to.id) ||
              (currentPacket.srcNodeId === to.id && currentPacket.dstNodeId === from.id));
          return (
            <line
              key={link.id}
              x1={from.position.x}
              y1={from.position.y}
              x2={to.position.x}
              y2={to.position.y}
              className={active ? styles.activeLink : styles.link}
              data-testid="topology-link"
              data-link-id={link.id}
              data-active={active || undefined}
            />
          );
        })}
        {inFlight.map(({ packet, progress }) => {
          const from = nodes.get(packet.srcNodeId);
          const to = nodes.get(packet.dstNodeId);
          if (!from || !to) return null;
          const x = from.position.x + (to.position.x - from.position.x) * progress;
          const y = from.position.y + (to.position.y - from.position.y) * progress;
          return (
            <g key={packet.id}>
              <circle cx={x} cy={y} r={6} className={styles.packetDot} />
              <text x={x + 10} y={y - 8} className={styles.packetLabel}>
                {packet.protocolLabel}
              </text>
            </g>
          );
        })}
        {protocol.scene.nodes.map((node) => {
          const current =
            currentPacket?.srcNodeId === node.id || currentPacket?.dstNodeId === node.id;
          return (
            <g
              key={node.id}
              data-testid="topology-node"
              data-node-id={node.id}
              data-state={current ? 'current' : undefined}
            >
              <circle
                cx={node.position.x}
                cy={node.position.y}
                r={current ? 28 : 24}
                className={current ? styles.currentNode : styles.node}
              />
              <text x={node.position.x} y={node.position.y + 42} className={styles.nodeLabel}>
                {t(node.labelKey)}
              </text>
              {node.address ? (
                <text x={node.position.x} y={node.position.y + 58} className={styles.nodeAddress}>
                  {node.address}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
    </section>
  );
}
