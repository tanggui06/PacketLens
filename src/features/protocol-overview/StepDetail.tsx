import { useTranslation } from 'react-i18next';
import type { Packet, SceneNode, Step } from '../../domain/types';
import { formatMs } from '../../lib/time';
import styles from './StepDetail.module.css';

interface StepDetailProps {
  step: Step | null;
  totalSteps: number;
  packets: Packet[];
  nodes: SceneNode[];
  onBack: () => void;
}

export function StepDetail({ step, totalSteps, packets, nodes, onBack }: StepDetailProps) {
  const { t } = useTranslation();
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const labelFor = (nodeId: string) => {
    const node = nodesById.get(nodeId);
    return node ? t(node.labelKey) : nodeId;
  };

  const firstPacket = packets[0];
  const bidirectional =
    firstPacket !== undefined &&
    packets.some(
      (packet) =>
        packet.srcNodeId === firstPacket.dstNodeId && packet.dstNodeId === firstPacket.srcNodeId,
    );
  const direction =
    firstPacket === undefined
      ? null
      : bidirectional
        ? t('workspace.stepFact.directionBoth', {
            from: labelFor(firstPacket.srcNodeId),
            to: labelFor(firstPacket.dstNodeId),
          })
        : t('workspace.stepFact.directionOneWay', {
            from: labelFor(firstPacket.srcNodeId),
            to: labelFor(firstPacket.dstNodeId),
          });
  const protocols = [...new Set(packets.map((packet) => packet.protocolLabel))].join(' / ');

  return (
    <section
      className={styles.detail}
      aria-labelledby="step-detail-title"
      data-testid="step-detail"
    >
      <header className={styles.header}>
        <h2 id="step-detail-title" className={styles.sectionTitle}>
          {t('workspace.stepDetail')}
        </h2>
        <button type="button" className={styles.back} onClick={onBack}>
          {t('workspace.backToOverview')}
        </button>
      </header>
      {step ? (
        <>
          <p className={styles.progress}>
            {t('workspace.stepProgress', { current: step.index + 1, total: totalSteps })}
          </p>
          <h3 className={styles.title}>{t(step.titleKey)}</h3>
          {step.subtitleKey ? <p className={styles.subtitle}>{t(step.subtitleKey)}</p> : null}
          <p className={styles.description}>{t(step.descriptionKey)}</p>
          <dl
            className={styles.facts}
            aria-label={t('workspace.stepDetail')}
            data-testid="step-facts"
          >
            <div>
              <dt>{t('workspace.stepFact.time')}</dt>
              <dd>
                {formatMs(step.startMs)} – {formatMs(step.endMs)}
              </dd>
            </div>
            {direction ? (
              <div>
                <dt>{t('workspace.stepFact.direction')}</dt>
                <dd>{direction}</dd>
              </div>
            ) : null}
            <div>
              <dt>{t('workspace.stepFact.packets')}</dt>
              <dd>{packets.length}</dd>
            </div>
            <div>
              <dt>{t('workspace.stepFact.protocol')}</dt>
              <dd>{protocols || '—'}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className={styles.muted}>{t('workspace.noStep')}</p>
      )}
    </section>
  );
}
