import type { Field, Packet, ProtocolDefinition } from '../../domain/types';

export const HTTP1_GOLDEN_FIXTURES = [
  {
    id: 'request',
    packetId: 'http1-packet-4',
    requestLine: 'GET / HTTP/1.1',
    host: 'www.example.com',
    checksum: 59594,
  },
  {
    id: 'response',
    packetId: 'http1-packet-5',
    statusLine: 'HTTP/1.1 200 OK',
    contentLength: 42,
    bodyLength: 42,
    checksum: 31147,
  },
  {
    id: 'close',
    packetIds: ['http1-packet-6', 'http1-packet-7'],
    flags: [0x11, 0x10],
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

export function validateHttp1Golden(protocol: ProtocolDefinition): string[] {
  const issues: string[] = [];
  const requestFixture = HTTP1_GOLDEN_FIXTURES[0];
  const responseFixture = HTTP1_GOLDEN_FIXTURES[1];
  const closeFixture = HTTP1_GOLDEN_FIXTURES[2];

  const request = findPacket(protocol, requestFixture.packetId);
  if (request) {
    expectRaw(request, 'http1-packet-4.http.requestLine', requestFixture.requestLine, issues);
    expectRaw(request, 'http1-packet-4.http.host', requestFixture.host, issues);
    const checksum = findField(request, 'http1-packet-4.tcp.checksum');
    if (checksum?.raw !== requestFixture.checksum) {
      issues.push(
        `V-12: request checksum is ${String(checksum?.raw)}, expected ${requestFixture.checksum}`,
      );
    }
  }

  const response = findPacket(protocol, responseFixture.packetId);
  if (response) {
    expectRaw(response, 'http1-packet-5.http.statusLine', responseFixture.statusLine, issues);
    expectRaw(
      response,
      'http1-packet-5.http.contentLength',
      `${responseFixture.contentLength}`,
      issues,
    );
    const body = findField(response, 'http1-packet-5.http.body');
    if (!body) {
      issues.push('V-12: response body field is missing');
    } else if (String(body.raw).length !== responseFixture.bodyLength) {
      issues.push(
        `V-12: response body is ${String(body.raw).length} bytes, expected ${responseFixture.bodyLength}`,
      );
    }
    const checksum = findField(response, 'http1-packet-5.tcp.checksum');
    if (checksum?.raw !== responseFixture.checksum) {
      issues.push(
        `V-12: response checksum is ${String(checksum?.raw)}, expected ${responseFixture.checksum}`,
      );
    }
  }

  closeFixture.packetIds.forEach((packetId, index) => {
    const packet = findPacket(protocol, packetId);
    if (!packet) {
      issues.push(`V-12: missing close packet ${packetId}`);
      return;
    }
    const flags = findField(packet, `${packetId}.tcp.flags`);
    if (flags?.raw !== closeFixture.flags[index]) {
      issues.push(
        `V-12: ${packetId} flags are ${String(flags?.raw)}, expected ${closeFixture.flags[index]}`,
      );
    }
  });

  return issues;
}

function expectRaw(packet: Packet, fieldId: string, expected: string, issues: string[]): void {
  const field = findField(packet, fieldId);
  if (field?.raw !== expected) {
    issues.push(`V-12: ${fieldId} raw is ${String(field?.raw)}, expected ${expected}`);
  }
}
