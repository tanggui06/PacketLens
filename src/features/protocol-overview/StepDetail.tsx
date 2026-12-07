import { useTranslation } from 'react-i18next';
import type { Step } from '../../domain/types';
import styles from './StepDetail.module.css';

interface StepDetailProps {
  step: Step | null;
}

export function StepDetail({ step }: StepDetailProps) {
  const { t } = useTranslation();

  return (
    <section
      className={styles.detail}
      aria-labelledby="step-detail-title"
      data-testid="step-detail"
    >
      <h2 id="step-detail-title" className={styles.sectionTitle}>
        {t('workspace.stepDetail')}
      </h2>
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
