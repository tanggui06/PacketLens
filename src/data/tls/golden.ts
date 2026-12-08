import type { Field, Packet, ProtocolDefinition } from '../../domain/types';
import { TLS_RECORDS } from './build';

export const TLS_GOLDEN_FIXTURES = [
  {
    id: 'clientHello',
    packetId: 'tls-packet-1',
    contentType: 22,
    recordLength: TLS_RECORDS.clientHello.payloadLength,
    handshakeLength: TLS_RECORDS.clientHello.handshakeLength,
    checksum: 50868,
  },
  {
    id: 'serverHello',
    packetId: 'tls-packet-2',
    contentType: 22,
    recordLength: TLS_RECORDS.serverHello.payloadLength,
    handshakeLength: 118,
    checksum: 30328,
  },
  {
    id: 'encryptedHandshake',
    packetId: 'tls-packet-3',
    contentType: 23,
    recordLength: TLS_RECORDS.encryptedHandshake.payloadLength,
    handshakeLength: null,
    checksum: 9331,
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

export function validateTlsGolden(protocol: ProtocolDefinition): string[] {
  const issues: string[] = [];

  for (const fixture of TLS_GOLDEN_FIXTURES) {
    const packet = findPacket(protocol, fixture.packetId);
    if (!packet) {
      issues.push(`V-12: missing fixture packet ${fixture.packetId}`);
      continue;
    }

    const contentType = findField(packet, `${fixture.packetId}.tls.record.contentType`);
    if (contentType?.raw !== fixture.contentType) {
      issues.push(
        `V-12: ${fixture.packetId} content type is ${String(contentType?.raw)}, expected ${fixture.contentType}`,
      );
    }

    const recordLength = findField(packet, `${fixture.packetId}.tls.record.length`);
    if (recordLength?.raw !== fixture.recordLength) {
      issues.push(
        `V-12: ${fixture.packetId} record length is ${String(recordLength?.raw)}, expected ${fixture.recordLength}`,
      );
    }

    if (fixture.handshakeLength !== null) {
      const handshakeLength = findField(packet, `${fixture.packetId}.tls.handshake.length`);
      if (handshakeLength?.raw !== fixture.handshakeLength) {
        issues.push(
          `V-12: ${fixture.packetId} handshake length is ${String(handshakeLength?.raw)}, expected ${fixture.handshakeLength}`,
        );
      }
    }

    const checksum = findField(packet, `${fixture.packetId}.tcp.checksum`);
    if (checksum?.raw !== fixture.checksum) {
      issues.push(
        `V-12: ${fixture.packetId} checksum is ${String(checksum?.raw)}, expected ${fixture.checksum}`,
      );
    }
  }

  const clientHello = findPacket(protocol, 'tls-packet-1');
  if (clientHello) {
    expectDisplay(clientHello, 'tls-packet-1.tls.clientHello.sni', 'example.com (11)', issues);
    expectDisplay(
      clientHello,
      'tls-packet-1.tls.clientHello.cipherSuites',
      '0x1301 (TLS_AES_128_GCM_SHA256)',
      issues,
    );
    expectDisplay(
      clientHello,
      'tls-packet-1.tls.clientHello.supportedVersions',
      'TLS 1.3 (0x0304)',
      issues,
    );
    expectDisplay(
      clientHello,
      'tls-packet-1.tls.clientHello.keyShare',
      'x25519 (32-byte key share)',
      issues,
    );
  }

  const encrypted = findPacket(protocol, 'tls-packet-3');
  if (encrypted) {
    const payload = encrypted.layers.find((layer) => layer.protocol === 'Encrypted handshake');
    if (!payload) {
      issues.push('V-12: tls-packet-3 is missing the encrypted handshake layer');
    } else {
      if (!payload.opaque) issues.push('V-12: tls-packet-3 encrypted payload must be opaque');
      if (payload.fields.length > 0) {
        issues.push('V-12: tls-packet-3 encrypted payload must not fabricate fields');
      }
    }
  }

  const hasFakeCertificate = protocol.timeline.packets.some((packet) =>
    packet.layers.some((layer) => layer.fields.some((field) => /certificate/i.test(field.id))),
  );
  if (hasFakeCertificate) {
    issues.push('V-12: encrypted TLS records must not expose plaintext certificate fields');
  }

  return issues;
}

function expectDisplay(packet: Packet, fieldId: string, expected: string, issues: string[]): void {
  const field = findField(packet, fieldId);
  if (field?.display !== expected) {
    issues.push(`V-12: ${fieldId} display is ${String(field?.display)}, expected ${expected}`);
  }
}
