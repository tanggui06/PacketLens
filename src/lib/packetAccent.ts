import type { Packet, PacketRole, ProtocolDefinition } from '../domain/types';

export type PacketAccent = PacketRole;

export const PACKET_ACCENT_COLOR: Record<PacketAccent, string> = {
  control: 'var(--data-green)',
  request: 'var(--data-amber)',
  response: 'var(--data-violet)',
};

export function packetAccent(packet: Packet, protocol: ProtocolDefinition): PacketAccent {
  if (packet.role) return packet.role;

  const origin = packet.routeNodeIds?.[0] ?? packet.srcNodeId;
  const clientId = protocol.scene.nodes[0]?.id;
  return origin === clientId ? 'request' : 'response';
}
