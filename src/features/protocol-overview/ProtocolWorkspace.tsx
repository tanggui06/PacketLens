import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { usePlaybackStore } from '../../app/store/playback';
import { useProgressStore } from '../../app/store/progress';
import type { Packet, ProtocolDefinition, Step } from '../../domain/types';
import {
  getCurrentPacket,
  getCurrentStep,
  getInFlightPackets,
  getNextPacketArrival,
  getPacketTravelProgress,
  getPreviousPacketArrival,
  getRevealedPackets,
  getStepByIndex,
} from '../../engines/playback/selectors';
import { EncapsulationBar } from '../encapsulation/EncapsulationBar';
import { PacketInspector } from '../inspector/PacketInspector';
import { PacketTable } from '../packet-table/PacketTable';
import { ProgressBadge } from '../progress/ProgressBadge';
import { SequenceView } from '../sequence-view/SequenceView';
import { TimelineControls } from '../timeline/TimelineControls';
import { usePlaybackClock } from '../timeline/usePlaybackClock';
import { TopologyView } from '../topology-view/TopologyView';
import styles from './ProtocolWorkspace.module.css';

interface ProtocolWorkspaceProps {
  protocol: ProtocolDefinition;
}

const EMPTY_SEEN: number[] = [];

export function ProtocolWorkspace({ protocol }: ProtocolWorkspaceProps) {
  const { t } = useTranslation();
  const { timeline } = protocol;
  const durationMs = timeline.durationMs;

  const virtualTimeMs = usePlaybackStore((state) => state.virtualTimeMs);
  const status = usePlaybackStore((state) => state.status);
  const speed = usePlaybackStore((state) => state.speed);
  const inspectorOpen = usePlaybackStore((state) => state.inspectorOpen);
  const seek = usePlaybackStore((state) => state.seek);
  const play = usePlaybackStore((state) => state.play);
  const pause = usePlaybackStore((state) => state.pause);
  const replay = usePlaybackStore((state) => state.replay);
  const reset = usePlaybackStore((state) => state.reset);
  const setSpeed = usePlaybackStore((state) => state.setSpeed);
  const openInspector = usePlaybackStore((state) => state.openInspector);
  const closeInspector = usePlaybackStore((state) => state.closeInspector);
  const setActiveStep = usePlaybackStore((state) => state.setActiveStep);

  const seenSteps = useProgressStore(
    (state) => state.protocols[protocol.id]?.seenSteps ?? EMPTY_SEEN,
  );
  const completed = useProgressStore((state) => state.protocols[protocol.id]?.completed ?? false);
  const markSeen = useProgressStore((state) => state.markSeen);
  const setLastProtocol = useProgressStore((state) => state.setLastProtocol);
  const setLastStep = useProgressStore((state) => state.setLastStep);
  const markCompleted = useProgressStore((state) => state.markCompleted);
  const resetProtocol = useProgressStore((state) => state.resetProtocol);

  usePlaybackClock(durationMs);

  const currentStep = getCurrentStep(timeline, virtualTimeMs);
  const revealedPackets = getRevealedPackets(timeline, virtualTimeMs);
  const currentPacket = getCurrentPacket(timeline, virtualTimeMs);
  const inFlight = useMemo(
    () =>
      getInFlightPackets(timeline, virtualTimeMs).map((packet) => ({
        packet,
        progress: getPacketTravelProgress(packet, virtualTimeMs),
      })),
    [timeline, virtualTimeMs],
  );
  const previousArrival = getPreviousPacketArrival(timeline, virtualTimeMs);
  const nextArrival = getNextPacketArrival(timeline, virtualTimeMs);

  const lastTimeRef = useRef(virtualTimeMs);
  const restoredRef = useRef<string | null>(null);

  useEffect(() => {
    if (restoredRef.current === protocol.id) return;
    restoredRef.current = protocol.id;
    setLastProtocol(protocol.id);

    const entry = useProgressStore.getState().protocols[protocol.id];
    const step = getStepByIndex(timeline, entry?.lastStepIndex);
    if (step) {
      seek(step.startMs, durationMs);
      setActiveStep(step.id);
      lastTimeRef.current = step.startMs;
    }
  }, [protocol.id, timeline, durationMs, seek, setActiveStep, setLastProtocol]);

  useEffect(() => {
    const previous = lastTimeRef.current;
    lastTimeRef.current = virtualTimeMs;

    if (!((status === 'playing' || status === 'ended') && virtualTimeMs > previous)) {
      return;
    }

    const crossed = timeline.steps.filter(
      (step) => previous < step.endMs && virtualTimeMs >= step.endMs,
    );
    if (crossed.length === 0) return;

    const nextSeen = new Set(seenSteps);
    for (const step of crossed) {
      nextSeen.add(step.index);
      markSeen(protocol.id, step.index);
    }

    const active = getCurrentStep(timeline, virtualTimeMs);
    if (active) setLastStep(protocol.id, active.index);

    if (nextSeen.size === timeline.steps.length && virtualTimeMs >= durationMs) {
      markCompleted(protocol.id);
    }
  }, [
    virtualTimeMs,
    status,
    timeline,
    durationMs,
    protocol.id,
    seenSteps,
    markSeen,
    setLastStep,
    markCompleted,
  ]);

  const setTime = (timeMs: number) => {
    lastTimeRef.current = timeMs;
    seek(timeMs, durationMs);
    const step = getCurrentStep(timeline, timeMs);
    if (step) setLastStep(protocol.id, step.index);
  };

  const handleStepClick = (step: Step) => {
    pause();
    setTime(step.startMs);
    setActiveStep(step.id);
    markSeen(protocol.id, step.index);
    setLastStep(protocol.id, step.index);
  };

  const handlePacketClick = (packet: Packet) => {
    pause();
    setTime(packet.arriveMs);
    openInspector();
  };

  const handleNext = (markCrossed: boolean) => {
    if (nextArrival === null) return;
    pause();

    if (markCrossed) {
      const nextSeen = new Set(seenSteps);
      for (const step of timeline.steps) {
        if (virtualTimeMs < step.endMs && nextArrival >= step.endMs) {
          nextSeen.add(step.index);
          markSeen(protocol.id, step.index);
        }
      }
      if (nextSeen.size === timeline.steps.length && nextArrival >= durationMs) {
        markCompleted(protocol.id);
      }
    }

    setTime(nextArrival);
  };

  const handlePrevious = () => {
    if (previousArrival === null) return;
    pause();
    setTime(previousArrival);
  };

  const handlePlayPause = () => {
    if (status === 'playing') {
      pause();
      return;
    }
    if (virtualTimeMs >= durationMs) lastTimeRef.current = 0;
    play(durationMs);
  };

  const handleReplay = () => {
    replay();
    lastTimeRef.current = 0;
    setActiveStep(null);
  };

  const handleReset = () => {
    reset();
    lastTimeRef.current = 0;
    setActiveStep(null);
  };

  const handleInspectorPrevious = () => {
    const index = revealedPackets.findIndex((packet) => packet.id === currentPacket?.id);
    const packet = index > 0 ? revealedPackets[index - 1] : undefined;
    if (packet) handlePacketClick(packet);
  };

  const handleInspectorNext = () => {
    const index = revealedPackets.findIndex((packet) => packet.id === currentPacket?.id);
    const packet = index >= 0 ? revealedPackets[index + 1] : undefined;
    if (packet) handlePacketClick(packet);
  };

  return (
    <article className={styles.workspace} data-testid="protocol-workspace">
      <header className={styles.header}>
        <div>
          <p className={styles.kicker}>{protocol.group.toUpperCase()}</p>
          <h1 className={styles.title} data-testid="protocol-title">
            {t(protocol.nameKey)}
          </h1>
          <p className={styles.summary}>{t(protocol.summaryKey)}</p>
        </div>
        <ProgressBadge
          seen={seenSteps.length}
          total={timeline.steps.length}
          completed={completed}
        />
      </header>

      <dl className={styles.facts} aria-label={t('workspace.facts')}>
        {protocol.facts.map((fact) => (
          <div key={fact.labelKey}>
            <dt>{t(fact.labelKey)}</dt>
            <dd>{fact.valueKey ? t(fact.valueKey) : fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.grid}>
        <aside className={styles.sidebar} aria-label={t('workspace.steps')}>
          <h2 className={styles.sectionTitle}>{t('workspace.steps')}</h2>
          <ol className={styles.steps}>
            {timeline.steps.map((step) => {
              const isCurrent = step.id === currentStep?.id;
              const isSeen = seenSteps.includes(step.index);
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    className={isCurrent ? styles.activeStep : styles.step}
                    aria-current={isCurrent ? 'step' : undefined}
                    data-testid="step-button"
                    onClick={() => handleStepClick(step)}
                  >
                    <span className={styles.stepIndex}>{step.index + 1}</span>
                    <span>{t(step.titleKey)}</span>
                    {isSeen ? <span className={styles.seenDot} aria-hidden="true" /> : null}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className={styles.stepDetail} data-testid="step-detail">
            <h2 className={styles.sectionTitle}>{t('workspace.stepDetail')}</h2>
            {currentStep ? (
              <>
                <h3>{t(currentStep.titleKey)}</h3>
                {currentStep.subtitleKey ? (
                  <p className={styles.subtitle}>{t(currentStep.subtitleKey)}</p>
                ) : null}
                <p>{t(currentStep.descriptionKey)}</p>
              </>
            ) : (
              <p className={styles.muted}>{t('workspace.noStep')}</p>
            )}
            <button
              type="button"
              className={styles.resetProgress}
              onClick={() => resetProtocol(protocol.id)}
            >
              {t('progress.reset')}
            </button>
          </div>
        </aside>

        <div className={styles.stage}>
          <TopologyView protocol={protocol} inFlight={inFlight} currentPacket={currentPacket} />
          <SequenceView
            protocol={protocol}
            revealedPackets={revealedPackets}
            currentPacket={currentPacket}
          />
          <TimelineControls
            timeMs={virtualTimeMs}
            durationMs={durationMs}
            status={status}
            speed={speed}
            onPlay={handlePlayPause}
            onPause={pause}
            onPreviousPacket={handlePrevious}
            onNextPacket={() => handleNext(true)}
            onSingleStep={() => handleNext(true)}
            onSeek={setTime}
            onReplay={handleReplay}
            onReset={handleReset}
            onSpeedChange={setSpeed}
          />
          <PacketTable
            protocol={protocol}
            packets={revealedPackets}
            currentPacket={currentPacket}
            onSelect={handlePacketClick}
          />
          {inspectorOpen ? (
            currentPacket ? (
              <PacketInspector
                packet={currentPacket}
                canPrevious={
                  revealedPackets.findIndex((packet) => packet.id === currentPacket.id) > 0
                }
                canNext={
                  revealedPackets.findIndex((packet) => packet.id === currentPacket.id) <
                  revealedPackets.length - 1
                }
                onClose={closeInspector}
                onPrevious={handleInspectorPrevious}
                onNext={handleInspectorNext}
              />
            ) : (
              <section className={styles.noInspector}>{t('inspector.noPacket')}</section>
            )
          ) : null}
          <EncapsulationBar packet={currentPacket} />
        </div>
      </div>
    </article>
  );
}
