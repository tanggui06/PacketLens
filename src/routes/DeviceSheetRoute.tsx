import { useId } from 'react';
import { DEVICE_TYPES } from '../domain/types';
import { DeviceIcon } from '../features/topology-view/DeviceIcon';
import styles from './DeviceSheetRoute.module.css';

const DEVICE_LABELS = {
  client: '客户端 / workstation',
  router: '路由器 / router',
  switch: '交换机 / switch',
  server: '服务器 / server',
  cloud: '云 / cloud',
  fallback: '回退 / fallback',
} as const;

const THEMES = ['light', 'dark'] as const;

type SheetDeviceType = (typeof DEVICE_TYPES)[number] | 'fallback';

const SHEET_TYPES: readonly SheetDeviceType[] = [...DEVICE_TYPES, 'fallback'];

function GridSwatch() {
  const rawId = useId();
  const patternId = `grid-${rawId.replace(/:/g, '')}`;

  return (
    <svg className={styles.gridSwatch} viewBox="0 0 240 80" role="img" aria-label="等距网格">
      <defs>
        <pattern id={patternId} width="62" height="36" patternUnits="userSpaceOnUse">
          <path
            d="M0 18 L31 0 L62 18 L31 36 Z"
            fill="none"
            stroke="var(--grid-line)"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="240" height="80" fill={`url(#${patternId})`} />
    </svg>
  );
}

function NodeStateSamples() {
  return (
    <div className={styles.states}>
      <div className={styles.state}>
        <svg viewBox="0 0 96 96" className={styles.miniCanvas} aria-label="idle 状态">
          <DeviceIcon type="server" />
        </svg>
        <span>idle</span>
      </div>
      <div className={styles.state}>
        <svg viewBox="0 0 96 96" className={styles.miniCanvas} aria-label="source 状态">
          <ellipse cx="48" cy="54" rx="31" ry="33" className={styles.sourceRing} />
          <DeviceIcon type="server" />
        </svg>
        <span>source</span>
      </div>
      <div className={styles.state}>
        <svg viewBox="0 0 96 96" className={styles.miniCanvas} aria-label="destination 状态">
          <ellipse cx="48" cy="54" rx="31" ry="33" className={styles.destinationRing} />
          <DeviceIcon type="server" />
        </svg>
        <span>destination</span>
      </div>
    </div>
  );
}

function LinkSamples() {
  return (
    <div className={styles.links}>
      <div className={styles.linkRow}>
        <svg viewBox="0 0 180 24" aria-hidden="true">
          <line x1="4" y1="12" x2="176" y2="12" className={styles.wired} />
        </svg>
        <span>wired</span>
      </div>
      <div className={styles.linkRow}>
        <svg viewBox="0 0 180 24" aria-hidden="true">
          <line x1="4" y1="12" x2="176" y2="12" className={styles.wireless} />
        </svg>
        <span>wireless</span>
      </div>
      <div className={styles.linkRow}>
        <svg viewBox="0 0 180 24" aria-hidden="true">
          <line x1="4" y1="12" x2="176" y2="12" className={styles.logical} />
        </svg>
        <span>logical</span>
      </div>
      <div className={styles.linkRow}>
        <svg viewBox="0 0 180 24" aria-hidden="true">
          <line x1="4" y1="12" x2="176" y2="12" className={styles.active} />
        </svg>
        <span>active</span>
      </div>
    </div>
  );
}

export function DeviceSheetRoute() {
  return (
    <article className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>DEV ONLY · C1.5 ASSET REVIEW</p>
        <h1 className={styles.title}>设备线稿样张</h1>
        <p className={styles.note}>
          原创等距 SVG，仅使用 PacketLens 令牌。审批通过前不接入拓扑组件。
        </p>
      </header>

      <div className={styles.themes}>
        {THEMES.map((theme) => (
          <section key={theme} className={styles.panel} data-theme={theme}>
            <div className={styles.panelHeader}>
              <h2>{theme}</h2>
              <span className={styles.panelHint}>96px / 64px / 40px</span>
            </div>

            <div className={styles.devices}>
              {SHEET_TYPES.map((key) => {
                const type = key === 'fallback' ? undefined : key;
                return (
                  <figure key={key} className={styles.device}>
                    <svg
                      viewBox="0 0 96 96"
                      className={styles.preview}
                      role="img"
                      aria-label={DEVICE_LABELS[key]}
                    >
                      <DeviceIcon type={type} />
                    </svg>
                    <figcaption className={styles.caption}>
                      <span>{DEVICE_LABELS[key]}</span>
                      <code>{key}</code>
                    </figcaption>
                  </figure>
                );
              })}
            </div>

            <div className={styles.sizes}>
              {[64, 40].map((size) => (
                <div key={size} className={styles.sizeSample}>
                  <svg
                    viewBox="0 0 96 96"
                    width={size}
                    height={size}
                    role="img"
                    aria-label={`server ${size}px`}
                  >
                    <DeviceIcon type="server" />
                  </svg>
                  <span>{size}px</span>
                </div>
              ))}
            </div>

            <h3 className={styles.subhead}>节点状态</h3>
            <NodeStateSamples />

            <h3 className={styles.subhead}>链路与网格</h3>
            <LinkSamples />
            <GridSwatch />

            <div className={styles.swatches}>
              <span className={styles.swatchTop}>top</span>
              <span className={styles.swatchLeft}>left</span>
              <span className={styles.swatchRight}>right</span>
              <span className={styles.swatchEdge}>edge</span>
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
