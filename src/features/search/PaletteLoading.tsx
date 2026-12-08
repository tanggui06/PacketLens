import { useTranslation } from 'react-i18next';
import styles from './PaletteLoading.module.css';

export function PaletteLoading() {
  const { t } = useTranslation();

  return (
    <div className={styles.backdrop}>
      <p className={styles.panel} role="status" aria-live="polite">
        {t('common.loading')}
      </p>
    </div>
  );
}
