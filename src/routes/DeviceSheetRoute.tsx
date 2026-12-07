import { useId } from 'react';
import { DEVICE_TYPES, type DeviceType } from '../domain/types';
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

function deviceSrc(type: DeviceType) {
  return type === 'client' ? '/devices/client.svg' : `/devices/${type}.webp`;
}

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

function StateSamples() {
  return (
    <div className={styles.states}>
      {[
        ['normal', '/devices/dns-server.webp'],
        ['source', '/devices/dns-server-source.webp'],
        ['target', '/devices/dns-server-target.webp'],
      ].map(([label, src]) => (
        <figure key={label} className={styles.state}>
          <img src={src} alt={`DNS server ${label}`} />
          <figcaption>{label}</figcaption>
        </figure>
      ))}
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
        <p className={styles.kicker}>DEV ONLY · C1.5 MATERIAL DEVICES</p>
        <h1 className={styles.title}>设备素材预览</h1>
        <p className={styles.note}>
          直接使用你提供的矢量与位图素材：client 为 SVG，其余为从参考图裁切的透明
          WebP。拓扑节点将复用这一套。
        </p>
      </header>

      <div className={styles.themes}>
        {THEMES.map((theme) => (
          <section key={theme} className={styles.panel} data-theme={theme}>
            <div className={styles.panelHeader}>
              <h2>{theme}</h2>
              <span className={styles.panelHint}>11 device types</span>
            </div>

            <div className={styles.devices}>
              {DEVICE_TYPES.map((type) => (
                <figure key={type} className={styles.device}>
                  <img src={deviceSrc(type)} alt={DEVICE_LABELS[type]} className={styles.preview} />
                  <figcaption className={styles.caption}>
                    <span>{DEVICE_LABELS[type]}</span>
                    <code>{type}</code>
                  </figcaption>
                </figure>
              ))}
            </div>

            <h3 className={styles.subhead}>节点状态素材</h3>
            <StateSamples />

            <h3 className={styles.subhead}>链路与网格</h3>
            <LinkSamples />
            <GridSwatch />
          </section>
        ))}
      </div>
    </article>
  );
}
