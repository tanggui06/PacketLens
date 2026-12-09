import type { Field, Packet, ProtocolDefinition } from '../../domain/types';

export const HTTP3_GOLDEN_FIXTURES = [
  {
    id: 'initial',
    packetId: 'http3-packet-1',
    packetNumber: 0,
    payloadLength: 96,
    checksum: 2937,
  },
  {
    id: 'handshake',
    packetId: 'http3-packet-4',
    packetNumber: 1,
    payloadLength: 64,
    checksum: 42653,
  },
  {
    id: 'oneRtt',
    packetId: 'http3-packet-8',
    packetNumber: 2,
    payloadLength: 48,
    checksum: 17018,
  },
] as const;

export const HTTP3_TEACHING_FRAMES = [
  { packetId: 'http3-packet-8', frame: 'HEADERS', streamId: 0, qpackOpaque: true },
  { packetId: 'http3-packet-9', frame: 'DATA', streamId: 0, qpackOpaque: false },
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

export function validateHttp3Golden(protocol: ProtocolDefinition): string[] {
  const issues: string[] = [];

  for (const fixture of HTTP3_GOLDEN_FIXTURES) {
    const packet = findPacket(protocol, fixture.packetId);
    if (!packet) {
      issues.push(`V-12: missing fixture packet ${fixture.packetId}`);
      continue;
    }

    const packetNumber = findField(packet, `${fixture.packetId}.quic.packetNumber`);
    if (packetNumber?.raw !== fixture.packetNumber) {
      issues.push(
        `V-12: ${fixture.packetId} packet number is ${String(
          packetNumber?.raw,
        )}, expected ${fixture.packetNumber}`,
      );
    }

    const encrypted = packet.layers.find((layer) => layer.opaque);
    if (!encrypted) {
      issues.push(`V-12: ${fixture.packetId} is missing the opaque QUIC payload`);
    } else if (encrypted.endByte - encrypted.startByte !== fixture.payloadLength) {
      issues.push(
        `V-12: ${fixture.packetId} opaque payload is ${
          encrypted.endByte - encrypted.startByte
        } bytes, expected ${fixture.payloadLength}`,
      );
    }

    const checksum = findField(packet, `${fixture.packetId}.udp.checksum`);
    if (checksum?.raw !== fixture.checksum) {
      issues.push(
        `V-12: ${fixture.packetId} UDP checksum is ${String(
          checksum?.raw,
        )}, expected ${fixture.checksum}`,
      );
    }
  }

  const initial = findPacket(protocol, 'http3-packet-1');
  if (initial) {
    const firstByte = findField(initial, 'http3-packet-1.quic.firstByte');
    if (!String(firstByte?.display).includes('long header')) {
      issues.push('V-12: http3-packet-1 must use a QUIC long header');
    }
    const version = findField(initial, 'http3-packet-1.quic.version');
    if (version?.raw !== 1) issues.push('V-12: http3-packet-1 QUIC version must be 1');
  }

  const oneRtt = findPacket(protocol, 'http3-packet-8');
  if (oneRtt) {
    const firstByte = findField(oneRtt, 'http3-packet-8.quic.firstByte');
    if (!String(firstByte?.display).includes('short header')) {
      issues.push('V-12: http3-packet-8 must use a QUIC short header');
    }
    if (
      oneRtt.layers.some((layer) => layer.fields.some((field) => /http3\.headers/i.test(field.id)))
    ) {
      issues.push('V-12: encrypted HTTP/3 frames must not be exposed as plaintext fields');
    }
  }

  if (HTTP3_TEACHING_FRAMES.length !== 2) {
    issues.push('V-12: expected two teaching frame descriptors for HEADERS and DATA');
  } else if (
    HTTP3_TEACHING_FRAMES[0].frame !== 'HEADERS' ||
    !HTTP3_TEACHING_FRAMES[0].qpackOpaque ||
    HTTP3_TEACHING_FRAMES[1].frame !== 'DATA'
  ) {
    issues.push('V-12: HTTP/3 teaching frames must describe opaque HEADERS and DATA');
  }

  return issues;
}
