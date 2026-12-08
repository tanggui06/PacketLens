import { useTranslation } from 'react-i18next';
import type { ProtocolDefinition } from '../../domain/types';
import { formatMs } from '../../lib/time';
import { ProgressBadge } from '../progress/ProgressBadge';
import styles from './ProtocolOverview.module.css';

interface ProtocolOverviewProps {
  protocol: ProtocolDefinition;
  seen: number;
  total: number;
  completed: boolean;
  onResetProgress: () => void;
}

export function ProtocolOverview({
  protocol,
  seen,
  total,
  completed,
  onResetProgress,
}: ProtocolOverviewProps) {
  const { t } = useTranslation();
  const { steps, packets, durationMs } = protocol.timeline;
  const totalBytes = packets.reduce((sum, packet) => sum + packet.bytes.length, 0);
  const layers = [...new Set(packets[0]?.layers.map((layer) => layer.protocol) ?? [])];

  return (
    <section
      className={styles.overview}
      aria-labelledby="protocol-overview-title"
      data-testid="protocol-overview"
    >
      <header className={styles.header}>
        <h2 id="protocol-overview-title" className={styles.title}>
          {t('workspace.overview')}
        </h2>
        <div className={styles.headerActions}>
          <ProgressBadge seen={seen} total={total} completed={completed} />
          <button type="button" className={styles.reset} onClick={onResetProgress}>
            {t('progress.reset')}
          </button>
        </div>
      </header>
      <p className={styles.summary}>{t(protocol.summaryKey)}</p>

      <h3 className={styles.sectionTitle}>{t('workspace.facts')}</h3>
      <dl className={styles.facts} aria-label={t('workspace.facts')}>
        {protocol.facts.map((fact) => (
          <div key={fact.labelKey}>
            <dt>{t(fact.labelKey)}</dt>
            <dd>{fact.valueKey ? t(fact.valueKey) : fact.value}</dd>
          </div>
        ))}
      </dl>

      <h3 className={styles.sectionTitle}>{t('workspace.flow')}</h3>
      <ol className={styles.flow} aria-label={t('workspace.flow')}>
        {steps.map((step) => (
          <li key={step.id}>
            <span className={styles.flowIndex}>{step.index + 1}</span>
            <span className={styles.flowTitle}>{t(step.titleKey)}</span>
            <span className={styles.flowTime}>
              {formatMs(step.startMs)} – {formatMs(step.endMs)}
            </span>
          </li>
        ))}
      </ol>

      <h3 className={styles.sectionTitle}>{t('workspace.statistics')}</h3>
      <dl className={styles.stats} aria-label={t('workspace.statistics')}>
        <div>
          <dt>{t('workspace.statSteps')}</dt>
          <dd>{steps.length}</dd>
        </div>
        <div>
          <dt>{t('workspace.statPackets')}</dt>
          <dd>{packets.length}</dd>
        </div>
        <div>
          <dt>{t('workspace.statBytes')}</dt>
          <dd>{totalBytes} B</dd>
        </div>
        <div>
          <dt>{t('workspace.statDuration')}</dt>
          <dd>{formatMs(durationMs)}</dd>
        </div>
      </dl>

      <h3 className={styles.sectionTitle}>{t('workspace.layers')}</h3>
      <ul className={styles.layers} aria-label={t('workspace.layers')}>
        {layers.map((layer) => (
          <li key={layer}>{layer}</li>
        ))}
      </ul>
    </section>
  );
}
