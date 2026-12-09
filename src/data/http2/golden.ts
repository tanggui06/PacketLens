import type { Field, Packet, ProtocolDefinition } from '../../domain/types';

export const HTTP2_GOLDEN_FIXTURES = [
  {
    id: 'settings',
    packetId: 'http2-packet-1',
    prefaceLength: 24,
    settingsLength: 12,
    checksum: 19081,
  },
  {
    id: 'streams',
    packetIds: ['http2-packet-3', 'http2-packet-4', 'http2-packet-5', 'http2-packet-6'],
    streamIds: [1, 3, 1, 3],
    blockLengths: [24, 18, 16, 16],
    bodies: ['', '', 'Hello stream 1', 'Hello stream 3'],
  },
  {
    id: 'flowControl',
    packetId: 'http2-packet-7',
    increment: 1024,
    lastStreamId: 3,
    checksum: 63932,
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

export function validateHttp2Golden(protocol: ProtocolDefinition): string[] {
  const issues: string[] = [];
  const settingsFixture = HTTP2_GOLDEN_FIXTURES[0];
  const streamsFixture = HTTP2_GOLDEN_FIXTURES[1];
  const flowFixture = HTTP2_GOLDEN_FIXTURES[2];

  const settingsPacket = findPacket(protocol, settingsFixture.packetId);
  if (settingsPacket) {
    const preface = settingsPacket.layers.find((layer) => layer.protocol === 'HTTP/2 Preface');
    if (!preface || preface.endByte - preface.startByte !== settingsFixture.prefaceLength) {
      issues.push('V-12: HTTP/2 connection preface must be 24 bytes');
    }
    expectRaw(settingsPacket, 'http2-packet-1.settings.length', 12, issues);
    expectRaw(settingsPacket, 'http2-packet-1.settings.type', 4, issues);
    expectRaw(settingsPacket, 'http2-packet-1.settings.streamId', 0, issues);
    expectRaw(settingsPacket, 'http2-packet-1.settings.3', 100, issues);
    expectRaw(settingsPacket, 'http2-packet-1.settings.4', 65535, issues);
    expectChecksum(settingsPacket, 'http2-packet-1', settingsFixture.checksum, issues);
  }

  streamsFixture.packetIds.forEach((packetId, index) => {
    const packet = findPacket(protocol, packetId);
    if (!packet) {
      issues.push(`V-12: missing stream packet ${packetId}`);
      return;
    }

    const streamId = findField(packet, `${packetId}.headers.streamId`);
    if (streamId?.raw !== streamsFixture.streamIds[index]) {
      issues.push(
        `V-12: ${packetId} stream ID is ${String(streamId?.raw)}, expected ${streamsFixture.streamIds[index]}`,
      );
    }

    const hpack = packet.layers.find((layer) => layer.protocol === 'HPACK block');
    if (!hpack) {
      issues.push(`V-12: ${packetId} is missing the HPACK block`);
    } else {
      if (!hpack.opaque) issues.push(`V-12: ${packetId} HPACK block must be opaque`);
      if (hpack.endByte - hpack.startByte !== streamsFixture.blockLengths[index]) {
        issues.push(
          `V-12: ${packetId} HPACK block is ${
            hpack.endByte - hpack.startByte
          } bytes, expected ${streamsFixture.blockLengths[index]}`,
        );
      }
    }

    const body = findField(packet, `${packetId}.data.body`);
    if (streamsFixture.bodies[index]) {
      if (String(body?.raw) !== streamsFixture.bodies[index]) {
        issues.push(
          `V-12: ${packetId} DATA body is ${String(body?.raw)}, expected ${streamsFixture.bodies[index]}`,
        );
      }
      const dataStreamId = findField(packet, `${packetId}.data.streamId`);
      if (dataStreamId?.raw !== streamsFixture.streamIds[index]) {
        issues.push(`V-12: ${packetId} DATA stream ID mismatch`);
      }
    }
  });

  const flowPacket = findPacket(protocol, flowFixture.packetId);
  if (flowPacket) {
    expectRaw(flowPacket, 'http2-packet-7.windowUpdate.streamId', 1, issues);
    expectRaw(flowPacket, 'http2-packet-7.window.increment', flowFixture.increment, issues);
    expectRaw(flowPacket, 'http2-packet-7.goaway.lastStreamId', flowFixture.lastStreamId, issues);
    expectRaw(flowPacket, 'http2-packet-7.goaway.errorCode', 0, issues);
    expectChecksum(flowPacket, 'http2-packet-7', flowFixture.checksum, issues);
  }

  return issues;
}

function expectRaw(
  packet: Packet,
  fieldId: string,
  expected: number | string,
  issues: string[],
): void {
  const field = findField(packet, fieldId);
  if (field?.raw !== expected) {
    issues.push(`V-12: ${fieldId} raw is ${String(field?.raw)}, expected ${String(expected)}`);
  }
}

function expectChecksum(
  packet: Packet,
  packetId: string,
  expected: number,
  issues: string[],
): void {
  const checksum = findField(packet, `${packetId}.tcp.checksum`);
  if (checksum?.raw !== expected) {
    issues.push(`V-12: ${packetId} checksum is ${String(checksum?.raw)}, expected ${expected}`);
  }
}
