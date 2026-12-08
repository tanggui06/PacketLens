import type { ProtocolDefinition } from '../domain/types';
import { DNS_PROTOCOL } from './dns';
import { HTTP1_PROTOCOL } from './http1';
import { HTTP2_PROTOCOL } from './http2';
import { HTTP3_PROTOCOL } from './http3';
import { TCP_PROTOCOL } from './tcp';
import { TLS_PROTOCOL } from './tls';

export const PROTOCOLS: ProtocolDefinition[] = [
  DNS_PROTOCOL,
  HTTP1_PROTOCOL,
  HTTP2_PROTOCOL,
  HTTP3_PROTOCOL,
  TCP_PROTOCOL,
  TLS_PROTOCOL,
];

export function getProtocolById(id: string | undefined): ProtocolDefinition | null {
  if (!id) return null;
  return PROTOCOLS.find((protocol) => protocol.id === id) ?? null;
}
