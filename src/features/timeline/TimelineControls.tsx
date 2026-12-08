import { useTranslation } from 'react-i18next';
import type { PlaybackSpeed, PlaybackStatus } from '../../app/store/playback';
import { formatMs } from '../../lib/time';
import styles from './TimelineControls.module.css';

interface TimelineControlsProps {
  timeMs: number;
  durationMs: number;
  status: PlaybackStatus;
  speed: PlaybackSpeed;
  onPlay: () => void;
  onPause: () => void;
  onPreviousPacket: () => void;
  onNextPacket: () => void;
  onSingleStep: () => void;
  onSeek: (timeMs: number) => void;
  onReplay: () => void;
  onReset: () => void;
  onSpeedChange: (speed: PlaybackSpeed) => void;
}

export function TimelineControls({
  timeMs,
  durationMs,
  status,
  speed,
  onPlay,
  onPause,
  onPreviousPacket,
  onNextPacket,
  onSingleStep,
  onSeek,
  onReplay,
  onReset,
  onSpeedChange,
}: TimelineControlsProps) {
  const { t } = useTranslation();
  const isPlaying = status === 'playing';

  return (
    <section className={styles.controls} aria-label={t('timeline.time')}>
      <div className={styles.row}>
        <div className={styles.group}>
          <button type="button" onClick={isPlaying ? onPause : onPlay} data-testid="timeline-play">
            {isPlaying ? t('timeline.pause') : t('timeline.play')}
          </button>
        </div>
        <div className={styles.group}>
          <button type="button" onClick={onPreviousPacket} data-testid="timeline-previous-packet">
            {t('timeline.previousPacket')}
          </button>
          <button type="button" onClick={onNextPacket} data-testid="timeline-next-packet">
            {t('timeline.nextPacket')}
          </button>
          <button type="button" onClick={onSingleStep} data-testid="timeline-single-step">
            {t('timeline.singleStep')}
          </button>
        </div>
        <div className={styles.group}>
          <button type="button" onClick={onReplay}>
            {t('timeline.replay')}
          </button>
          <button type="button" onClick={onReset} data-testid="timeline-reset">
            {t('timeline.reset')}
          </button>
        </div>
        <label className={styles.speed}>
          <span>{t('timeline.speed')}</span>
          <select
            value={speed}
            onChange={(event) => onSpeedChange(Number(event.target.value) as PlaybackSpeed)}
          >
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={1.5}>1.5×</option>
            <option value={2}>2×</option>
          </select>
        </label>
      </div>
      <div className={styles.progressRow}>
        <span data-testid="timeline-time">
          {t('timeline.time')}: {formatMs(timeMs)} / {formatMs(durationMs)}
        </span>
        <input
          className={styles.scrubber}
          type="range"
          min={0}
          max={durationMs}
          step={1}
          value={timeMs}
          aria-label={t('timeline.time')}
          onChange={(event) => onSeek(Number(event.target.value))}
        />
      </div>
    </section>
  );
}
