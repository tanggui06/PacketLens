import type { Field, Layer, Packet } from '../../domain/types';

const ETHERNET_SPEC = 'IEEE 802.3 §3.1';
const IPV4_SPEC = 'RFC 791 §3.1';
const UDP_SPEC = 'RFC 768';
const QUIC_SPEC = 'RFC 9000 §17';

export interface QuicPacketInput {
  id: string;
  stepId: string;
  srcNodeId: string;
  dstNodeId: string;
  routeNodeIds?: string[];
  sendMs: number;
  arriveMs: number;
  infoKey: string;
  srcMac: string;
  dstMac: string;
  srcIp: string;
  dstIp: string;
  srcPort: number;
  dstPort: number;
  ipId: number;
  ttl: number;
  header: 'initial' | 'handshake' | 'short';
  packetNumber: number;
  dcid: number[];
  scid: number[];
  payloadLength: number;
  payloadSeed: number;
  protocolLabel: string;
}

function u16(value: number): number[] {
  return [(value >> 8) & 0xff, value & 0xff];
}

function quicVarint(value: number): number[] {
  if (value < 64) return [value];
  if (value < 16384) return [(0x40 | (value >> 8)) & 0xff, value & 0xff];
  return [0x80 | (value >> 24), (value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

function u32(value: number): number[] {
  return [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
}

function macBytes(mac: string): number[] {
  return mac.split(':').map((part) => Number.parseInt(part, 16));
}

function ipv4Bytes(address: string): number[] {
  return address.split('.').map((part) => Number.parseInt(part, 10));
}

function checksum(bytes: number[]): number {
  let sum = 0;
  for (let index = 0; index < bytes.length; index += 2) {
    sum += (bytes[index]! << 8) | (bytes[index + 1] ?? 0);
    while (sum > 0xffff) {
      sum = (sum & 0xffff) + (sum >> 16);
    }
  }
  return ~sum & 0xffff;
}

function udpChecksum(srcIp: string, dstIp: string, udpBytes: number[]): number {
  const pseudoHeader = [
    ...ipv4Bytes(srcIp),
    ...ipv4Bytes(dstIp),
    0,
    17,
    ...u16(udpBytes.length),
    ...udpBytes,
  ];
  return checksum(pseudoHeader) || 0xffff;
}

function field(
  id: string,
  nameKey: string,
  descriptionKey: string,
  bitOffset: number,
  bitLength: number,
  raw: number | string,
  display: string,
  specRef: string,
  example = false,
): Field {
  return {
    id,
    nameKey: `${nameKey}.name`,
    descriptionKey,
    bitOffset,
    bitLength,
    raw,
    display,
    specRef,
    ...(example ? { example: true } : {}),
  };
}

function quicHeader(input: QuicPacketInput): {
  bytes: number[];
  fields: Field[];
  typeName: string;
} {
  const pnLength = 4;
  const payloadLength = input.payloadLength;
  const packetNumberBytes = u32(input.packetNumber);
  const fields: Field[] = [];
  const bytes: number[] = [];

  const addHeaderField = (
    id: string,
    nameKey: string,
    descKey: string,
    byteOffset: number,
    length: number,
    raw: number | string,
    display: string,
    example = false,
  ) => {
    fields.push(
      field(
        `${input.id}.quic.${id}`,
        nameKey,
        descKey,
        byteOffset * 8,
        length * 8,
        raw,
        display,
        QUIC_SPEC,
        example,
      ),
    );
  };

  if (input.header === 'short') {
    const firstByte = 0x40 | (pnLength - 1);
    bytes.push(firstByte, ...input.dcid, ...packetNumberBytes);
    addHeaderField(
      'firstByte',
      'field.quic.firstByte',
      'field.quic.firstByte.description',
      0,
      1,
      firstByte,
      `0x${firstByte.toString(16)} (short header)`,
    );
    addHeaderField(
      'dcid',
      'field.quic.dcid',
      'field.quic.dcid.description',
      1,
      input.dcid.length,
      input.dcid.map((byte) => byte.toString(16).padStart(2, '0')).join(''),
      input.dcid.map((byte) => byte.toString(16).padStart(2, '0')).join(''),
      true,
    );
    addHeaderField(
      'packetNumber',
      'field.quic.packetNumber',
      'field.quic.packetNumber.description',
      1 + input.dcid.length,
      pnLength,
      input.packetNumber,
      `${input.packetNumber}`,
      true,
    );
    return { bytes, fields, typeName: '1-RTT' };
  }

  const typeBits = input.header === 'initial' ? 0x00 : 0x20;
  const firstByte = 0xc3 | typeBits;
  bytes.push(firstByte);
  bytes.push(...u32(1));
  bytes.push(input.dcid.length, ...input.dcid);
  bytes.push(input.scid.length, ...input.scid);
  addHeaderField(
    'firstByte',
    'field.quic.firstByte',
    'field.quic.firstByte.description',
    0,
    1,
    firstByte,
    `0x${firstByte.toString(16)} (long header, ${input.header})`,
  );
  addHeaderField(
    'version',
    'field.quic.version',
    'field.quic.version.description',
    1,
    4,
    1,
    '0x00000001 (QUIC v1)',
  );
  addHeaderField(
    'dcidLength',
    'field.quic.dcidLength',
    'field.quic.dcidLength.description',
    5,
    1,
    input.dcid.length,
    `${input.dcid.length}`,
  );
  addHeaderField(
    'dcid',
    'field.quic.dcid',
    'field.quic.dcid.description',
    6,
    input.dcid.length,
    input.dcid.map((byte) => byte.toString(16).padStart(2, '0')).join(''),
    input.dcid.map((byte) => byte.toString(16).padStart(2, '0')).join(''),
    true,
  );
  const scidLengthOffset = 6 + input.dcid.length;
  addHeaderField(
    'scidLength',
    'field.quic.scidLength',
    'field.quic.scidLength.description',
    scidLengthOffset,
    1,
    input.scid.length,
    `${input.scid.length}`,
  );
  addHeaderField(
    'scid',
    'field.quic.scid',
    'field.quic.scid.description',
    scidLengthOffset + 1,
    input.scid.length,
    input.scid.map((byte) => byte.toString(16).padStart(2, '0')).join(''),
    input.scid.map((byte) => byte.toString(16).padStart(2, '0')).join(''),
    true,
  );
  const lengthOffset = scidLengthOffset + 1 + input.scid.length;

  if (input.header === 'initial') {
    bytes.push(0);
    addHeaderField(
      'tokenLength',
      'field.quic.tokenLength',
      'field.quic.tokenLength.description',
      lengthOffset,
      1,
      0,
      '0',
    );
    const length = quicVarint(pnLength + payloadLength);
    bytes.push(...length);
    addHeaderField(
      'length',
      'field.quic.length',
      'field.quic.length.description',
      lengthOffset + 1,
      length.length,
      pnLength + payloadLength,
      `${pnLength + payloadLength}`,
    );
    bytes.push(...packetNumberBytes);
    addHeaderField(
      'packetNumber',
      'field.quic.packetNumber',
      'field.quic.packetNumber.description',
      lengthOffset + 1 + length.length,
      pnLength,
      input.packetNumber,
      `${input.packetNumber}`,
      true,
    );
  } else {
    const length = quicVarint(pnLength + payloadLength);
    bytes.push(...length);
    addHeaderField(
      'length',
      'field.quic.length',
      'field.quic.length.description',
      lengthOffset,
      length.length,
      pnLength + payloadLength,
      `${pnLength + payloadLength}`,
    );
    bytes.push(...packetNumberBytes);
    addHeaderField(
      'packetNumber',
      'field.quic.packetNumber',
      'field.quic.packetNumber.description',
      lengthOffset + length.length,
      pnLength,
      input.packetNumber,
      `${input.packetNumber}`,
      true,
    );
  }

  return { bytes, fields, typeName: input.header === 'initial' ? 'Initial' : 'Handshake' };
}

export function buildQuicPacket(input: QuicPacketInput): Packet {
  const header = quicHeader(input);
  const payload = Array.from(
    { length: input.payloadLength },
    (_, index) => (input.payloadSeed + index * 11) & 0xff,
  );
  const quicBytes = [...header.bytes, ...payload];
  const udpLength = 8 + quicBytes.length;
  const totalLength = 20 + udpLength;

  const udpBytes = [
    ...u16(input.srcPort),
    ...u16(input.dstPort),
    ...u16(udpLength),
    0x00,
    0x00,
    ...quicBytes,
  ];
  const udpChecksumValue = udpChecksum(input.srcIp, input.dstIp, udpBytes);
  udpBytes[6] = (udpChecksumValue >> 8) & 0xff;
  udpBytes[7] = udpChecksumValue & 0xff;

  const ipBytes = [
    0x45,
    0x00,
    ...u16(totalLength),
    ...u16(input.ipId),
    0x40,
    0x00,
    input.ttl,
    17,
    0x00,
    0x00,
    ...ipv4Bytes(input.srcIp),
    ...ipv4Bytes(input.dstIp),
  ];
  const ipChecksum = checksum(ipBytes);
  ipBytes[10] = (ipChecksum >> 8) & 0xff;
  ipBytes[11] = ipChecksum & 0xff;

  const bytes = [
    ...macBytes(input.dstMac),
    ...macBytes(input.srcMac),
    0x08,
    0x00,
    ...ipBytes,
    ...udpBytes,
  ];

  const ethernetFields = [
    field(
      `${input.id}.ethernet.dst`,
      'field.ethernet.dstMac',
      'field.ethernet.dstMac.description',
      0,
      48,
      input.dstMac,
      input.dstMac,
      ETHERNET_SPEC,
      true,
    ),
    field(
      `${input.id}.ethernet.src`,
      'field.ethernet.srcMac',
      'field.ethernet.srcMac.description',
      48,
      48,
      input.srcMac,
      input.srcMac,
      ETHERNET_SPEC,
      true,
    ),
    field(
      `${input.id}.ethernet.type`,
      'field.ethernet.etherType',
      'field.ethernet.etherType.description',
      96,
      16,
      0x0800,
      '0x0800 (IPv4)',
      ETHERNET_SPEC,
    ),
  ];

  const ipv4Fields = [
    field(
      `${input.id}.ipv4.version`,
      'field.ipv4.version',
      'field.ipv4.version.description',
      0,
      4,
      4,
      '4',
      IPV4_SPEC,
    ),
    field(
      `${input.id}.ipv4.ihl`,
      'field.ipv4.ihl',
      'field.ipv4.ihl.description',
      4,
      4,
      5,
      '5 (20 bytes)',
      IPV4_SPEC,
    ),
    field(
      `${input.id}.ipv4.dscp`,
      'field.ipv4.dscpEcn',
      'field.ipv4.dscpEcn.description',
      8,
      8,
      0,
      '0',
      IPV4_SPEC,
    ),
    field(
      `${input.id}.ipv4.totalLength`,
      'field.ipv4.totalLength',
      'field.ipv4.totalLength.description',
      16,
      16,
      totalLength,
      `${totalLength}`,
      IPV4_SPEC,
    ),
    field(
      `${input.id}.ipv4.identification`,
      'field.ipv4.identification',
      'field.ipv4.identification.description',
      32,
      16,
      input.ipId,
      `0x${input.ipId.toString(16).padStart(4, '0')}`,
      IPV4_SPEC,
      true,
    ),
    field(
      `${input.id}.ipv4.flagsFragment`,
      'field.ipv4.flagsFragment',
      'field.ipv4.flagsFragment.description',
      48,
      16,
      0x4000,
      '0x4000 (DF)',
      IPV4_SPEC,
    ),
    field(
      `${input.id}.ipv4.ttl`,
      'field.ipv4.ttl',
      'field.ipv4.ttl.description',
      64,
      8,
      input.ttl,
      `${input.ttl}`,
      IPV4_SPEC,
      true,
    ),
    field(
      `${input.id}.ipv4.protocol`,
      'field.ipv4.protocol',
      'field.ipv4.protocol.description',
      72,
      8,
      17,
      '17 (UDP)',
      IPV4_SPEC,
    ),
    field(
      `${input.id}.ipv4.checksum`,
      'field.ipv4.headerChecksum',
      'field.ipv4.headerChecksum.description',
      80,
      16,
      ipChecksum,
      `0x${ipChecksum.toString(16).padStart(4, '0')}`,
      IPV4_SPEC,
    ),
    field(
      `${input.id}.ipv4.src`,
      'field.ipv4.srcAddress',
      'field.ipv4.srcAddress.description',
      96,
      32,
      input.srcIp,
      input.srcIp,
      IPV4_SPEC,
      true,
    ),
    field(
      `${input.id}.ipv4.dst`,
      'field.ipv4.dstAddress',
      'field.ipv4.dstAddress.description',
      128,
      32,
      input.dstIp,
      input.dstIp,
      IPV4_SPEC,
      true,
    ),
  ];

  const udpFields = [
    field(
      `${input.id}.udp.srcPort`,
      'field.udp.srcPort',
      'field.udp.srcPort.description',
      0,
      16,
      input.srcPort,
      `${input.srcPort}`,
      UDP_SPEC,
    ),
    field(
      `${input.id}.udp.dstPort`,
      'field.udp.dstPort',
      'field.udp.dstPort.description',
      16,
      16,
      input.dstPort,
      `${input.dstPort}`,
      UDP_SPEC,
    ),
    field(
      `${input.id}.udp.length`,
      'field.udp.length',
      'field.udp.length.description',
      32,
      16,
      udpLength,
      `${udpLength}`,
      UDP_SPEC,
    ),
    field(
      `${input.id}.udp.checksum`,
      'field.udp.checksum',
      'field.udp.checksum.description',
      48,
      16,
      udpChecksumValue,
      `0x${udpChecksumValue.toString(16).padStart(4, '0')}`,
      UDP_SPEC,
    ),
  ];

  const layers: Layer[] = [
    {
      id: `${input.id}.ethernet`,
      protocol: 'Ethernet II',
      startByte: 0,
      endByte: 14,
      fields: ethernetFields,
    },
    {
      id: `${input.id}.ipv4`,
      protocol: 'IPv4',
      startByte: 14,
      endByte: 34,
      fields: ipv4Fields,
    },
    {
      id: `${input.id}.udp`,
      protocol: 'UDP',
      startByte: 34,
      endByte: 42,
      fields: udpFields,
    },
    {
      id: `${input.id}.quic`,
      protocol: 'QUIC Packet',
      startByte: 42,
      endByte: 42 + header.bytes.length,
      fields: header.fields,
    },
    {
      id: `${input.id}.encrypted`,
      protocol: `Encrypted ${header.typeName} payload`,
      startByte: 42 + header.bytes.length,
      endByte: 42 + quicBytes.length,
      opaque: true,
      fields: [],
    },
  ];

  return {
    id: input.id,
    stepId: input.stepId,
    srcNodeId: input.srcNodeId,
    dstNodeId: input.dstNodeId,
    routeNodeIds: input.routeNodeIds,
    sendMs: input.sendMs,
    arriveMs: input.arriveMs,
    protocolLabel: input.protocolLabel,
    infoKey: input.infoKey,
    bytes,
    layers,
  };
}
