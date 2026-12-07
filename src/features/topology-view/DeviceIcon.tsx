import type { ReactElement } from 'react';
import { DEVICE_TYPES, type DeviceType } from '../../domain/types';
import styles from './DeviceIcon.module.css';

interface DeviceIconProps {
  type?: string;
  className?: string;
}

interface IconProps {
  className?: string;
}

const shadow = <ellipse cx="48" cy="80" rx="25" ry="5" className={styles.shadow} />;

function ClientIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M30 36 L60 48 L60 64 L30 52 Z" className={styles.faceLeft} />
      <path d="M30 36 L34 34 L64 46 L60 48 Z" className={styles.faceTop} />
      <path d="M60 48 L64 46 L64 62 L60 64 Z" className={styles.faceRight} />
      <path d="M34 41 L56 50 L56 61 L34 52 Z" className={styles.screen} />
      <path d="M34 52 L56 61" className={styles.detail} />
      <path d="M46 64 L46 72 L42 74 L42 66 Z" className={styles.faceLeft} />
      <path d="M46 64 L50 62 L50 70 L46 72 Z" className={styles.faceRight} />
      <path d="M48 72 L58 76 L48 80 L38 76 Z" className={styles.faceTop} />
      <path d="M38 76 L48 80 L48 82 L38 78 Z" className={styles.faceLeft} />
      <path d="M48 80 L58 76 L58 78 L48 82 Z" className={styles.faceRight} />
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

function ServerIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M48 24 L66 34 L48 44 L30 34 Z" className={styles.faceTop} />
      <path d="M30 34 L48 44 L48 72 L30 62 Z" className={styles.faceLeft} />
      <path d="M48 44 L66 34 L66 62 L48 72 Z" className={styles.faceRight} />
      <path d="M40 32 L54 39" className={styles.detail} />
      <path d="M44 28 L58 35" className={styles.detail} />
      <path d="M52 50 L62 45" className={styles.detail} />
      <path d="M52 56 L62 51" className={styles.detail} />
      <path d="M52 62 L62 57" className={styles.detail} />
      <circle cx="36" cy="48" r="1.2" className={styles.solidDetail} />
      <circle cx="36" cy="54" r="1.2" className={styles.solidDetail} />
      <circle cx="36" cy="60" r="1.2" className={styles.solidDetail} />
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

function FallbackIcon({ className }: IconProps) {
  return (
    <g className={className} aria-hidden="true" focusable="false">
      {shadow}
      <path d="M48 30 L64 39 L48 48 L32 39 Z" className={styles.dashed} />
      <path d="M32 39 L48 48 L48 68 L32 59 Z" className={styles.dashed} />
      <path d="M48 48 L64 39 L64 59 L48 68 Z" className={styles.dashed} />
      <circle cx="48" cy="50" r="2.2" className={styles.solidDetail} />
    </g>
  );
}

const ICONS: Record<DeviceType, (props: IconProps) => ReactElement> = {
  client: ClientIcon,
  router: RouterIcon,
  switch: SwitchIcon,
  server: ServerIcon,
  cloud: CloudIcon,
};

function isDeviceType(value: string): value is DeviceType {
  return (DEVICE_TYPES as readonly string[]).includes(value);
}

export function DeviceIcon({ type, className }: DeviceIconProps) {
  const Icon = type && isDeviceType(type) ? ICONS[type] : FallbackIcon;
  return <Icon className={className} />;
}
