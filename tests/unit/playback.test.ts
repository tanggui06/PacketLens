import { usePlaybackStore } from '../../src/app/store/playback';

describe('playback store', () => {
  beforeEach(() => {
    usePlaybackStore.getState().reset();
  });

  it('plays, pauses, seeks, and clamps to the duration', () => {
    const store = usePlaybackStore.getState();
    store.play(100);
    expect(usePlaybackStore.getState().status).toBe('playing');

    usePlaybackStore.getState().seek(50, 100);
    expect(usePlaybackStore.getState().virtualTimeMs).toBe(50);

    usePlaybackStore.getState().pause();
    expect(usePlaybackStore.getState().status).toBe('paused');

    usePlaybackStore.getState().seek(150, 100);
    expect(usePlaybackStore.getState().virtualTimeMs).toBe(100);
    expect(usePlaybackStore.getState().status).toBe('ended');
  });

  it('restarts from the end on play and supports replay and reset', () => {
    const store = usePlaybackStore.getState();
    store.seek(100, 100);
    usePlaybackStore.getState().play(100);
    expect(usePlaybackStore.getState()).toMatchObject({
      virtualTimeMs: 0,
      status: 'playing',
    });

    usePlaybackStore.getState().replay();
    expect(usePlaybackStore.getState()).toMatchObject({
      virtualTimeMs: 0,
      status: 'playing',
      inspectorOpen: false,
    });

    usePlaybackStore.getState().setActiveStep('dns-step-1');
    usePlaybackStore.getState().openInspector();
    expect(usePlaybackStore.getState()).toMatchObject({
      status: 'paused',
      inspectorOpen: true,
    });

    usePlaybackStore.getState().reset();
    expect(usePlaybackStore.getState()).toMatchObject({
      virtualTimeMs: 0,
      status: 'idle',
      inspectorOpen: false,
      activeStepId: null,
    });
  });

  it('keeps the selected speed', () => {
    usePlaybackStore.getState().setSpeed(0.5);
    expect(usePlaybackStore.getState().speed).toBe(0.5);
  });
});
