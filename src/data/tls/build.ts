import type { Field, Packet } from '../../domain/types';
import { buildTcpPacket, type TcpPacketInput } from '../tcp/build';

const TLS_RECORD_SPEC = 'RFC 8446 §5.1';
const TLS_HANDSHAKE_SPEC = 'RFC 8446 §4.1';

export interface TlsRecord {
  bytes: number[];
  contentType: number;
  payloadLength: number;
  payloadProtocol: string;
  payloadOpaque: boolean;
  payloadFields: Field[];
}

export interface TlsPacketInput extends Omit<TcpPacketInput, 'payload' | 'protocolLabel'> {
  record: TlsRecord;
}

export interface ClientHelloRecord extends TlsRecord {
  handshakeLength: number;
  sni: string;
  cipherSuite: number;
  supportedVersion: number;
}

function u16(value: number): number[] {
  return [(value >> 8) & 0xff, value & 0xff];
}

function u24(value: number): number[] {
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

function ascii(value: string): number[] {
  return [...value].map((char) => char.charCodeAt(0));
}

function field(
  id: string,
  nameKey: string,
  descriptionKey: string,
  byteOffset: number,
  byteLength: number,
  raw: number | string,
  display: string,
  specRef: string,
  example = false,
): Field {
  return {
    id,
    nameKey: `${nameKey}.name`,
    descriptionKey,
    bitOffset: byteOffset * 8,
    bitLength: byteLength * 8,
    raw,
    display,
    specRef,
    ...(example ? { example: true } : {}),
  };
}

function recordHeader(
  packetId: string,
  contentType: number,
  payloadLength: number,
): { bytes: number[]; fields: Field[] } {
  return {
    bytes: [contentType, 0x03, 0x03, ...u16(payloadLength)],
    fields: [
      field(
        `${packetId}.tls.record.contentType`,
        'field.tls.contentType',
        'field.tls.contentType.description',
        0,
        1,
        contentType,
        contentType === 22 ? '22 (handshake)' : '23 (application_data)',
        TLS_RECORD_SPEC,
      ),
      field(
        `${packetId}.tls.record.version`,
        'field.tls.recordVersion',
        'field.tls.recordVersion.description',
        1,
        2,
        0x0303,
        '0x0303 (legacy TLS 1.2)',
        TLS_RECORD_SPEC,
      ),
      field(
        `${packetId}.tls.record.length`,
        'field.tls.recordLength',
        'field.tls.recordLength.description',
        3,
        2,
        payloadLength,
        `${payloadLength}`,
        TLS_RECORD_SPEC,
        true,
      ),
    ],
  };
}

function buildClientHello(packetId: string): ClientHelloRecord {
  const random = Array.from({ length: 32 }, (_, index) => 0x40 + index);
  const sessionId = Array.from({ length: 32 }, (_, index) => 0x60 + index);
  const keyShare = Array.from({ length: 32 }, (_, index) => 0xa0 + index);
  const host = 'example.com';

  const body: number[] = [];
  const fields: Field[] = [];
  const headerBytes = 4;
  let offset = headerBytes;

  const add = (bytes: number[], id: string, nameKey: string, desc: string, display: string) => {
    const start = offset;
    body.push(...bytes);
    fields.push(
      field(
        `${packetId}.tls.clientHello.${id}`,
        nameKey,
        desc,
        start,
        bytes.length,
        display,
        display,
        TLS_HANDSHAKE_SPEC,
        true,
      ),
    );
    offset += bytes.length;
  };

  add(
    u16(0x0303),
    'legacyVersion',
    'field.tls.legacyVersion',
    'field.tls.legacyVersion.description',
    '0x0303',
  );
  add(
    random,
    'random',
    'field.tls.random',
    'field.tls.random.description',
    '32-byte client random',
  );
  add(
    [sessionId.length],
    'sessionIdLength',
    'field.tls.sessionIdLength',
    'field.tls.sessionIdLength.description',
    `${sessionId.length}`,
  );
  add(
    sessionId,
    'sessionId',
    'field.tls.sessionId',
    'field.tls.sessionId.description',
    '32-byte compatibility session ID',
  );

  add(
    u16(2),
    'cipherSuitesLength',
    'field.tls.cipherSuitesLength',
    'field.tls.cipherSuitesLength.description',
    '2',
  );
  add(
    u16(0x1301),
    'cipherSuites',
    'field.tls.cipherSuites',
    'field.tls.cipherSuites.description',
    '0x1301 (TLS_AES_128_GCM_SHA256)',
  );
  add(
    [1],
    'compressionLength',
    'field.tls.compressionLength',
    'field.tls.compressionLength.description',
    '1',
  );
  add(
    [0],
    'compressionMethods',
    'field.tls.compressionMethods',
    'field.tls.compressionMethods.description',
    '0 (null)',
  );

  const extensionsStart = offset;
  const extensions: number[] = [];
  const addExtension = (
    type: number,
    data: number[],
    id: string,
    nameKey: string,
    desc: string,
    display: string,
  ) => {
    extensions.push(...u16(type), ...u16(data.length), ...data);
    fields.push(
      field(
        `${packetId}.tls.clientHello.${id}`,
        nameKey,
        desc,
        extensionsStart + 2 + extensions.length - data.length - 4,
        data.length + 4,
        display,
        display,
        TLS_HANDSHAKE_SPEC,
        true,
      ),
    );
  };

  addExtension(
    0x0000,
    [...u16(3 + host.length), 0x00, ...u16(host.length), ...ascii(host)],
    'sni',
    'field.tls.serverName',
    'field.tls.serverName.description',
    `example.com (${host.length})`,
  );

  addExtension(
    0x002b,
    [0x02, 0x03, 0x04],
    'supportedVersions',
    'field.tls.supportedVersions',
    'field.tls.supportedVersions.description',
    'TLS 1.3 (0x0304)',
  );
  addExtension(
    0x000d,
    [0x00, 0x02, 0x04, 0x03],
    'signatureAlgorithms',
    'field.tls.signatureAlgorithms',
    'field.tls.signatureAlgorithms.description',
    'ecdsa_secp256r1_sha256',
  );
  addExtension(
    0x0033,
    [...u16(2 + 2 + keyShare.length), ...u16(0x001d), ...u16(keyShare.length), ...keyShare],
    'keyShare',
    'field.tls.keyShare',
    'field.tls.keyShare.description',
    'x25519 (32-byte key share)',
  );
  addExtension(
    0x0010,
    [...u16(3), 0x02, ...ascii('h2')],
    'alpn',
    'field.tls.alpn',
    'field.tls.alpn.description',
    'h2',
  );

  body.push(...u16(extensions.length), ...extensions);
  fields.push(
    field(
      `${packetId}.tls.clientHello.extensionsLength`,
      'field.tls.extensionsLength',
      'field.tls.extensionsLength.description',
      extensionsStart,
      2,
      extensions.length,
      `${extensions.length}`,
      TLS_HANDSHAKE_SPEC,
    ),
  );
  offset = extensionsStart + 2 + extensions.length;

  const handshakeBodyLength = body.length;
  const handshake = [0x01, ...u24(handshakeBodyLength), ...body];
  const record = recordHeader(packetId, 22, handshake.length);
  fields.unshift(
    field(
      `${packetId}.tls.handshake.length`,
      'field.tls.handshakeLength',
      'field.tls.handshakeLength.description',
      1,
      3,
      handshakeBodyLength,
      `${handshakeBodyLength}`,
      TLS_HANDSHAKE_SPEC,
      true,
    ),
    field(
      `${packetId}.tls.handshake.type`,
      'field.tls.handshakeType',
      'field.tls.handshakeType.description',
      0,
      1,
      1,
      '1 (client_hello)',
      TLS_HANDSHAKE_SPEC,
    ),
  );

  return {
    bytes: [...record.bytes, ...handshake],
    contentType: 22,
    payloadLength: handshake.length,
    payloadProtocol: 'Handshake',
    payloadOpaque: false,
    payloadFields: fields,
    handshakeLength: handshakeBodyLength,
    sni: host,
    cipherSuite: 0x1301,
    supportedVersion: 0x0304,
  };
}

function buildServerHello(packetId: string): TlsRecord {
  const random = Array.from({ length: 32 }, (_, index) => 0x80 + index);
  const sessionId = Array.from({ length: 32 }, (_, index) => 0x60 + index);
  const keyShare = Array.from({ length: 32 }, (_, index) => 0xc0 + index);

  const body: number[] = [];
  const fields: Field[] = [];
  const headerBytes = 4;
  let offset = headerBytes;

  const add = (bytes: number[], id: string, nameKey: string, desc: string, display: string) => {
    const start = offset;
    body.push(...bytes);
    fields.push(
      field(
        `${packetId}.tls.serverHello.${id}`,
        nameKey,
        desc,
        start,
        bytes.length,
        display,
        display,
        TLS_HANDSHAKE_SPEC,
        true,
      ),
    );
    offset += bytes.length;
  };

  add(
    u16(0x0303),
    'legacyVersion',
    'field.tls.legacyVersion',
    'field.tls.legacyVersion.description',
    '0x0303',
  );
  add(
    random,
    'random',
    'field.tls.random',
    'field.tls.random.description',
    '32-byte server random',
  );
  add(
    [sessionId.length],
    'sessionIdLength',
    'field.tls.sessionIdLength',
    'field.tls.sessionIdLength.description',
    `${sessionId.length}`,
  );
  add(
    sessionId,
    'sessionId',
    'field.tls.sessionId',
    'field.tls.sessionId.description',
    '32-byte echoed session ID',
  );
  add(
    u16(0x1301),
    'cipherSuite',
    'field.tls.cipherSuite',
    'field.tls.cipherSuite.description',
    '0x1301 (TLS_AES_128_GCM_SHA256)',
  );
  add(
    [0],
    'compressionMethod',
    'field.tls.compressionMethod',
    'field.tls.compressionMethod.description',
    '0 (null)',
  );

  const extensionsStart = offset;
  const extensions: number[] = [];
  const addExtension = (
    type: number,
    data: number[],
    id: string,
    nameKey: string,
    desc: string,
    display: string,
  ) => {
    extensions.push(...u16(type), ...u16(data.length), ...data);
    fields.push(
      field(
        `${packetId}.tls.serverHello.${id}`,
        nameKey,
        desc,
        extensionsStart + 2 + extensions.length - data.length - 4,
        data.length + 4,
        display,
        display,
        TLS_HANDSHAKE_SPEC,
        true,
      ),
    );
  };

  addExtension(
    0x002b,
    [0x03, 0x04],
    'supportedVersions',
    'field.tls.supportedVersions',
    'field.tls.supportedVersions.description',
    'TLS 1.3 (0x0304)',
  );
  addExtension(
    0x0033,
    [...u16(0x001d), ...u16(keyShare.length), ...keyShare],
    'keyShare',
    'field.tls.keyShare',
    'field.tls.keyShare.description',
    'x25519 (32-byte key share)',
  );

  body.push(...u16(extensions.length), ...extensions);
  fields.push(
    field(
      `${packetId}.tls.serverHello.extensionsLength`,
      'field.tls.extensionsLength',
      'field.tls.extensionsLength.description',
      extensionsStart,
      2,
      extensions.length,
      `${extensions.length}`,
      TLS_HANDSHAKE_SPEC,
    ),
  );

  const handshakeBodyLength = body.length;
  const handshake = [0x02, ...u24(handshakeBodyLength), ...body];
  const record = recordHeader(packetId, 22, handshake.length);
  fields.unshift(
    field(
      `${packetId}.tls.handshake.length`,
      'field.tls.handshakeLength',
      'field.tls.handshakeLength.description',
      1,
      3,
      handshakeBodyLength,
      `${handshakeBodyLength}`,
      TLS_HANDSHAKE_SPEC,
      true,
    ),
    field(
      `${packetId}.tls.handshake.type`,
      'field.tls.handshakeType',
      'field.tls.handshakeType.description',
      0,
      1,
      2,
      '2 (server_hello)',
      TLS_HANDSHAKE_SPEC,
    ),
  );

  return {
    bytes: [...record.bytes, ...handshake],
    contentType: 22,
    payloadLength: handshake.length,
    payloadProtocol: 'Handshake',
    payloadOpaque: false,
    payloadFields: fields,
  };
}

function buildEncryptedRecord(
  packetId: string,
  payloadLength: number,
  payloadProtocol: string,
): TlsRecord {
  const payload = Array.from({ length: payloadLength }, (_, index) => (index * 17 + 0x5a) & 0xff);
  const record = recordHeader(packetId, 23, payload.length);

  return {
    bytes: [...record.bytes, ...payload],
    contentType: 23,
    payloadLength: payload.length,
    payloadProtocol,
    payloadOpaque: true,
    payloadFields: [],
  };
}

export const TLS_RECORDS = {
  clientHello: buildClientHello('tls-packet-1'),
  serverHello: buildServerHello('tls-packet-2'),
  encryptedHandshake: buildEncryptedRecord('tls-packet-3', 96, 'Encrypted handshake'),
  clientFinished: buildEncryptedRecord('tls-packet-4', 48, 'Encrypted Finished'),
  applicationData: buildEncryptedRecord('tls-packet-5', 64, 'Encrypted application data'),
  closeNotify: buildEncryptedRecord('tls-packet-6', 24, 'Encrypted alert'),
} as const;

export function buildTlsPacket(input: TlsPacketInput): Packet {
  const packet = buildTcpPacket({
    ...input,
    payload: input.record.bytes,
    protocolLabel: 'TLSv1.3',
  });
  const applicationLayer = packet.layers.at(-1);
  if (!applicationLayer) return packet;

  const recordStart = applicationLayer.startByte;
  const recordEnd = recordStart + 5;
  const payloadEnd = recordEnd + input.record.payloadLength;

  packet.layers = [
    ...packet.layers.slice(0, -1),
    {
      id: `${input.id}.tls.record`,
      protocol: 'TLS Record',
      startByte: recordStart,
      endByte: recordEnd,
      fields: recordHeader(input.id, input.record.contentType, input.record.payloadLength).fields,
    },
    {
      id: `${input.id}.tls.payload`,
      protocol: input.record.payloadProtocol,
      startByte: recordEnd,
      endByte: payloadEnd,
      ...(input.record.payloadOpaque ? { opaque: true } : {}),
      fields: input.record.payloadFields,
    },
  ];

  return packet;
}
