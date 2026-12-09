import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { usePlaybackStore } from '../../app/store/playback';
import { usePreferencesStore } from '../../app/store/preferences';
import { useProgressStore } from '../../app/store/progress';
import { useUiStore } from '../../app/store/ui';
import { PROTOCOLS } from '../../data/registry';
import type { Packet, ProtocolDefinition, Step } from '../../domain/types';
import { BOUNCE_MS } from '../../engines/topology/edges';
import {
  getCurrentPacket,
  getCurrentStep,
  getNextPacketArrival,
  getPreviousPacketArrival,
  getRevealedPackets,
  getStepByIndex,
} from '../../engines/playback/selectors';
import { useDialogA11y } from '../../lib/useDialogA11y';
import { useDocumentTitle } from '../../lib/useDocumentTitle';
import { useMediaQuery } from '../../lib/useMediaQuery';
import { useTabList } from '../../lib/useTabList';
import { CatalogSidebar } from '../catalog/CatalogSidebar';
import { EncapsulationBar } from '../encapsulation/EncapsulationBar';
import { PacketInspector } from '../inspector/PacketInspector';
import { PacketTable } from '../packet-table/PacketTable';
import { SequenceView } from '../sequence-view/SequenceView';
import { TimelineControls } from '../timeline/TimelineControls';
import { usePlaybackClock } from '../timeline/usePlaybackClock';
import { TopologyView } from '../topology-view/TopologyView';
import { WorkspaceRail } from './WorkspaceRail';
import styles from './ProtocolWorkspace.module.css';

interface ProtocolWorkspaceProps {
  protocol: ProtocolDefinition;
  initialStepNumber?: number;
  initialView?: 'topology' | 'sequence';
  initialPacketId?: string;
  initialFieldId?: string;
}

const EMPTY_SEEN: number[] = [];

export function ProtocolWorkspace({
  protocol,
  initialStepNumber,
  initialView = 'topology',
  initialPacketId,
  initialFieldId,
}: ProtocolWorkspaceProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { timeline } = protocol;
  const durationMs = timeline.durationMs;
  const [view, setView] = useState<'topology' | 'sequence'>(initialView);
  const [detailView, setDetailView] = useState<{
    protocolId: string;
    mode: 'overview' | 'step';
  }>(() => ({ protocolId: protocol.id, mode: 'overview' }));
  const detailMode =
    initialStepNumber !== undefined
      ? 'step'
      : detailView.protocolId === protocol.id
        ? detailView.mode
        : 'overview';
  const buildUrl = (stepNumber: number | null, nextView: 'topology' | 'sequence' = view) => {
    const search = nextView === 'sequence' ? '?view=sequence' : '';
    return `/protocol/${protocol.id}${stepNumber === null ? '' : `/step/${stepNumber}`}${search}`;
  };
  const showOverview = () => setDetailView({ protocolId: protocol.id, mode: 'overview' });
  const showStep = () => setDetailView({ protocolId: protocol.id, mode: 'step' });
  const showOverviewAndNavigate = () => {
    showOverview();
    navigate(buildUrl(null), { replace: true });
  };
  const isMobile = useMediaQuery('(max-width: 767px)');
  const drawerOpen = useUiStore((state) => state.drawerOpen);
  const openDrawer = useUiStore((state) => state.openDrawer);
  const closeDrawer = useUiStore((state) => state.closeDrawer);
  const sidebarOpen = usePreferencesStore((state) => state.sidebarOpen);
  const setSidebarOpen = usePreferencesStore((state) => state.setSidebarOpen);
  const shortcutsEnabled = usePreferencesStore((state) => state.shortcutsEnabled);
  const [focusMode, setFocusMode] = useState(false);
  const catalogRef = useRef<HTMLDivElement | null>(null);
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const virtualTimeMs = usePlaybackStore((state) => state.virtualTimeMs);
  const status = usePlaybackStore((state) => state.status);
  const speed = usePlaybackStore((state) => state.speed);
  const inspectorOpen = usePlaybackStore((state) => state.inspectorOpen);
  const stopAtMs = usePlaybackStore((state) => state.stopAtMs);
  const settleRemainingMs = usePlaybackStore((state) => state.settleRemainingMs);
  const settleTotalMs = usePlaybackStore((state) => state.settleTotalMs);
  const seek = usePlaybackStore((state) => state.seek);
  const play = usePlaybackStore((state) => state.play);
  const playUntil = usePlaybackStore((state) => state.playUntil);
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
  const previousArrival = getPreviousPacketArrival(timeline, virtualTimeMs);
  const nextArrival = getNextPacketArrival(timeline, virtualTimeMs);
  const currentPacketIndex = currentPacket
    ? revealedPackets.findIndex((packet) => packet.id === currentPacket.id)
    : -1;
  const deepLinkStep =
    initialStepNumber !== undefined ? (timeline.steps[initialStepNumber - 1] ?? null) : null;
  const liveMessage = currentPacket
    ? t('workspace.liveMessage', {
        step: currentStep ? t(currentStep.titleKey) : '—',
        packet: `${currentPacket.protocolLabel} · ${t(currentPacket.infoKey)}`,
      })
    : currentStep
      ? t('workspace.liveStep', { step: t(currentStep.titleKey) })
      : '';
  const liveAnnouncement =
    status === 'playing'
      ? currentStep
        ? t('workspace.liveStep', { step: t(currentStep.titleKey) })
        : ''
      : liveMessage;

  useDocumentTitle(
    detailMode === 'step' && currentStep
      ? `${t(currentStep.titleKey)} · ${t(protocol.nameKey)} · ${t('app.title')}`
      : `${t(protocol.nameKey)} · ${t('app.title')}`,
  );

  const lastTimeRef = useRef(virtualTimeMs);
  const restoredRef = useRef<string | null>(null);
  const markedDeepLinkRef = useRef<string | null>(null);

  useEffect(() => {
    if (restoredRef.current === protocol.id) return;
    restoredRef.current = protocol.id;
    setLastProtocol(protocol.id);
    if (deepLinkStep) return;

    const entry = useProgressStore.getState().protocols[protocol.id];
    const step = getStepByIndex(timeline, entry?.lastStepIndex);
    if (step) {
      seek(step.startMs, durationMs);
      setActiveStep(step.id);
      lastTimeRef.current = step.startMs;
    }
  }, [protocol.id, deepLinkStep, timeline, durationMs, seek, setActiveStep, setLastProtocol]);

  useEffect(() => {
    if (!deepLinkStep) return;

    seek(deepLinkStep.startMs, durationMs);
    setActiveStep(deepLinkStep.id);
    setLastProtocol(protocol.id);
    setLastStep(protocol.id, deepLinkStep.index);
    const marker = `${protocol.id}:${deepLinkStep.index}`;
    if (markedDeepLinkRef.current !== marker) {
      markedDeepLinkRef.current = marker;
      markSeen(protocol.id, deepLinkStep.index);
    }
    lastTimeRef.current = deepLinkStep.startMs;
  }, [
    protocol.id,
    deepLinkStep,
    durationMs,
    seek,
    setActiveStep,
    setLastProtocol,
    setLastStep,
    markSeen,
  ]);

  useEffect(() => {
    if (!initialPacketId) return;
    const packet = timeline.packets.find((item) => item.id === initialPacketId);
    if (!packet) return;

    pause();
    seek(packet.arriveMs, durationMs);
    const step = timeline.steps.find((item) => item.id === packet.stepId);
    if (step) setLastStep(protocol.id, step.index);
    openInspector();
    lastTimeRef.current = packet.arriveMs;
  }, [protocol.id, initialPacketId, timeline, durationMs, pause, seek, setLastStep, openInspector]);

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

    for (const step of crossed) {
      markSeen(protocol.id, step.index);
    }

    const active = getCurrentStep(timeline, virtualTimeMs);
    if (active) setLastStep(protocol.id, active.index);

    const currentSeen = useProgressStore.getState().protocols[protocol.id]?.seenSteps ?? [];
    if (currentSeen.length === timeline.steps.length && virtualTimeMs >= durationMs) {
      markCompleted(protocol.id);
    }
  }, [
    virtualTimeMs,
    status,
    timeline,
    durationMs,
    protocol.id,
    markSeen,
    setLastStep,
    markCompleted,
  ]);

  useEffect(() => {
    if (!isMobile) closeDrawer();
  }, [isMobile, closeDrawer]);

  useEffect(() => {
    closeDrawer();
  }, [protocol.id, closeDrawer]);

  useDialogA11y({
    open: isMobile && drawerOpen,
    onClose: closeDrawer,
    containerRef: catalogRef,
    trapFocus: true,
    lockScroll: true,
  });

  useDialogA11y({
    open: inspectorOpen && currentPacket !== null,
    onClose: closeInspector,
    containerRef: inspectorRef,
    trapFocus: isMobile,
    lockScroll: isMobile,
  });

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
    showStep();
    navigate(buildUrl(step.index + 1), { replace: true });
    if (inspectorOpen) closeInspector();
  };

  const selectView = (next: 'topology' | 'sequence') => {
    setView(next);
    const stepNumber = detailMode === 'step' && currentStep ? currentStep.index + 1 : null;
    navigate(buildUrl(stepNumber, next), { replace: true });
    if (inspectorOpen) closeInspector();
  };

  const viewTabs = useTabList({
    items: ['topology', 'sequence'] as const,
    selected: view,
    onChange: selectView,
    idBase: 'workspace-view',
    panelId: 'workspace-view-panel',
  });

  const handleCatalogStepClick = (step: Step) => {
    handleStepClick(step);
    closeDrawer();
  };

  const handleProtocolSelect = () => {
    showOverview();
    closeDrawer();
  };

  const handlePacketClick = (packet: Packet) => {
    pause();
    setTime(packet.arriveMs);
    openInspector();
  };

  const handleNext = (markCrossed: boolean) => {
    if (nextArrival === null) return;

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

    playUntil(nextArrival, durationMs, BOUNCE_MS);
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

  const toggleCatalog = () => {
    if (isMobile) {
      if (drawerOpen) {
        closeDrawer();
      } else {
        openDrawer();
      }
      return;
    }
    setSidebarOpen(!sidebarOpen);
  };

  const toggleFocus = () => {
    if (isMobile) return;
    setFocusMode((value) => !value);
    if (drawerOpen) closeDrawer();
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest('input, textarea, select, button, a, [contenteditable="true"]')) {
        return;
      }
      if (!shortcutsEnabled) return;

      switch (event.key) {
        case ' ':
          event.preventDefault();
          handlePlayPause();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          handlePrevious();
          break;
        case 'ArrowRight':
          event.preventDefault();
          handleNext(true);
          break;
        case 's':
        case 'S':
          event.preventDefault();
          handleNext(true);
          break;
        case 'l':
        case 'L':
          event.preventDefault();
          toggleCatalog();
          break;
        case 'f':
        case 'F':
          if (!isMobile) {
            event.preventDefault();
            toggleFocus();
          }
          break;
        default:
          if (/^[1-9]$/.test(event.key)) {
            const step = timeline.steps[Number(event.key) - 1];
            if (step) {
              event.preventDefault();
              handleStepClick(step);
            }
          }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const catalogClassName =
    isMobile && drawerOpen ? `${styles.catalogArea} ${styles.drawerOpen}` : styles.catalogArea;

  return (
    <article
      className={styles.workspace}
      data-testid="protocol-workspace"
      data-inspector-open={inspectorOpen && currentPacket ? 'true' : undefined}
      data-sidebar={isMobile ? undefined : sidebarOpen ? 'open' : 'closed'}
      data-focus={focusMode ? 'true' : undefined}
    >
      <p
        className="visually-hidden"
        aria-live="polite"
        aria-atomic="true"
        data-testid="live-status"
      >
        {liveAnnouncement}
      </p>
      {isMobile && drawerOpen ? (
        <div
          className={styles.drawerBackdrop}
          data-testid="drawer-backdrop"
          aria-hidden="true"
          onClick={closeDrawer}
        />
      ) : null}
      <div
        ref={catalogRef}
        id="catalog-panel"
        className={catalogClassName}
        role={isMobile && drawerOpen ? 'dialog' : undefined}
        aria-modal={isMobile && drawerOpen ? true : undefined}
        aria-label={isMobile && drawerOpen ? t('catalog.title') : undefined}
        data-testid={isMobile ? 'catalog-drawer' : undefined}
      >
        <CatalogSidebar
          protocols={PROTOCOLS}
          activeProtocolId={protocol.id}
          currentStepId={currentStep?.id}
          seenSteps={seenSteps}
          onStepClick={handleCatalogStepClick}
          onProtocolSelect={handleProtocolSelect}
          onClose={isMobile ? closeDrawer : undefined}
        />
      </div>

      <section className={styles.canvasArea} data-testid="canvas-panel">
        <header className={styles.canvasHeader}>
          <div className={styles.headerStart}>
            <button
              type="button"
              className={styles.catalogTrigger}
              aria-label={t('catalog.toggle')}
              aria-expanded={isMobile ? drawerOpen : sidebarOpen}
              aria-controls="catalog-panel"
              data-testid="catalog-trigger"
              onClick={toggleCatalog}
            >
              {t('catalog.open')}
            </button>
            <div className={styles.protocolIdentity}>
              <p className={styles.protocolGroup}>{protocol.group.toUpperCase()}</p>
              <h1 className={styles.protocolTitle} data-testid="protocol-title">
                {t(protocol.nameKey)}
              </h1>
            </div>
          </div>
          <div className={styles.headerActions}>
            <div className={styles.viewTabs} role="tablist" aria-label={t('workspace.views')}>
              <button
                type="button"
                {...viewTabs.getTabProps('topology')}
                className={view === 'topology' ? styles.activeViewTab : styles.viewTab}
                data-testid="view-topology"
                onClick={() => selectView('topology')}
              >
                {t('topology.viewNetwork')}
              </button>
              <button
                type="button"
                {...viewTabs.getTabProps('sequence')}
                className={view === 'sequence' ? styles.activeViewTab : styles.viewTab}
                data-testid="view-sequence"
                onClick={() => selectView('sequence')}
              >
                {t('topology.viewSequence')}
              </button>
            </div>
            {!isMobile ? (
              <button
                type="button"
                className={focusMode ? styles.activeFocusToggle : styles.focusToggle}
                aria-pressed={focusMode}
                data-testid="focus-toggle"
                onClick={toggleFocus}
              >
                {focusMode ? t('focus.exit') : t('focus.enter')}
              </button>
            ) : null}
          </div>
        </header>

        <div {...viewTabs.panelProps} className={styles.canvasPanel}>
          {inspectorOpen && currentPacket ? (
            <div ref={inspectorRef} className={styles.inspectorPanel} data-testid="inspector-panel">
              <PacketInspector
                key={`${currentPacket.id}:${initialFieldId ?? ''}`}
                packet={currentPacket}
                canPrevious={currentPacketIndex > 0}
                canNext={currentPacketIndex >= 0 && currentPacketIndex < revealedPackets.length - 1}
                modal={isMobile}
                initialFieldId={initialFieldId}
                onClose={closeInspector}
                onPrevious={handleInspectorPrevious}
                onNext={handleInspectorNext}
              />
            </div>
          ) : view === 'topology' ? (
            <TopologyView
              protocol={protocol}
              currentPacket={currentPacket}
              currentStep={currentStep}
              inspectorOpen={inspectorOpen}
              timeMs={virtualTimeMs}
              settleProgress={
                stopAtMs !== null && settleTotalMs > 0 && virtualTimeMs >= stopAtMs
                  ? 1 - settleRemainingMs / settleTotalMs
                  : null
              }
            />
          ) : (
            <SequenceView
              protocol={protocol}
              revealedPackets={revealedPackets}
              currentPacket={currentPacket}
            />
          )}
        </div>
      </section>

      <div className={styles.railArea}>
        <WorkspaceRail
          protocol={protocol}
          currentStep={currentStep}
          seenSteps={seenSteps.length}
          totalSteps={timeline.steps.length}
          completed={completed}
          detailMode={detailMode}
          onShowOverview={showOverviewAndNavigate}
          onResetProgress={() => resetProtocol(protocol.id)}
        />
      </div>

      <section
        className={styles.packetFlow}
        aria-label={t('workspace.packetFlow')}
        data-testid="packet-flow"
      >
        <div className={currentPacket ? styles.packetTools : styles.packetToolsSolo}>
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
          {currentPacket ? <EncapsulationBar packet={currentPacket} /> : null}
        </div>
        <PacketTable
          protocol={protocol}
          packets={revealedPackets}
          currentPacket={currentPacket}
          currentStepId={currentStep?.id}
          onSelect={handlePacketClick}
        />
      </section>
    </article>
  );
}
