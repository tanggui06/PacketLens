import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

export function ProtocolRoute() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();

  return (
    <section className="page">
      <h1 className="page-title">{t('protocol.heading')}</h1>
      <p className="page-text">{t('protocol.placeholder', { id: id ?? '' })}</p>
    </section>
  );
}
