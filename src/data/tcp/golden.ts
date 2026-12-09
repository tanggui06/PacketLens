import type { Field, Packet, ProtocolDefinition } from '../../domain/types';
import { TCP_CLIENT_ISN, TCP_DATA_LENGTH, TCP_SERVER_ISN } from './flow';

export const TCP_GOLDEN_FIXTURES = [
  {
    id: 'handshake',
    packetIds: ['tcp-packet-1', 'tcp-packet-2', 'tcp-packet-3'],
    byteLengths: [58, 58, 54],
    flags: [0x02, 0x12, 0x10],
    seqs: [TCP_CLIENT_ISN, TCP_SERVER_ISN, TCP_CLIENT_ISN + 1],
    acks: [0, TCP_CLIENT_ISN + 1, TCP_SERVER_ISN + 1],
    checksums: [34991, 44963, 51040],
  },
  {
    id: 'data',
    packetIds: ['tcp-packet-4', 'tcp-packet-5'],
    byteLengths: [132, 54],
    flags: [0x18, 0x10],
    seqs: [TCP_CLIENT_ISN + 1, TCP_SERVER_ISN + 1],
    acks: [TCP_SERVER_ISN + 1, TCP_CLIENT_ISN + 1 + TCP_DATA_LENGTH],
    checksums: [53228, 50962],
  },
  {
    id: 'loss',
    packetIds: ['tcp-packet-6', 'tcp-packet-7', 'tcp-packet-8'],
    byteLengths: [1514, 1514, 64],
    flags: [0x10, 0x18, 0x10],
    seqs: [TCP_SERVER_ISN + 1, TCP_SERVER_ISN + 1 + 1460, TCP_CLIENT_ISN + 1 + TCP_DATA_LENGTH],
    acks: [
      TCP_CLIENT_ISN + 1 + TCP_DATA_LENGTH,
      TCP_CLIENT_ISN + 1 + TCP_DATA_LENGTH,
      TCP_SERVER_ISN + 1,
    ],
    checksums: [38492, 37024, 57066],
  },
  {
    id: 'retransmit',
    packetIds: ['tcp-packet-9', 'tcp-packet-10'],
    byteLengths: [1514, 54],
    flags: [0x18, 0x10],
    seqs: [TCP_SERVER_ISN + 1, TCP_CLIENT_ISN + 1 + TCP_DATA_LENGTH],
    acks: [TCP_CLIENT_ISN + 1 + TCP_DATA_LENGTH, TCP_SERVER_ISN + 1 + 2920],
    checksums: [38484, 48042],
  },
  {
    id: 'teardown',
    packetIds: ['tcp-packet-11', 'tcp-packet-12', 'tcp-packet-13', 'tcp-packet-14'],
    byteLengths: [54, 54, 54, 54],
    flags: [0x11, 0x10, 0x11, 0x10],
    seqs: [
      TCP_CLIENT_ISN + 1 + TCP_DATA_LENGTH,
      TCP_SERVER_ISN + 1 + 2920,
      TCP_SERVER_ISN + 1 + 2920,
      TCP_CLIENT_ISN + 2 + TCP_DATA_LENGTH,
    ],
    acks: [
      TCP_SERVER_ISN + 1 + 2920,
      TCP_CLIENT_ISN + 2 + TCP_DATA_LENGTH,
      TCP_CLIENT_ISN + 2 + TCP_DATA_LENGTH,
      TCP_SERVER_ISN + 2 + 2920,
    ],
    checksums: [48041, 48041, 48040, 48040],
  },
] as const;

function findPacket(protocol: ProtocolDefinition, packetId: string): Packet | undefined {
  return protocol.timeline.packets.find((packet) => packet.id === packetId);
}

function findField(packet: Packet, fieldId: string): Field | undefined {
  for (const layer of packet.layers) {
    const visit = (fields: Field[]): Field | undefined => {
      for (const field of fields) {
        if (field.id === fieldId) return field;
        const child = field.children ? visit(field.children) : undefined;
        if (child) return child;
      }
      return undefined;
    };
    const found = visit(layer.fields);
    if (found) return found;
  }
  return undefined;
}

export function validateTcpGolden(protocol: ProtocolDefinition): string[] {
  const issues: string[] = [];

  for (const fixture of TCP_GOLDEN_FIXTURES) {
    fixture.packetIds.forEach((packetId, index) => {
      const packet = findPacket(protocol, packetId);
      if (!packet) {
        issues.push(`V-12: missing fixture packet ${packetId}`);
        return;
      }

      const expectedLength = fixture.byteLengths[index]!;
      if (packet.bytes.length !== expectedLength) {
        issues.push(
          `V-12: ${packetId} has ${packet.bytes.length} bytes, expected ${expectedLength}`,
        );
      }

      const expectedFlags = fixture.flags[index]!;
      const flags = findField(packet, `${packetId}.tcp.flags`);
      if (flags?.raw !== expectedFlags) {
        issues.push(`V-12: ${packetId} flags are ${String(flags?.raw)}, expected ${expectedFlags}`);
      }

      const seq = findField(packet, `${packetId}.tcp.seq`);
      if (seq?.raw !== fixture.seqs[index]) {
        issues.push(
          `V-12: ${packetId} seq is ${String(seq?.raw)}, expected ${fixture.seqs[index]}`,
        );
      }

      const ack = findField(packet, `${packetId}.tcp.ack`);
      if (ack?.raw !== fixture.acks[index]) {
        issues.push(
          `V-12: ${packetId} ack is ${String(ack?.raw)}, expected ${fixture.acks[index]}`,
        );
      }

      const checksum = findField(packet, `${packetId}.tcp.checksum`);
      if (checksum?.raw !== fixture.checksums[index]) {
        issues.push(
          `V-12: ${packetId} checksum is ${String(checksum?.raw)}, expected ${fixture.checksums[index]}`,
        );
      }

      const tcpLayer = packet.layers.find((layer) => layer.protocol === 'TCP');
      const dataOffset = findField(packet, `${packetId}.tcp.dataOffset`);
      if (tcpLayer && dataOffset) {
        const expectedHeaderBytes = Number(dataOffset.raw) * 4;
        if (tcpLayer.endByte - tcpLayer.startByte !== expectedHeaderBytes) {
          issues.push(
            `V-12: ${packetId} TCP header is ${
              tcpLayer.endByte - tcpLayer.startByte
            } bytes, expected ${expectedHeaderBytes}`,
          );
        }
      }
    });
  }

  const data = findPacket(protocol, 'tcp-packet-4');
  if (data) {
    const application = data.layers.find((layer) => layer.protocol === 'Application data');
    if (!application || application.endByte - application.startByte !== TCP_DATA_LENGTH) {
      issues.push(
        `V-12: tcp-packet-4 must carry a ${TCP_DATA_LENGTH}-byte opaque application payload`,
      );
    }
    if (application && !application.opaque) {
      issues.push('V-12: tcp-packet-4 application payload must be opaque');
    }
  }

  const lost = findPacket(protocol, 'tcp-packet-6');
  if (lost?.delivery !== 'lost') {
    issues.push('V-12: tcp-packet-6 must be marked lost');
  }

  const retransmission = findPacket(protocol, 'tcp-packet-9');
  if (retransmission?.retransmissionOf !== 'tcp-packet-6') {
    issues.push('V-12: tcp-packet-9 must retransmit tcp-packet-6');
  }

  return issues;
}
