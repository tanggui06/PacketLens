import type { ReactElement, ReactNode } from 'react';
import { DEVICE_TYPES, type DeviceType } from '../../domain/types';
import styles from './DeviceIcon.module.css';

interface DeviceIconProps {
  type?: string;
  className?: string;
}

interface IconProps {
  className?: string;
}

const shadow = <ellipse cx="48" cy="82" rx="25" ry="5" className={styles.shadow} />;

function ServerRack({ glyph }: { glyph?: ReactNode }) {
  return (
    <>
      {shadow}
      <path d="M48 24 L66 34 L48 44 L30 34 Z" className={styles.faceTop} />
      <path d="M30 34 L48 44 L48 72 L30 62 Z" className={styles.faceLeft} />
      <path d="M48 44 L66 34 L66 62 L48 72 Z" className={styles.faceRight} />
      <path d="M40 32 L54 39" className={styles.detail} />
      <path d="M44 28 L58 35" className={styles.detail} />
      <path d="M52 50 L62 45" className={styles.detail} />
      <path d="M52 56 L62 51" className={styles.detail} />
      <path d="M52 62 L62 57" className={styles.detail} />
      {glyph}
    </>
  );
}

function ClientIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M30 73 L50 63 L50 34 L30 44 Z" className={styles.faceLeft} />
      <path d="M30 44 L33 42.5 L53 32.5 L50 34 Z" className={styles.faceTop} />
      <path d="M50 63 L53 61.5 L53 32.5 L50 34 Z" className={styles.faceRight} />
      <path d="M33 48 L46 41.5 L46 58 L33 64.5 Z" className={styles.screen} />
      <path d="M48 64 L66 73 L48 82 L30 73 Z" className={styles.faceTop} />
      <path d="M30 73 L48 82 L48 86 L30 77 Z" className={styles.faceLeft} />
      <path d="M48 82 L66 73 L66 77 L48 86 Z" className={styles.faceRight} />
      <path d="M37 72 L47 77 L57 72" className={styles.detail} />
      <path d="M40 70 L50 75" className={styles.detail} />
    </g>
  );
}

function MobileIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M34 34 L50 42 L50 70 L34 62 Z" className={styles.faceLeft} />
      <path d="M34 34 L38 32 L54 40 L50 42 Z" className={styles.faceTop} />
      <path d="M50 42 L54 40 L54 68 L50 70 Z" className={styles.faceRight} />
      <path d="M37 40 L47 45 L47 63 L37 58 Z" className={styles.screen} />
      <circle cx="42" cy="66" r="1.2" className={styles.solidDetail} />
      <circle cx="42" cy="36" r="0.8" className={styles.solidDetail} />
    </g>
  );
}

function RouterIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M48 40 L68 51 L48 62 L28 51 Z" className={styles.faceTop} />
      <path d="M28 51 L48 62 L48 70 L28 59 Z" className={styles.faceLeft} />
      <path d="M48 62 L68 51 L68 59 L48 70 Z" className={styles.faceRight} />
      <path d="M40 45 L33 27" className={styles.detail} />
      <path d="M56 57 L63 31" className={styles.detail} />
      <circle cx="33" cy="26" r="2.2" className={styles.solidDetail} />
      <circle cx="63" cy="30" r="2.2" className={styles.solidDetail} />
      <path d="M35 48 L45 53" className={styles.detail} />
      <path d="M51 60 L57 57" className={styles.detail} />
      <circle cx="55" cy="61" r="1.1" className={styles.solidDetail} />
      <circle cx="59" cy="59" r="1.1" className={styles.solidDetail} />
      <circle cx="63" cy="57" r="1.1" className={styles.solidDetail} />
    </g>
  );
}

function SwitchIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M48 38 L74 50 L48 62 L22 50 Z" className={styles.faceTop} />
      <path d="M22 50 L48 62 L48 70 L22 58 Z" className={styles.faceLeft} />
      <path d="M48 62 L74 50 L74 58 L48 70 Z" className={styles.faceRight} />
      <path d="M53 62 L58 59 L58 63 L53 66 Z" className={styles.port} />
      <path d="M60 59 L65 56 L65 60 L60 63 Z" className={styles.port} />
      <path d="M31 55 L38 52" className={styles.detail} />
      <circle cx="28" cy="56" r="1.1" className={styles.solidDetail} />
      <circle cx="28" cy="60" r="1.1" className={styles.solidDetail} />
    </g>
  );
}

function AccessPointIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M48 48 L64 57 L48 66 L32 57 Z" className={styles.faceTop} />
      <path d="M32 57 L48 66 L48 72 L32 63 Z" className={styles.faceLeft} />
      <path d="M48 66 L64 57 L64 63 L48 72 Z" className={styles.faceRight} />
      <path d="M38 39 A12 12 0 0 1 58 39" className={styles.detail} />
      <path d="M33 33 A19 19 0 0 1 63 33" className={styles.detail} />
      <path d="M28 27 A26 26 0 0 1 68 27" className={styles.detail} />
      <circle cx="48" cy="44" r="1.4" className={styles.solidDetail} />
      <path d="M36 60 L44 64" className={styles.detail} />
    </g>
  );
}

function CloudIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path
        d="M25 60 C17 60 15 52 22 48 C19 40 28 35 35 39 C38 30 51 29 55 38 C63 34 72 40 70 48 C77 50 77 59 69 60 Z"
        className={styles.faceTop}
      />
      <path d="M25 60 C35 64 60 64 69 60 L69 63 C60 67 35 67 25 63 Z" className={styles.faceLeft} />
      <path d="M31 50 C33 45 39 44 41 48" className={styles.detail} />
      <path d="M49 46 C52 41 60 42 61 47" className={styles.detail} />
    </g>
  );
}

function ServerIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      <ServerRack />
    </g>
  );
}

function DnsServerIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      <ServerRack
        glyph={
          <g className={styles.glyph}>
            <circle cx="39" cy="54" r="7" />
            <path d="M32 54 H46" />
            <path d="M39 47 C35 50 35 58 39 61 C43 58 43 50 39 47 Z" />
            <path d="M33 50 C36 52 42 52 45 50" />
            <path d="M33 58 C36 56 42 56 45 58" />
          </g>
        }
      />
    </g>
  );
}

function ProxyIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      <ServerRack
        glyph={
          <g className={styles.glyph}>
            <path d="M33 52 H43 M40 49 L43 52 L40 55" />
            <path d="M45 59 H35 M38 56 L35 59 L38 62" />
          </g>
        }
      />
    </g>
  );
}

function FirewallIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M48 34 L66 44 L48 54 L30 44 Z" className={styles.faceTop} />
      <path d="M30 44 L48 54 L48 70 L30 60 Z" className={styles.faceLeft} />
      <path d="M48 54 L66 44 L66 60 L48 70 Z" className={styles.faceRight} />
      <path d="M54 56 L62 52" className={styles.detail} />
      <path d="M54 61 L62 57" className={styles.detail} />
      <path
        d="M39 48 L45 50 V55 C45 59 42 62 39 63 C36 62 33 59 33 55 V50 Z"
        className={styles.glyph}
      />
      <path d="M36 55 L38 57 L42 52" className={styles.glyph} />
    </g>
  );
}

function VpnGatewayIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M48 34 L66 44 L48 54 L30 44 Z" className={styles.faceTop} />
      <path d="M30 44 L48 54 L48 70 L30 60 Z" className={styles.faceLeft} />
      <path d="M48 54 L66 44 L66 60 L48 70 Z" className={styles.faceRight} />
      <path d="M54 56 L62 52" className={styles.detail} />
      <path d="M54 61 L62 57" className={styles.detail} />
      <rect x="34" y="53" width="10" height="8" rx="1" className={styles.glyph} />
      <path d="M36 53 V50 C36 47 42 47 42 50 V53" className={styles.glyph} />
      <circle cx="39" cy="57" r="1" className={styles.solidDetail} />
    </g>
  );
}

const ICONS: Record<DeviceType, (props: IconProps) => ReactElement> = {
  client: ClientIcon,
  mobile: MobileIcon,
  router: RouterIcon,
  switch: SwitchIcon,
  'access-point': AccessPointIcon,
  cloud: CloudIcon,
  server: ServerIcon,
  'dns-server': DnsServerIcon,
  proxy: ProxyIcon,
  firewall: FirewallIcon,
  'vpn-gateway': VpnGatewayIcon,
};

function isDeviceType(value: string): value is DeviceType {
  return (DEVICE_TYPES as readonly string[]).includes(value);
}

export function DeviceIcon({ type, className }: DeviceIconProps) {
  const Icon = type && isDeviceType(type) ? ICONS[type] : ServerIcon;
  return <Icon className={className} />;
}
