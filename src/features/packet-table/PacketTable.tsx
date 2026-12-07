import { useTranslation } from 'react-i18next';
import type { Packet, ProtocolDefinition } from '../../domain/types';
import { formatMs } from '../../lib/time';
import styles from './PacketTable.module.css';

interface PacketTableProps {
  protocol: ProtocolDefinition;
  packets: Packet[];
  currentPacket: Packet | null;
  onSelect: (packet: Packet) => void;
}

export function PacketTable({ protocol, packets, currentPacket, onSelect }: PacketTableProps) {
  const { t } = useTranslation();
  const nodes = new Map(protocol.scene.nodes.map((node) => [node.id, node]));

  return (
    <section className={styles.tableSection} aria-labelledby="packet-table-title">
      <h2 id="packet-table-title" className={styles.title}>
        {t('packetTable.title')}
      </h2>
      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{t('packetTable.number')}</th>
              <th scope="col">{t('packetTable.time')}</th>
              <th scope="col">{t('packetTable.source')}</th>
              <th scope="col">{t('packetTable.destination')}</th>
              <th scope="col">{t('packetTable.protocol')}</th>
              <th scope="col">{t('packetTable.length')}</th>
              <th scope="col">{t('packetTable.info')}</th>
            </tr>
          </thead>
          <tbody>
            {packets.map((packet, index) => {
              const source = nodes.get(packet.srcNodeId);
              const destination = nodes.get(packet.dstNodeId);
              const isCurrent = packet.id === currentPacket?.id;

              return (
                <tr
                  key={packet.id}
                  className={isCurrent ? styles.current : undefined}
                  aria-selected={isCurrent}
                  data-testid="packet-row"
                  tabIndex={0}
                  onClick={() => onSelect(packet)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelect(packet);
                    }
                  }}
                >
                  <td>{index + 1}</td>
                  <td className={styles.mono}>{formatMs(packet.arriveMs)}</td>
                  <td>{source ? t(source.labelKey) : packet.srcNodeId}</td>
                  <td>{destination ? t(destination.labelKey) : packet.dstNodeId}</td>
                  <td>{packet.protocolLabel}</td>
                  <td className={styles.mono}>{packet.bytes.length} B</td>
                  <td>{t(packet.infoKey)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {packets.length === 0 ? <p className={styles.empty}>{t('packetTable.empty')}</p> : null}
      </div>
    </section>
  );
}
