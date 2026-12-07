import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export function NotFoundRoute() {
  const { t } = useTranslation();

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
