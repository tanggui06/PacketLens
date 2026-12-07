import type { Field, Packet, ProtocolDefinition } from '../../domain/types';

export const DNS_GOLDEN_FIXTURES = [
  {
    packetId: 'dns-packet-1',
    byteLength: 75,
    layerLengths: [14, 20, 8, 33],
    ipv4TotalLength: 61,
    udpLength: 41,
    qname: 'www.example.com',
    qtype: 1,
    qclass: 1,
    ipv4Checksum: 37393,
    udpChecksum: 22529,
  },
  {
    packetId: 'dns-packet-3',
    byteLength: 144,
    authorityName: 'com.',
    glueAddress: '198.51.100.1',
    ipv4Checksum: 27040,
    udpChecksum: 20203,
  },
  {
    packetId: 'dns-packet-7',
    byteLength: 106,
    answerName: 'www.example.com.',
    answerAddress: '203.0.113.10',
    answerTtl: 300,
    ipv4Checksum: 22465,
    udpChecksum: 2981,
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

function expectField(
  packet: Packet,
  fieldId: string,
  expected: number | string,
  issues: string[],
  fixtureId: string,
): void {
  const field = findField(packet, fieldId);
  if (!field) {
    issues.push(`V-12: ${fixtureId} is missing field ${fieldId}`);
    return;
  }
  if (field.raw !== expected) {
    issues.push(
      `V-12: ${fixtureId} field ${fieldId} is ${String(field.raw)}, expected ${String(expected)}`,
    );
  }
}

export function validateDnsGolden(protocol: ProtocolDefinition): string[] {
  const issues: string[] = [];

  for (const fixture of DNS_GOLDEN_FIXTURES) {
    const packet = findPacket(protocol, fixture.packetId);
    if (!packet) {
      issues.push(`V-12: missing fixture packet ${fixture.packetId}`);
      continue;
    }
    if (packet.bytes.length !== fixture.byteLength) {
      issues.push(
        `V-12: ${fixture.packetId} has ${packet.bytes.length} bytes, expected ${fixture.byteLength}`,
      );
    }
  }

  const query = findPacket(protocol, 'dns-packet-1');
  if (query) {
    expectField(query, 'dns-packet-1.ipv4.totalLength', 61, issues, 'query');
    expectField(query, 'dns-packet-1.udp.length', 41, issues, 'query');
    expectField(query, 'dns-packet-1.dns.question.0.name', 'www.example.com', issues, 'query');
    expectField(query, 'dns-packet-1.dns.question.0.type', 1, issues, 'query');
    expectField(query, 'dns-packet-1.dns.question.0.class', 1, issues, 'query');
    expectField(query, 'dns-packet-1.ipv4.checksum', 37393, issues, 'query');
    expectField(query, 'dns-packet-1.udp.checksum', 22529, issues, 'query');
    const layerLengths = query.layers.map((layer) => layer.endByte - layer.startByte);
    if (layerLengths.join(',') !== '14,20,8,33') {
      issues.push(`V-12: query layer lengths are ${layerLengths.join(',')}, expected 14,20,8,33`);
    }
  }

  const referral = findPacket(protocol, 'dns-packet-3');
  if (referral) {
    expectField(referral, 'dns-packet-3.dns.authority.0.name', 'com.', issues, 'referral');
    expectField(
      referral,
      'dns-packet-3.dns.additional.0.rdata',
      '198.51.100.1',
      issues,
      'referral',
    );
    expectField(referral, 'dns-packet-3.ipv4.checksum', 27040, issues, 'referral');
    expectField(referral, 'dns-packet-3.udp.checksum', 20203, issues, 'referral');
  }

  const answer = findPacket(protocol, 'dns-packet-7');
  if (answer) {
    expectField(answer, 'dns-packet-7.dns.answer.0.name', 'www.example.com.', issues, 'answer');
    expectField(answer, 'dns-packet-7.dns.answer.0.rdata', '203.0.113.10', issues, 'answer');
    expectField(answer, 'dns-packet-7.dns.answer.0.ttl', 300, issues, 'answer');
    expectField(answer, 'dns-packet-7.ipv4.checksum', 22465, issues, 'answer');
    expectField(answer, 'dns-packet-7.udp.checksum', 2981, issues, 'answer');
  }

  return issues;
}
