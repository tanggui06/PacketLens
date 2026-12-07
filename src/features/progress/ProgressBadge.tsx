import { useTranslation } from 'react-i18next';
import styles from './ProgressBadge.module.css';

interface ProgressBadgeProps {
  seen: number;
  total: number;
  completed: boolean;
}

export function ProgressBadge({ seen, total, completed }: ProgressBadgeProps) {
  const { t } = useTranslation();

  return (
    <div className={styles.badge} aria-live="polite">
      <span>
        {t('progress.seen')}: {seen}/{total}
      </span>
      {completed ? <strong>{t('progress.completed')}</strong> : null}
    </div>
  );
}
