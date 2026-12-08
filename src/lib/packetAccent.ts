import type { Packet, ProtocolDefinition } from '../domain/types';

export type PacketAccent = 'dns' | 'tcp' | 'request' | 'response';

export const PACKET_ACCENT_COLOR: Record<PacketAccent, string> = {
  dns: 'var(--data-blue)',
  tcp: 'var(--data-green)',
  request: 'var(--data-amber)',
  response: 'var(--data-violet)',
};

export function packetAccent(packet: Packet, protocol: ProtocolDefinition): PacketAccent {
  const label = packet.protocolLabel.toUpperCase();
  if (label === 'DNS') return 'dns';
  if (label === 'TCP') return 'tcp';

  const origin = packet.routeNodeIds?.[0] ?? packet.srcNodeId;
  const clientId = protocol.scene.nodes[0]?.id;
  return origin === clientId ? 'request' : 'response';
}
