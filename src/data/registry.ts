import type { ProtocolDefinition } from '../domain/types';
import { DNS_PROTOCOL } from './dns';
import { TCP_PROTOCOL } from './tcp';
import { TLS_PROTOCOL } from './tls';

export const PROTOCOLS: ProtocolDefinition[] = [DNS_PROTOCOL, TCP_PROTOCOL, TLS_PROTOCOL];

export function getProtocolById(id: string | undefined): ProtocolDefinition | null {
  if (!id) return null;
  return PROTOCOLS.find((protocol) => protocol.id === id) ?? null;
}
