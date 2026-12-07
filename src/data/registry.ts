import type { ProtocolDefinition } from '../domain/types';
import { DNS_PROTOCOL } from './dns';

export const PROTOCOLS: ProtocolDefinition[] = [DNS_PROTOCOL];

export function getProtocolById(id: string | undefined): ProtocolDefinition | null {
  if (!id) return null;
  return PROTOCOLS.find((protocol) => protocol.id === id) ?? null;
}
