import { useTranslation } from 'react-i18next';
import type { Step } from '../../domain/types';
import styles from './StepDetail.module.css';

interface StepDetailProps {
  step: Step | null;
  onBack: () => void;
}

export function StepDetail({ step, onBack }: StepDetailProps) {
  const { t } = useTranslation();

  return (
    <section
      className={styles.detail}
      aria-labelledby="step-detail-title"
      data-testid="step-detail"
    >
      <header className={styles.header}>
        <h2 id="step-detail-title" className={styles.sectionTitle}>
          {t('workspace.stepDetail')}
        </h2>
        <button type="button" className={styles.back} onClick={onBack}>
          {t('workspace.backToOverview')}
        </button>
      </header>
      {step ? (
        <>
          <h3 className={styles.title}>{t(step.titleKey)}</h3>
          {step.subtitleKey ? <p className={styles.subtitle}>{t(step.subtitleKey)}</p> : null}
          <p className={styles.description}>{t(step.descriptionKey)}</p>
        </>
      ) : (
        <p className={styles.muted}>{t('workspace.noStep')}</p>
      )}
    </section>
  );
}
