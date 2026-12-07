import { useTranslation } from 'react-i18next';

export function ErrorFallback() {
  const { t } = useTranslation();

  return (
    <div className="page" role="alert">
      <h1 className="page-title">{t('app.errorHeading')}</h1>
      <p className="page-text">{t('app.errorSummary')}</p>
    </div>
  );
}
