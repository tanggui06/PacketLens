import type { Field, Layer, Packet } from '../../domain/types';

export interface DnsQuestion {
  name: string;
  type: number;
  qclass: number;
}

export type DnsRdata = { kind: 'A'; address: string } | { kind: 'NS'; name: string };

export interface DnsRecord {
  name: string;
  type: number;
  rclass: number;
  ttl: number;
  rdata: DnsRdata;
}

export interface DnsMessage {
  id: number;
  flags: number;
  questions: DnsQuestion[];
  answers: DnsRecord[];
  authorities: DnsRecord[];
  additionals: DnsRecord[];
}

export interface DnsEncoded {
  bytes: number[];
  fields: Field[];
}

export interface PacketInput {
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
  dns: DnsMessage;
}

export interface DnsFlags {
  qr?: number;
  opcode?: number;
  aa?: number;
  tc?: number;
  rd?: number;
  ra?: number;
  rcode?: number;
}

const DNS_SPEC = 'RFC 1035 §4.1';
const ETHERNET_SPEC = 'IEEE 802.3 §3.1';
const IPV4_SPEC = 'RFC 791 §3.1';
const UDP_SPEC = 'RFC 768';

export function flags(input: DnsFlags = {}): number {
  return (
    ((input.qr ?? 0) << 15) |
    ((input.opcode ?? 0) << 11) |
    ((input.aa ?? 0) << 10) |
    ((input.tc ?? 0) << 9) |
    ((input.rd ?? 0) << 8) |
    ((input.ra ?? 0) << 7) |
    (input.rcode ?? 0)
  );
}

export function u16(value: number): number[] {
  return [(value >> 8) & 0xff, value & 0xff];
}

export function macBytes(mac: string): number[] {
  return mac.split(':').map((part) => Number.parseInt(part, 16));
}

export function ipv4Bytes(address: string): number[] {
  return address.split('.').map((part) => Number.parseInt(part, 10));
}

export function encodeName(name: string): number[] {
  const normalized = name.endsWith('.') ? name.slice(0, -1) : name;
  const labels = normalized ? normalized.split('.') : [];
  const bytes: number[] = [];

  for (const label of labels) {
    if (label.length === 0 || label.length > 63) {
      throw new Error(`Invalid DNS label: ${label}`);
    }
    bytes.push(label.length);
    for (const char of label) {
      const code = char.charCodeAt(0);
      if (code > 0x7f) {
        throw new Error(`DNS name must be ASCII for this fixture: ${name}`);
      }
      bytes.push(code);
    }
  }

  bytes.push(0);
  return bytes;
}

function checksum(bytes: number[]): number {
  let sum = 0;

  for (let index = 0; index < bytes.length; index += 2) {
    sum += (bytes[index] << 8) | (bytes[index + 1] ?? 0);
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
  children?: Field[],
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
    ...(children ? { children } : {}),
  };
}

function recordRdata(record: DnsRecord): { bytes: number[]; raw: string } {
  if (record.rdata.kind === 'A') {
    return { bytes: ipv4Bytes(record.rdata.address), raw: record.rdata.address };
  }

  return { bytes: encodeName(record.rdata.name), raw: record.rdata.name };
}

export function encodeDnsMessage(packetId: string, message: DnsMessage): DnsEncoded {
  const bytes: number[] = [];
  const fields: Field[] = [];
  let bit = 0;

  const push = (value: number, width: number) => {
    for (let index = width / 8 - 1; index >= 0; index -= 1) {
      bytes.push((value >> (index * 8)) & 0xff);
    }
  };

  const pushField = (value: Field) => {
    fields.push(value);
    bit += value.bitLength;
  };

  push(message.id, 16);
  pushField(
    field(
      `${packetId}.dns.header.id`,
      'field.dns.id',
      'field.dns.id.description',
      0,
      16,
      message.id,
      `0x${message.id.toString(16).padStart(4, '0')}`,
      DNS_SPEC,
      true,
    ),
  );

  const flagChildren: Field[] = [
    field(
      `${packetId}.dns.header.flags.qr`,
      'field.dns.qr',
      'field.dns.qr.description',
      16,
      1,
      (message.flags >> 15) & 1,
      (message.flags >> 15) & 1 ? '1 (response)' : '0 (query)',
      DNS_SPEC,
    ),
    field(
      `${packetId}.dns.header.flags.opcode`,
      'field.dns.opcode',
      'field.dns.opcode.description',
      17,
      4,
      (message.flags >> 11) & 0xf,
      `${(message.flags >> 11) & 0xf} (QUERY)`,
      DNS_SPEC,
    ),
    field(
      `${packetId}.dns.header.flags.aa`,
      'field.dns.aa',
      'field.dns.aa.description',
      21,
      1,
      (message.flags >> 10) & 1,
      `${(message.flags >> 10) & 1}`,
      DNS_SPEC,
    ),
    field(
      `${packetId}.dns.header.flags.tc`,
      'field.dns.tc',
      'field.dns.tc.description',
      22,
      1,
      (message.flags >> 9) & 1,
      `${(message.flags >> 9) & 1}`,
      DNS_SPEC,
    ),
    field(
      `${packetId}.dns.header.flags.rd`,
      'field.dns.rd',
      'field.dns.rd.description',
      23,
      1,
      (message.flags >> 8) & 1,
      `${(message.flags >> 8) & 1}`,
      DNS_SPEC,
    ),
    field(
      `${packetId}.dns.header.flags.ra`,
      'field.dns.ra',
      'field.dns.ra.description',
      24,
      1,
      (message.flags >> 7) & 1,
      `${(message.flags >> 7) & 1}`,
      DNS_SPEC,
    ),
    field(
      `${packetId}.dns.header.flags.z`,
      'field.dns.z',
      'field.dns.z.description',
      25,
      1,
      0,
      '0',
      DNS_SPEC,
    ),
    field(
      `${packetId}.dns.header.flags.ad`,
      'field.dns.ad',
      'field.dns.ad.description',
      26,
      1,
      0,
      '0',
      DNS_SPEC,
    ),
    field(
      `${packetId}.dns.header.flags.cd`,
      'field.dns.cd',
      'field.dns.cd.description',
      27,
      1,
      0,
      '0',
      DNS_SPEC,
    ),
    field(
      `${packetId}.dns.header.flags.rcode`,
      'field.dns.rcode',
      'field.dns.rcode.description',
      28,
      4,
      message.flags & 0xf,
      `${message.flags & 0xf} (NOERROR)`,
      DNS_SPEC,
    ),
  ];

  push(message.flags, 16);
  fields.push(
    field(
      `${packetId}.dns.header.flags`,
      'field.dns.flags',
      'field.dns.flags.description',
      16,
      16,
      message.flags,
      `0x${message.flags.toString(16).padStart(4, '0')}`,
      DNS_SPEC,
      false,
      flagChildren,
    ),
  );
  bit += 16;

  const counts = [
    ['qdcount', message.questions.length],
    ['ancount', message.answers.length],
    ['nscount', message.authorities.length],
    ['arcount', message.additionals.length],
  ] as const;

  for (const [name, count] of counts) {
    push(count, 16);
    pushField(
      field(
        `${packetId}.dns.header.${name}`,
        `field.dns.${name}`,
        `field.dns.${name}.description`,
        bit,
        16,
        count,
        `${count}`,
        DNS_SPEC,
      ),
    );
  }

  const pushQuestion = (question: DnsQuestion, index: number) => {
    const name = encodeName(question.name);
    const nameBit = bit;
    bytes.push(...name);
    pushField(
      field(
        `${packetId}.dns.question.${index}.name`,
        'field.dns.qname',
        'field.dns.qname.description',
        nameBit,
        name.length * 8,
        question.name,
        question.name,
        DNS_SPEC,
      ),
    );

    push(question.type, 16);
    pushField(
      field(
        `${packetId}.dns.question.${index}.type`,
        'field.dns.qtype',
        'field.dns.qtype.description',
        bit,
        16,
        question.type,
        `${question.type} (A)`,
        DNS_SPEC,
      ),
    );

    push(question.qclass, 16);
    pushField(
      field(
        `${packetId}.dns.question.${index}.class`,
        'field.dns.qclass',
        'field.dns.qclass.description',
        bit,
        16,
        question.qclass,
        `${question.qclass} (IN)`,
        DNS_SPEC,
      ),
    );
  };

  message.questions.forEach(pushQuestion);

  const pushRecords = (records: DnsRecord[], section: string) => {
    records.forEach((record, index) => {
      const name = encodeName(record.name);
      const nameBit = bit;
      bytes.push(...name);
      pushField(
        field(
          `${packetId}.dns.${section}.${index}.name`,
          'field.dns.name',
          'field.dns.name.description',
          nameBit,
          name.length * 8,
          record.name,
          record.name,
          DNS_SPEC,
        ),
      );

      push(record.type, 16);
      pushField(
        field(
          `${packetId}.dns.${section}.${index}.type`,
          'field.dns.type',
          'field.dns.type.description',
          bit,
          16,
          record.type,
          record.type === 1 ? '1 (A)' : record.type === 2 ? '2 (NS)' : `${record.type}`,
          DNS_SPEC,
        ),
      );

      push(record.rclass, 16);
      pushField(
        field(
          `${packetId}.dns.${section}.${index}.class`,
          'field.dns.class',
          'field.dns.class.description',
          bit,
          16,
          record.rclass,
          `${record.rclass} (IN)`,
          DNS_SPEC,
        ),
      );

      push(record.ttl, 32);
      pushField(
        field(
          `${packetId}.dns.${section}.${index}.ttl`,
          'field.dns.ttl',
          'field.dns.ttl.description',
          bit,
          32,
          record.ttl,
          `${record.ttl}`,
          DNS_SPEC,
          true,
        ),
      );

      const rdata = recordRdata(record);
      push(rdata.bytes.length, 16);
      pushField(
        field(
          `${packetId}.dns.${section}.${index}.rdlength`,
          'field.dns.rdlength',
          'field.dns.rdlength.description',
          bit,
          16,
          rdata.bytes.length,
          `${rdata.bytes.length}`,
          DNS_SPEC,
        ),
      );

      const rdataBit = bit;
      bytes.push(...rdata.bytes);
      pushField(
        field(
          `${packetId}.dns.${section}.${index}.rdata`,
          'field.dns.rdata',
          'field.dns.rdata.description',
          rdataBit,
          rdata.bytes.length * 8,
          rdata.raw,
          rdata.raw,
          DNS_SPEC,
          true,
        ),
      );
    });
  };

  pushRecords(message.answers, 'answer');
  pushRecords(message.authorities, 'authority');
  pushRecords(message.additionals, 'additional');

  return { bytes, fields };
}

export function buildPacket(input: PacketInput): Packet {
  const dns = encodeDnsMessage(input.id, input.dns);
  const ipHeaderLength = 20;
  const udpHeaderLength = 8;
  const totalLength = ipHeaderLength + udpHeaderLength + dns.bytes.length;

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

  const udpLength = udpHeaderLength + dns.bytes.length;
  const udpBytes = [
    ...u16(input.srcPort),
    ...u16(input.dstPort),
    ...u16(udpLength),
    0x00,
    0x00,
    ...dns.bytes,
  ];
  const udpChecksumValue = udpChecksum(input.srcIp, input.dstIp, udpBytes);
  udpBytes[6] = (udpChecksumValue >> 8) & 0xff;
  udpBytes[7] = udpChecksumValue & 0xff;

  const ethernetBytes = [...macBytes(input.dstMac), ...macBytes(input.srcMac), 0x08, 0x00];
  const bytes = [...ethernetBytes, ...ipBytes, ...udpBytes];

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
      id: `${input.id}.dns`,
      protocol: 'DNS',
      startByte: 42,
      endByte: 42 + dns.bytes.length,
      fields: dns.fields,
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
    protocolLabel: 'DNS',
    infoKey: input.infoKey,
    bytes,
    layers,
  };
}
