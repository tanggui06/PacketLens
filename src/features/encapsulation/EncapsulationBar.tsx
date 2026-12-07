import { useTranslation } from 'react-i18next';
import type { Packet } from '../../domain/types';
import styles from './EncapsulationBar.module.css';

interface EncapsulationBarProps {
  packet: Packet | null;
}

export function EncapsulationBar({ packet }: EncapsulationBarProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.section} aria-labelledby="encapsulation-title">
      <h2 id="encapsulation-title" className={styles.title}>
        {t('encapsulation.title')}
      </h2>
      {packet ? (
        <div className={styles.bar}>
          {packet.layers.map((layer) => {
            const length = layer.endByte - layer.startByte;
            return (
              <div
                key={layer.id}
                className={styles.segment}
                style={{ flexGrow: length }}
                title={`${layer.protocol}: ${length} B`}
              >
                <span>{layer.protocol}</span>
                <small>{length} B</small>
              </div>
            );
          })}
        </div>
      ) : (
        <p className={styles.empty}>{t('inspector.noPacket')}</p>
      )}
    </section>
  );
}
