import { useTranslation } from 'react-i18next';

export function HomeRoute() {
  const { t } = useTranslation();

  return (
    <section className="page">
      <p className="page-kicker">{t('app.kicker')}</p>
      <h1 className="page-title">{t('home.heading')}</h1>
      <p className="page-text">{t('home.summary')}</p>
    </section>
  );
}
