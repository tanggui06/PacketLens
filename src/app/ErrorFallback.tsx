import { useTranslation } from 'react-i18next';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export function ErrorFallback() {
  const { t } = useTranslation();
  useDocumentTitle(`${t('app.errorHeading')} · ${t('app.title')}`);

  return (
    <main id="main-content" className="page">
      <div role="alert">
        <h1 className="page-title">{t('app.errorHeading')}</h1>
        <p className="page-text">{t('app.errorSummary')}</p>
      </div>
    </main>
  );
}
