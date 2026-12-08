import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useProgressStore } from '../app/store/progress';
import { PROTOCOL_SUMMARIES } from '../data/manifest';
import { useDocumentTitle } from '../lib/useDocumentTitle';
import styles from './HomeRoute.module.css';

export function HomeRoute() {
  const { t } = useTranslation();
  useDocumentTitle(`${t('app.title')} · ${t('app.kicker')}`);
  const protocolProgress = useProgressStore((state) => state.protocols);
  const lastProtocolId = useProgressStore((state) => state.lastProtocolId);

  const completed = Object.values(protocolProgress).filter((entry) => entry.completed).length;
  const inProgress = Object.values(protocolProgress).filter(
    (entry) => !entry.completed && entry.seenSteps.length > 0,
  ).length;
  const hasProgress = completed > 0 || inProgress > 0;
  const knownLastProtocol = PROTOCOL_SUMMARIES.find((protocol) => protocol.id === lastProtocolId);
  const lastEntry = knownLastProtocol ? protocolProgress[knownLastProtocol.id] : undefined;
  const continueTo = knownLastProtocol
    ? `/protocol/${knownLastProtocol.id}${
        lastEntry?.lastStepIndex !== undefined ? `/step/${lastEntry.lastStepIndex + 1}` : ''
      }`
    : '/protocol/dns';

  return (
    <section className="page">
      <p className="page-kicker">{t('app.kicker')}</p>
      <h1 className="page-title">{t('home.heading')}</h1>
      <p className="page-text">{t('home.summary')}</p>

      {hasProgress ? (
        <section
          className={styles.progress}
          aria-labelledby="home-progress-title"
          data-testid="home-progress"
        >
          <h2 id="home-progress-title" className={styles.progressTitle}>
            {t('home.progressTitle')}
          </h2>
          <p className={styles.progressText}>
            {t('home.completedSummary', { completed, total: PROTOCOL_SUMMARIES.length })}
          </p>
          {inProgress > 0 ? (
            <p className={styles.progressText}>{t('home.inProgress', { count: inProgress })}</p>
          ) : null}
          <Link className={styles.startLink} to={continueTo} data-testid="home-continue">
            {t('home.continue')}
          </Link>
        </section>
      ) : (
        <Link className={styles.startLink} to="/protocol/dns" data-testid="home-start">
          {t('home.start')}
        </Link>
      )}
    </section>
  );
}
