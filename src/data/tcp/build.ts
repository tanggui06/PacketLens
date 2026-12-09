import type { Field, Layer, Packet } from '../../domain/types';

const ETHERNET_SPEC = 'IEEE 802.3 §3.1';
const IPV4_SPEC = 'RFC 791 §3.1';
const TCP_SPEC = 'RFC 9293 §3.1';

export interface TcpFlags {
  cwr?: boolean;
  ece?: boolean;
  urg?: boolean;
  ack?: boolean;
  psh?: boolean;
  rst?: boolean;
  syn?: boolean;
  fin?: boolean;
}

export interface TcpPacketInput {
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
  seq: number;
  ack: number;
  flags: TcpFlags;
  window?: number;
  urgentPointer?: number;
  mss?: number;
  sack?: Array<{ left: number; right: number }>;
  payload?: number[];
  protocolLabel?: string;
  delivery?: 'delivered' | 'lost';
  retransmissionOf?: string;
}

function u16(value: number): number[] {
  return [(value >> 8) & 0xff, value & 0xff];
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

function tcpChecksum(srcIp: string, dstIp: string, tcpBytes: number[]): number {
  const pseudoHeader = [
    ...ipv4Bytes(srcIp),
    ...ipv4Bytes(dstIp),
    0,
    6,
    ...u16(tcpBytes.length),
    ...tcpBytes,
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

function flagByte(flags: TcpFlags): number {
  return (
    (flags.cwr ? 0x80 : 0) |
    (flags.ece ? 0x40 : 0) |
    (flags.urg ? 0x20 : 0) |
    (flags.ack ? 0x10 : 0) |
    (flags.psh ? 0x08 : 0) |
    (flags.rst ? 0x04 : 0) |
    (flags.syn ? 0x02 : 0) |
    (flags.fin ? 0x01 : 0)
  );
}

function flagDisplay(flags: TcpFlags): string {
  const names = [
    flags.cwr ? 'CWR' : '',
    flags.ece ? 'ECE' : '',
    flags.urg ? 'URG' : '',
    flags.ack ? 'ACK' : '',
    flags.psh ? 'PSH' : '',
    flags.rst ? 'RST' : '',
    flags.syn ? 'SYN' : '',
    flags.fin ? 'FIN' : '',
  ].filter(Boolean);
  return `0x${flagByte(flags).toString(16).padStart(2, '0')} (${names.join(', ')})`;
}

export function buildTcpPacket(input: TcpPacketInput): Packet {
  const window = input.window ?? 64240;
  const urgentPointer = input.urgentPointer ?? 0;
  const payload = input.payload ?? [];
  const sack = input.sack ?? [];
  const sackLength = sack.length === 0 ? 0 : 2 + sack.length * 8;
  const optionsLength = (input.mss === undefined ? 0 : 4) + sackLength;
  const tcpHeaderLength = 20 + optionsLength;
  const tcpLength = tcpHeaderLength + payload.length;
  const totalLength = 20 + tcpLength;
  const flags = input.flags;
  const dataOffset = tcpHeaderLength / 4;
  const flagValue = flagByte(flags);

  const tcpHeader = [
    ...u16(input.srcPort),
    ...u16(input.dstPort),
    ...u32(input.seq),
    ...u32(input.ack),
    dataOffset << 4,
    flagValue,
    ...u16(window),
    0x00,
    0x00,
    ...u16(urgentPointer),
    ...(input.mss === undefined ? [] : [0x02, 0x04, ...u16(input.mss)]),
    ...(sack.length === 0
      ? []
      : [0x05, sackLength, ...sack.flatMap((block) => [...u32(block.left), ...u32(block.right)])]),
  ];
  const tcpBytes = [...tcpHeader, ...payload];
  const tcpChecksumValue = tcpChecksum(input.srcIp, input.dstIp, tcpBytes);
  tcpBytes[16] = (tcpChecksumValue >> 8) & 0xff;
  tcpBytes[17] = tcpChecksumValue & 0xff;

  const ipBytes = [
    0x45,
    0x00,
    ...u16(totalLength),
    ...u16(input.ipId),
    0x40,
    0x00,
    input.ttl,
    6,
    0x00,
    0x00,
    ...ipv4Bytes(input.srcIp),
    ...ipv4Bytes(input.dstIp),
  ];
  const ipChecksum = checksum(ipBytes);
  ipBytes[10] = (ipChecksum >> 8) & 0xff;
  ipBytes[11] = ipChecksum & 0xff;

  const ethernetBytes = [...macBytes(input.dstMac), ...macBytes(input.srcMac), 0x08, 0x00];
  const bytes = [...ethernetBytes, ...ipBytes, ...tcpBytes];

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
      6,
      '6 (TCP)',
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

  const flagFields = [
    field(
      `${input.id}.tcp.flags.cwr`,
      'field.tcp.cwr',
      'field.tcp.cwr.description',
      104,
      1,
      flags.cwr ? 1 : 0,
      flags.cwr ? '1' : '0',
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.flags.ece`,
      'field.tcp.ece',
      'field.tcp.ece.description',
      105,
      1,
      flags.ece ? 1 : 0,
      flags.ece ? '1' : '0',
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.flags.urg`,
      'field.tcp.urg',
      'field.tcp.urg.description',
      106,
      1,
      flags.urg ? 1 : 0,
      flags.urg ? '1' : '0',
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.flags.ack`,
      'field.tcp.ackFlag',
      'field.tcp.ackFlag.description',
      107,
      1,
      flags.ack ? 1 : 0,
      flags.ack ? '1' : '0',
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.flags.psh`,
      'field.tcp.psh',
      'field.tcp.psh.description',
      108,
      1,
      flags.psh ? 1 : 0,
      flags.psh ? '1' : '0',
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.flags.rst`,
      'field.tcp.rst',
      'field.tcp.rst.description',
      109,
      1,
      flags.rst ? 1 : 0,
      flags.rst ? '1' : '0',
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.flags.syn`,
      'field.tcp.syn',
      'field.tcp.syn.description',
      110,
      1,
      flags.syn ? 1 : 0,
      flags.syn ? '1' : '0',
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.flags.fin`,
      'field.tcp.fin',
      'field.tcp.fin.description',
      111,
      1,
      flags.fin ? 1 : 0,
      flags.fin ? '1' : '0',
      TCP_SPEC,
    ),
  ];

  const tcpFields = [
    field(
      `${input.id}.tcp.srcPort`,
      'field.tcp.srcPort',
      'field.tcp.srcPort.description',
      0,
      16,
      input.srcPort,
      `${input.srcPort}`,
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.dstPort`,
      'field.tcp.dstPort',
      'field.tcp.dstPort.description',
      16,
      16,
      input.dstPort,
      `${input.dstPort}`,
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.seq`,
      'field.tcp.seq',
      'field.tcp.seq.description',
      32,
      32,
      input.seq,
      `${input.seq}`,
      TCP_SPEC,
      true,
    ),
    field(
      `${input.id}.tcp.ack`,
      'field.tcp.ack',
      'field.tcp.ack.description',
      64,
      32,
      input.ack,
      `${input.ack}`,
      TCP_SPEC,
      true,
    ),
    field(
      `${input.id}.tcp.dataOffset`,
      'field.tcp.dataOffset',
      'field.tcp.dataOffset.description',
      96,
      4,
      dataOffset,
      `${dataOffset} (${tcpHeaderLength} bytes)`,
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.reserved`,
      'field.tcp.reserved',
      'field.tcp.reserved.description',
      100,
      3,
      0,
      '0',
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.ns`,
      'field.tcp.ns',
      'field.tcp.ns.description',
      103,
      1,
      0,
      '0',
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.flags`,
      'field.tcp.flags',
      'field.tcp.flags.description',
      104,
      8,
      flagValue,
      flagDisplay(flags),
      TCP_SPEC,
      false,
      flagFields,
    ),
    field(
      `${input.id}.tcp.window`,
      'field.tcp.window',
      'field.tcp.window.description',
      112,
      16,
      window,
      `${window}`,
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.checksum`,
      'field.tcp.checksum',
      'field.tcp.checksum.description',
      128,
      16,
      tcpChecksumValue,
      `0x${tcpChecksumValue.toString(16).padStart(4, '0')}`,
      TCP_SPEC,
    ),
    field(
      `${input.id}.tcp.urgentPointer`,
      'field.tcp.urgentPointer',
      'field.tcp.urgentPointer.description',
      144,
      16,
      urgentPointer,
      `${urgentPointer}`,
      TCP_SPEC,
    ),
    ...(input.mss === undefined
      ? []
      : [
          field(
            `${input.id}.tcp.options`,
            'field.tcp.options',
            'field.tcp.options.description',
            160,
            32,
            `MSS=${input.mss}`,
            `MSS=${input.mss}`,
            TCP_SPEC,
            false,
            [
              field(
                `${input.id}.tcp.options.kind`,
                'field.tcp.optionKind',
                'field.tcp.optionKind.description',
                160,
                8,
                2,
                '2 (MSS)',
                TCP_SPEC,
              ),
              field(
                `${input.id}.tcp.options.length`,
                'field.tcp.optionLength',
                'field.tcp.optionLength.description',
                168,
                8,
                4,
                '4',
                TCP_SPEC,
              ),
              field(
                `${input.id}.tcp.options.mss`,
                'field.tcp.mss',
                'field.tcp.mss.description',
                176,
                16,
                input.mss,
                `${input.mss}`,
                TCP_SPEC,
                true,
              ),
            ],
          ),
        ]),
    ...(sack.length === 0
      ? []
      : [
          field(
            `${input.id}.tcp.sack`,
            'field.tcp.sack',
            'field.tcp.sack.description',
            160 + (input.mss === undefined ? 0 : 32),
            sackLength * 8,
            `SACK=${sack.map((block) => `${block.left}-${block.right}`).join(', ')}`,
            `SACK=${sack.map((block) => `${block.left}-${block.right}`).join(', ')}`,
            TCP_SPEC,
            false,
            [
              field(
                `${input.id}.tcp.sack.kind`,
                'field.tcp.optionKind',
                'field.tcp.optionKind.description',
                160 + (input.mss === undefined ? 0 : 32),
                8,
                5,
                '5 (SACK)',
                TCP_SPEC,
              ),
              field(
                `${input.id}.tcp.sack.length`,
                'field.tcp.optionLength',
                'field.tcp.optionLength.description',
                168 + (input.mss === undefined ? 0 : 32),
                8,
                sackLength,
                `${sackLength}`,
                TCP_SPEC,
              ),
              ...sack.flatMap((block, index) => [
                field(
                  `${input.id}.tcp.sack.block${index + 1}.left`,
                  'field.tcp.sackLeft',
                  'field.tcp.sackLeft.description',
                  176 + (input.mss === undefined ? 0 : 32) + index * 64,
                  32,
                  block.left,
                  `${block.left}`,
                  TCP_SPEC,
                  true,
                ),
                field(
                  `${input.id}.tcp.sack.block${index + 1}.right`,
                  'field.tcp.sackRight',
                  'field.tcp.sackRight.description',
                  208 + (input.mss === undefined ? 0 : 32) + index * 64,
                  32,
                  block.right,
                  `${block.right}`,
                  TCP_SPEC,
                  true,
                ),
              ]),
            ],
          ),
        ]),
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
      id: `${input.id}.tcp`,
      protocol: 'TCP',
      startByte: 34,
      endByte: 34 + tcpHeaderLength,
      fields: tcpFields,
    },
  ];

  if (payload.length > 0) {
    layers.push({
      id: `${input.id}.application`,
      protocol: 'Application data',
      startByte: 34 + tcpHeaderLength,
      endByte: 34 + tcpHeaderLength + payload.length,
      opaque: true,
      fields: [],
    });
  }

  return {
    id: input.id,
    stepId: input.stepId,
    srcNodeId: input.srcNodeId,
    dstNodeId: input.dstNodeId,
    routeNodeIds: input.routeNodeIds,
    sendMs: input.sendMs,
    arriveMs: input.arriveMs,
    protocolLabel: input.protocolLabel ?? 'TCP',
    infoKey: input.infoKey,
    bytes,
    layers,
    ...(input.delivery ? { delivery: input.delivery } : {}),
    ...(input.retransmissionOf ? { retransmissionOf: input.retransmissionOf } : {}),
  };
}
