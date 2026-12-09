import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Packet, ProtocolDefinition } from '../../domain/types';
import { packetAccent, type PacketAccent } from '../../lib/packetAccent';
import { formatMs } from '../../lib/time';
import styles from './PacketTable.module.css';

const ACCENT_CLASS: Record<PacketAccent, string> = {
  control: styles.accentControl,
  request: styles.accentRequest,
  response: styles.accentResponse,
};

interface PacketTableProps {
  protocol: ProtocolDefinition;
  packets: Packet[];
  currentPacket: Packet | null;
  currentStepId?: string;
  onSelect: (packet: Packet) => void;
}

export function PacketTable({
  protocol,
  packets,
  currentPacket,
  currentStepId,
  onSelect,
}: PacketTableProps) {
  const { t } = useTranslation();
  const nodes = new Map(protocol.scene.nodes.map((node) => [node.id, node]));
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const currentRowRef = useRef<HTMLTableRowElement | null>(null);

  useEffect(() => {
    const scroll = scrollRef.current;
    const row = currentRowRef.current;
    if (!scroll || !row) return;

    const headerHeight = scroll.querySelector('thead')?.getBoundingClientRect().height ?? 0;
    const scrollRect = scroll.getBoundingClientRect();
    const rowRect = row.getBoundingClientRect();
    const rowTop = rowRect.top - scrollRect.top + scroll.scrollTop;
    const rowBottom = rowTop + rowRect.height;
    const viewTop = scroll.scrollTop + headerHeight;
    const viewBottom = scroll.scrollTop + scroll.clientHeight;

    if (rowTop < viewTop) {
      scroll.scrollTop = Math.max(0, rowTop - headerHeight);
    } else if (rowBottom > viewBottom) {
      scroll.scrollTop = rowBottom - scroll.clientHeight;
    }
  }, [currentPacket?.id]);

  return (
    <section className={styles.tableSection} aria-labelledby="packet-table-title">
      <div className={styles.header}>
        <h2 id="packet-table-title" className={styles.title}>
          {t('packetTable.title')}
        </h2>
        <ul className={styles.legend} aria-label={t('packetTable.legend')}>
          <li>
            <span className={`${styles.dot} ${styles.accentControl}`} aria-hidden="true" />
            {t('packetTable.legendControl')}
          </li>
          <li>
            <span className={`${styles.dot} ${styles.accentRequest}`} aria-hidden="true" />
            {t('packetTable.legendRequest')}
          </li>
          <li>
            <span className={`${styles.dot} ${styles.accentResponse}`} aria-hidden="true" />
            {t('packetTable.legendResponse')}
          </li>
        </ul>
      </div>
      <div
        ref={scrollRef}
        className={styles.scroll}
        tabIndex={0}
        role="region"
        aria-label={t('packetTable.scrollRegion')}
        data-testid="packet-table-scroll"
      >
        <table className={styles.table}>
          <colgroup>
            <col className={styles.colNumber} />
            <col className={styles.colTime} />
            <col className={styles.colSource} />
            <col className={styles.colDestination} />
            <col className={styles.colProtocol} />
            <col className={styles.colLength} />
            <col className={styles.colInfo} />
          </colgroup>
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
              const inStep = currentStepId !== undefined && packet.stepId === currentStepId;
              const sourceName = source ? t(source.labelKey) : packet.srcNodeId;
              const destinationName = destination ? t(destination.labelKey) : packet.dstNodeId;

              return (
                <tr
                  key={packet.id}
                  ref={isCurrent ? currentRowRef : undefined}
                  className={[inStep ? styles.inStep : '', isCurrent ? styles.current : '']
                    .filter(Boolean)
                    .join(' ')}
                  aria-selected={isCurrent}
                  data-testid="packet-row"
                  data-state={isCurrent ? 'current' : inStep ? 'step' : undefined}
                  data-step-active={inStep || undefined}
                  data-delivery={packet.delivery}
                  data-retransmission={packet.retransmissionOf ? 'true' : undefined}
                  tabIndex={0}
                  onClick={() => onSelect(packet)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelect(packet);
                    }
                  }}
                >
                  <td>
                    <span
                      className={`${styles.numberBadge} ${ACCENT_CLASS[packetAccent(packet, protocol)]}`}
                    >
                      {index + 1}
                    </span>
                  </td>
                  <td className={styles.mono}>{formatMs(packet.arriveMs)}</td>
                  <td title={source?.address ?? sourceName}>
                    <span className={styles.cellName}>{sourceName}</span>
                    {source?.address ? (
                      <small className={styles.cellAddress}>{source.address}</small>
                    ) : null}
                  </td>
                  <td title={destination?.address ?? destinationName}>
                    <span className={styles.cellName}>{destinationName}</span>
                    {destination?.address ? (
                      <small className={styles.cellAddress}>{destination.address}</small>
                    ) : null}
                  </td>
                  <td>{packet.protocolLabel}</td>
                  <td className={styles.mono}>{packet.bytes.length} B</td>
                  <td className={styles.info}>
                    {packet.delivery === 'lost' ? (
                      <span className={styles.statusLost}>{t('packetTable.lost')}</span>
                    ) : null}
                    {packet.retransmissionOf ? (
                      <span className={styles.statusRetransmission}>
                        {t('packetTable.retransmission')}
                      </span>
                    ) : null}
                    {t(packet.infoKey)}
                  </td>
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
