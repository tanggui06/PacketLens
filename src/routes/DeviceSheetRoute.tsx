import { useId } from 'react';
import { DEVICE_TYPES, type DeviceType } from '../domain/types';
import { DeviceIcon } from '../features/topology-view/DeviceIcon';
import { NodeStateMarker } from '../features/topology-view/NodeStateMarker';
import styles from './DeviceSheetRoute.module.css';

const DEVICE_LABELS: Record<DeviceType, string> = {
  client: '个人电脑 / client',
  mobile: '手机 / mobile',
  router: '路由器 / router',
  switch: '交换机 / switch',
  'access-point': '无线接入点 / access point',
  cloud: '互联网云 / cloud',
  server: '通用服务器 / server',
  'dns-server': 'DNS 服务器 / DNS server',
  proxy: '代理服务器 / proxy',
  firewall: '防火墙 / firewall',
  'vpn-gateway': 'VPN 网关 / VPN gateway',
};

const THEMES = ['light', 'dark'] as const;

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

function StateSample({ state }: { state: 'idle' | 'source' | 'destination' }) {
  return (
    <div className={styles.state}>
      <svg viewBox="0 0 124 124" className={styles.miniCanvas} aria-label={`${state} 状态`}>
        <g transform="translate(62 102)">
          {state === 'idle' ? null : <NodeStateMarker state={state} angle={0} />}
          <svg x="-32" y="-58" width="64" height="64" viewBox="0 0 96 96">
            <DeviceIcon type="dns-server" />
          </svg>
          <text x="0" y="16" className={styles.stateLabel}>
            {state}
          </text>
        </g>
      </svg>
    </div>
  );
}

function LinkSamples() {
  return (
    <div className={styles.links}>
      {[
        ['wired', styles.wired],
        ['wireless', styles.wireless],
        ['logical', styles.logical],
        ['active', styles.active],
      ].map(([label, className]) => (
        <div key={label} className={styles.linkRow}>
          <svg viewBox="0 0 180 24" aria-hidden="true">
            <line x1="4" y1="12" x2="176" y2="12" className={className} />
          </svg>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

export function DeviceSheetRoute() {
  return (
    <article className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>DEV ONLY · C1.5 DEVICE REVIEW</p>
        <h1 className={styles.title}>设备线稿样张 v2</h1>
        <p className={styles.note}>
          按参考资料重绘的原创等距 SVG，使用 PacketLens 令牌；审批通过后再接入拓扑。
        </p>
      </header>

      <div className={styles.themes}>
        {THEMES.map((theme) => (
          <section key={theme} className={styles.panel} data-theme={theme}>
            <div className={styles.panelHeader}>
              <h2>{theme}</h2>
              <span className={styles.panelHint}>11 device types · 96px</span>
            </div>

            <div className={styles.devices}>
              {DEVICE_TYPES.map((type) => (
                <figure key={type} className={styles.device}>
                  <svg
                    viewBox="0 0 96 96"
                    className={styles.preview}
                    role="img"
                    aria-label={DEVICE_LABELS[type]}
                  >
                    <DeviceIcon type={type} />
                  </svg>
                  <figcaption className={styles.caption}>
                    <span>{DEVICE_LABELS[type]}</span>
                    <code>{type}</code>
                  </figcaption>
                </figure>
              ))}
            </div>

            <h3 className={styles.subhead}>节点状态</h3>
            <div className={styles.states}>
              <StateSample state="idle" />
              <StateSample state="source" />
              <StateSample state="destination" />
            </div>

            <h3 className={styles.subhead}>链路与网格</h3>
            <LinkSamples />
            <GridSwatch />
          </section>
        ))}
      </div>
    </article>
  );
}
