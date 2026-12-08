import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import type { ProtocolDefinition, Step } from '../../domain/types';
import styles from './CatalogSidebar.module.css';

interface CatalogSidebarProps {
  protocols: ProtocolDefinition[];
  activeProtocolId: string;
  currentStepId?: string;
  seenSteps: number[];
  onStepClick: (step: Step) => void;
  onProtocolSelect?: () => void;
}

export function CatalogSidebar({
  protocols,
  activeProtocolId,
  currentStepId,
  seenSteps,
  onStepClick,
  onProtocolSelect,
}: CatalogSidebarProps) {
  const { t } = useTranslation();

  return (
    <aside className={styles.sidebar} aria-label={t('catalog.title')} data-testid="catalog">
      <h2 className={styles.title}>{t('catalog.title')}</h2>
      <ul className={styles.protocols}>
        {protocols.map((protocol) => {
          const active = protocol.id === activeProtocolId;
          return (
            <li key={protocol.id}>
              <Link
                to={`/protocol/${protocol.id}`}
                className={active ? styles.activeProtocol : styles.protocol}
                aria-current={active ? 'page' : undefined}
                onClick={onProtocolSelect}
              >
                <span className={styles.protocolName}>{t(protocol.nameKey)}</span>
                <span className={styles.protocolGroup}>{protocol.group}</span>
              </Link>
              {active ? (
                <ol className={styles.steps} aria-label={t('workspace.steps')}>
                  {protocol.timeline.steps.map((step) => {
                    const current = step.id === currentStepId;
                    const seen = seenSteps.includes(step.index);
                    return (
                      <li key={step.id}>
                        <button
                          type="button"
                          className={current ? styles.activeStep : styles.step}
                          aria-current={current ? 'step' : undefined}
                          data-testid="step-button"
                          onClick={() => onStepClick(step)}
                        >
                          <span className={styles.stepIndex}>{step.index + 1}</span>
                          <span className={styles.stepTitle}>{t(step.titleKey)}</span>
                          {seen ? (
                            <span
                              className={styles.seen}
                              role="img"
                              aria-label={t('progress.seen')}
                            />
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              ) : null}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
