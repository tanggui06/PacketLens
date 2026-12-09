import { useEffect } from 'react';
import { usePlaybackStore } from '../../app/store/playback';

export function usePlaybackClock(durationMs: number): void {
  const status = usePlaybackStore((state) => state.status);
  const speed = usePlaybackStore((state) => state.speed);
  const tickState = usePlaybackStore((state) => state.tick);

  useEffect(() => {
    if (status !== 'playing') return;

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const delta = Math.min(now - last, 100) * speed;
      last = now;
      tickState(delta, durationMs);
      if (usePlaybackStore.getState().status === 'playing') {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status, speed, durationMs, tickState]);
}
