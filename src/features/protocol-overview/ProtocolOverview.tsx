import { useTranslation } from 'react-i18next';
import type { ProtocolDefinition } from '../../domain/types';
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

  return (
    <section className={styles.overview} aria-labelledby="protocol-overview-title">
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>{protocol.group.toUpperCase()}</p>
          <h1 id="protocol-overview-title" className={styles.title} data-testid="protocol-title">
            {t(protocol.nameKey)}
          </h1>
        </div>
        <div className={styles.headerActions}>
          <ProgressBadge seen={seen} total={total} completed={completed} />
          <button type="button" className={styles.reset} onClick={onResetProgress}>
            {t('progress.reset')}
          </button>
        </div>
      </header>
      <p className={styles.summary}>{t(protocol.summaryKey)}</p>

      <h2 className={styles.sectionTitle}>{t('workspace.overview')}</h2>
      <dl className={styles.facts} aria-label={t('workspace.facts')}>
        {protocol.facts.map((fact) => (
          <div key={fact.labelKey}>
            <dt>{t(fact.labelKey)}</dt>
            <dd>{fact.valueKey ? t(fact.valueKey) : fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
