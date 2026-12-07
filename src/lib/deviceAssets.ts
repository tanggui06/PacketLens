import type { DeviceType } from '../domain/types';

export function deviceAssetSrc(type?: DeviceType): string {
  if (type === 'client') return '/devices/client.svg';
  return `/devices/${type ?? 'server'}.webp`;
}
