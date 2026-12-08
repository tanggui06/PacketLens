import type { Field, Layer, Packet } from '../../domain/types';
import { buildTcpPacket, type TcpPacketInput } from '../tcp/build';

const FRAME_SPEC = 'RFC 9113 §4';

export interface H2LayerSpec {
  protocol: string;
  bytes: number[];
  fields: Field[];
  opaque?: boolean;
}

export interface H2PacketInput extends Omit<TcpPacketInput, 'payload' | 'protocolLabel'> {
  segments: H2LayerSpec[];
}

function u16(value: number): number[] {
  return [(value >> 8) & 0xff, value & 0xff];
}

function u24(value: number): number[] {
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

function u32(value: number): number[] {
  return [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
}

function ascii(value: string): number[] {
  return [...value].map((char) => char.charCodeAt(0));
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

function flagDisplay(flags: number): string {
  const names = [
    flags & 0x1 ? 'END_STREAM' : '',
    flags & 0x4 ? 'END_HEADERS' : '',
    flags & 0x8 ? 'PADDED' : '',
    flags & 0x20 ? 'PRIORITY' : '',
  ].filter(Boolean);
  return `0x${flags.toString(16)} (${names.join(', ') || 'none'})`;
}

function frameHeader(
  packetId: string,
  prefix: string,
  length: number,
  type: number,
  typeName: string,
  flags: number,
  streamId: number,
): { bytes: number[]; fields: Field[] } {
  return {
    bytes: [...u24(length), type, flags, 0, ...u24(streamId & 0x7fffffff)],
    fields: [
      field(
        `${packetId}.${prefix}.length`,
        'field.http2.frameLength',
        'field.http2.frameLength.description',
        0,
        24,
        length,
        `${length}`,
        FRAME_SPEC,
        true,
      ),
      field(
        `${packetId}.${prefix}.type`,
        'field.http2.frameType',
        'field.http2.frameType.description',
        24,
        8,
        type,
        `${type} (${typeName})`,
        FRAME_SPEC,
        true,
      ),
      field(
        `${packetId}.${prefix}.flags`,
        'field.http2.frameFlags',
        'field.http2.frameFlags.description',
        32,
        8,
        flags,
        flagDisplay(flags),
        FRAME_SPEC,
      ),
      field(
        `${packetId}.${prefix}.reserved`,
        'field.http2.frameReserved',
        'field.http2.frameReserved.description',
        40,
        1,
        0,
        '0',
        FRAME_SPEC,
      ),
      field(
        `${packetId}.${prefix}.streamId`,
        'field.http2.streamId',
        'field.http2.streamId.description',
        41,
        31,
        streamId,
        `${streamId}`,
        FRAME_SPEC,
        true,
      ),
    ],
  };
}

export function prefaceLayer(packetId: string): H2LayerSpec {
  const preface = 'PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n';
  return {
    protocol: 'HTTP/2 Preface',
    bytes: ascii(preface),
    fields: [
      field(
        `${packetId}.preface`,
        'field.http2.preface',
        'field.http2.preface.description',
        0,
        preface.length * 8,
        preface,
        'PRI * HTTP/2.0\\r\\n\\r\\nSM\\r\\n\\r\\n',
        'RFC 9113 §3.4',
        true,
      ),
    ],
  };
}

export function settingsFrame(
  packetId: string,
  entries: Array<{ id: number; name: string; value: number }>,
): H2LayerSpec {
  const payload = entries.flatMap((entry) => [...u16(entry.id), ...u32(entry.value)]);
  const header = frameHeader(packetId, 'settings', payload.length, 4, 'SETTINGS', 0, 0);
  const fields = [
    ...header.fields,
    ...entries.map((entry, index) =>
      field(
        `${packetId}.settings.${entry.id}`,
        'field.http2.setting',
        'field.http2.setting.description',
        (9 + index * 6) * 8,
        48,
        entry.value,
        `${entry.name}=${entry.value}`,
        FRAME_SPEC,
        true,
      ),
    ),
  ];

  return {
    protocol: 'HTTP/2 SETTINGS',
    bytes: [...header.bytes, ...payload],
    fields,
  };
}

export function headersFrame(
  packetId: string,
  streamId: number,
  flags: number,
  block: number[],
): H2LayerSpec[] {
  const header = frameHeader(packetId, 'headers', block.length, 1, 'HEADERS', flags, streamId);
  return [
    {
      protocol: 'HTTP/2 HEADERS',
      bytes: header.bytes,
      fields: header.fields,
    },
    {
      protocol: 'HPACK block',
      bytes: block,
      fields: [],
      opaque: true,
    },
  ];
}

export function dataFrame(
  packetId: string,
  streamId: number,
  flags: number,
  body: string,
): H2LayerSpec[] {
  const bodyBytes = ascii(body);
  const header = frameHeader(packetId, 'data', bodyBytes.length, 0, 'DATA', flags, streamId);
  return [
    {
      protocol: 'HTTP/2 DATA',
      bytes: header.bytes,
      fields: header.fields,
    },
    {
      protocol: 'DATA payload',
      bytes: bodyBytes,
      fields: [
        field(
          `${packetId}.data.body`,
          'field.http2.data',
          'field.http2.data.description',
          0,
          bodyBytes.length * 8,
          body,
          body,
          FRAME_SPEC,
          true,
        ),
      ],
    },
  ];
}

export function windowUpdateFrame(
  packetId: string,
  streamId: number,
  increment: number,
): H2LayerSpec {
  const payload = u32(increment & 0x7fffffff);
  const header = frameHeader(packetId, 'windowUpdate', 4, 8, 'WINDOW_UPDATE', 0, streamId);
  return {
    protocol: 'HTTP/2 WINDOW_UPDATE',
    bytes: [...header.bytes, ...payload],
    fields: [
      ...header.fields,
      field(
        `${packetId}.window.increment`,
        'field.http2.windowIncrement',
        'field.http2.windowIncrement.description',
        9 * 8,
        31,
        increment,
        `${increment}`,
        FRAME_SPEC,
        true,
      ),
    ],
  };
}

export function goawayFrame(
  packetId: string,
  lastStreamId: number,
  errorCode: number,
): H2LayerSpec {
  const payload = [...u32(lastStreamId & 0x7fffffff), ...u32(errorCode)];
  const header = frameHeader(packetId, 'goaway', 8, 7, 'GOAWAY', 0, 0);
  return {
    protocol: 'HTTP/2 GOAWAY',
    bytes: [...header.bytes, ...payload],
    fields: [
      ...header.fields,
      field(
        `${packetId}.goaway.lastStreamId`,
        'field.http2.lastStreamId',
        'field.http2.lastStreamId.description',
        9 * 8,
        31,
        lastStreamId,
        `${lastStreamId}`,
        FRAME_SPEC,
        true,
      ),
      field(
        `${packetId}.goaway.errorCode`,
        'field.http2.errorCode',
        'field.http2.errorCode.description',
        13 * 8,
        32,
        errorCode,
        `${errorCode} (NO_ERROR)`,
        FRAME_SPEC,
      ),
    ],
  };
}

export function buildH2Packet(input: H2PacketInput): Packet {
  const payload = input.segments.flatMap((segment) => segment.bytes);
  const packet = buildTcpPacket({
    ...input,
    payload,
    protocolLabel: 'HTTP/2',
  });
  const applicationLayer = packet.layers.at(-1);
  if (!applicationLayer) return packet;

  let offset = applicationLayer.startByte;
  const layers: Layer[] = input.segments.map((segment, index) => {
    const layer: Layer = {
      id: `${input.id}.h2.${index}`,
      protocol: segment.protocol,
      startByte: offset,
      endByte: offset + segment.bytes.length,
      fields: segment.fields,
      ...(segment.opaque ? { opaque: true } : {}),
    };
    offset += segment.bytes.length;
    return layer;
  });

  packet.layers = [...packet.layers.slice(0, -1), ...layers];
  return packet;
}
