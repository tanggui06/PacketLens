import { useTranslation } from 'react-i18next';
import styles from './RouteLoading.module.css';

export function RouteLoading() {
  const { t } = useTranslation();

  return (
    <section aria-busy="true">
      <h1 className="visually-hidden">{t('common.loading')}</h1>
      <p className={styles.loading} role="status" aria-live="polite">
        {t('common.loading')}
      </p>
    </section>
  );
}
