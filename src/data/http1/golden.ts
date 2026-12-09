import type { Field, Packet, ProtocolDefinition } from '../../domain/types';

export const HTTP1_GOLDEN_FIXTURES = [
  {
    id: 'dns',
    packetIds: ['http1-packet-1', 'http1-packet-2'],
    byteLengths: [75, 106],
    checksums: [44222, 37754],
  },
  {
    id: 'request',
    packetId: 'http1-packet-6',
    requestLine: 'GET / HTTP/1.1',
    host: 'www.example.com',
    checksum: 51945,
  },
  {
    id: 'response',
    packetId: 'http1-packet-7',
    statusLine: 'HTTP/1.1 200 OK',
    contentLength: 42,
    bodyLength: 42,
    checksum: 23498,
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
  const dnsFixture = HTTP1_GOLDEN_FIXTURES[0];
  const requestFixture = HTTP1_GOLDEN_FIXTURES[1];
  const responseFixture = HTTP1_GOLDEN_FIXTURES[2];

  dnsFixture.packetIds.forEach((packetId, index) => {
    const packet = findPacket(protocol, packetId);
    if (!packet) {
      issues.push(`V-12: missing DNS fixture packet ${packetId}`);
      return;
    }
    if (packet.bytes.length !== dnsFixture.byteLengths[index]) {
      issues.push(
        `V-12: ${packetId} has ${packet.bytes.length} bytes, expected ${dnsFixture.byteLengths[index]}`,
      );
    }
    const checksum = findField(packet, `${packetId}.udp.checksum`);
    if (checksum?.raw !== dnsFixture.checksums[index]) {
      issues.push(
        `V-12: ${packetId} checksum is ${String(checksum?.raw)}, expected ${
          dnsFixture.checksums[index]
        }`,
      );
    }
  });

  const request = findPacket(protocol, requestFixture.packetId);
  if (request) {
    expectRaw(request, 'http1-packet-6.http.requestLine', requestFixture.requestLine, issues);
    expectRaw(request, 'http1-packet-6.http.host', requestFixture.host, issues);
    const checksum = findField(request, 'http1-packet-6.tcp.checksum');
    if (checksum?.raw !== requestFixture.checksum) {
      issues.push(
        `V-12: request checksum is ${String(checksum?.raw)}, expected ${requestFixture.checksum}`,
      );
    }
  }

  const response = findPacket(protocol, responseFixture.packetId);
  if (response) {
    expectRaw(response, 'http1-packet-7.http.statusLine', responseFixture.statusLine, issues);
    expectRaw(
      response,
      'http1-packet-7.http.contentLength',
      `${responseFixture.contentLength}`,
      issues,
    );
    const body = findField(response, 'http1-packet-7.http.body');
    if (!body) {
      issues.push('V-12: response body field is missing');
    } else if (String(body.raw).length !== responseFixture.bodyLength) {
      issues.push(
        `V-12: response body is ${String(body.raw).length} bytes, expected ${responseFixture.bodyLength}`,
      );
    }
    const checksum = findField(response, 'http1-packet-7.tcp.checksum');
    if (checksum?.raw !== responseFixture.checksum) {
      issues.push(
        `V-12: response checksum is ${String(checksum?.raw)}, expected ${responseFixture.checksum}`,
      );
    }
  }

  return issues;
}

function expectRaw(packet: Packet, fieldId: string, expected: string, issues: string[]): void {
  const field = findField(packet, fieldId);
  if (field?.raw !== expected) {
    issues.push(`V-12: ${fieldId} raw is ${String(field?.raw)}, expected ${expected}`);
  }
}
