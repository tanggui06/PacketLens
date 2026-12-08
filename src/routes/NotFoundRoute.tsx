import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../lib/useDocumentTitle';

export function NotFoundRoute() {
  const { t } = useTranslation();
  useDocumentTitle(`${t('notFound.heading')} · ${t('app.title')}`);

  return (
    <section className="page">
      <h1 className="page-title">{t('notFound.heading')}</h1>
      <p className="page-text">{t('notFound.summary')}</p>
      <Link className="text-link" to="/">
        {t('notFound.back')}
      </Link>
    </section>
  );
}
