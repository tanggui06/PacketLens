import type { Field, Layer, Packet } from '../../domain/types';
import { buildTcpPacket, type TcpPacketInput } from '../tcp/build';

const HTTP_SPEC = 'RFC 9112 §2–§6';
const HTTP_SEMANTICS = 'RFC 9110';

export interface HttpPacketInput extends Omit<TcpPacketInput, 'payload' | 'protocolLabel'> {
  payload: HttpPayload;
}

export interface HttpPayload {
  bytes: number[];
  fields: Field[];
  kind: 'request' | 'response';
}

export interface HttpRequest extends HttpPayload {
  method: string;
  target: string;
  host: string;
  version: string;
}

export interface HttpResponse extends HttpPayload {
  statusCode: number;
  reason: string;
  body: string;
  contentLength: number;
}

function ascii(value: string): number[] {
  return [...value].map((char) => char.charCodeAt(0));
}

function field(
  id: string,
  nameKey: string,
  descriptionKey: string,
  byteOffset: number,
  bytes: number[],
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
    bitLength: bytes.length * 8,
    raw,
    display,
    specRef,
    ...(example ? { example: true } : {}),
  };
}

function addLine(
  bytes: number[],
  fields: Field[],
  packetId: string,
  id: string,
  nameKey: string,
  descriptionKey: string,
  line: string,
  raw = line,
  example = false,
): void {
  const offset = bytes.length;
  const lineBytes = [...ascii(line), 0x0d, 0x0a];
  bytes.push(...lineBytes);
  fields.push(
    field(
      `${packetId}.http.${id}`,
      nameKey,
      descriptionKey,
      offset,
      lineBytes,
      raw,
      line,
      HTTP_SPEC,
      example,
    ),
  );
}

export function buildHttpRequest(packetId: string): HttpRequest {
  const bytes: number[] = [];
  const fields: Field[] = [];
  const method = 'GET';
  const target = '/';
  const version = 'HTTP/1.1';
  const host = 'www.example.com';

  addLine(
    bytes,
    fields,
    packetId,
    'requestLine',
    'field.http.requestLine',
    'field.http.requestLine.description',
    `${method} ${target} ${version}`,
    `${method} ${target} ${version}`,
    true,
  );
  addLine(
    bytes,
    fields,
    packetId,
    'host',
    'field.http.host',
    'field.http.host.description',
    `Host: ${host}`,
    host,
    true,
  );
  addLine(
    bytes,
    fields,
    packetId,
    'userAgent',
    'field.http.userAgent',
    'field.http.userAgent.description',
    'User-Agent: PacketLens/1.0',
    'PacketLens/1.0',
  );
  addLine(
    bytes,
    fields,
    packetId,
    'accept',
    'field.http.accept',
    'field.http.accept.description',
    'Accept: text/html',
    'text/html',
  );
  addLine(
    bytes,
    fields,
    packetId,
    'connection',
    'field.http.connection',
    'field.http.connection.description',
    'Connection: close',
    'close',
  );
  bytes.push(0x0d, 0x0a);

  return { bytes, fields, kind: 'request', method, target, host, version };
}

export function buildHttpResponse(packetId: string): HttpResponse {
  const bytes: number[] = [];
  const fields: Field[] = [];
  const version = 'HTTP/1.1';
  const statusCode = 200;
  const reason = 'OK';
  const body = '<html><body>Hello PacketLens</body></html>';
  const bodyBytes = ascii(body);

  addLine(
    bytes,
    fields,
    packetId,
    'statusLine',
    'field.http.statusLine',
    'field.http.statusLine.description',
    `${version} ${statusCode} ${reason}`,
    `${version} ${statusCode} ${reason}`,
    true,
  );
  addLine(
    bytes,
    fields,
    packetId,
    'date',
    'field.http.date',
    'field.http.date.description',
    'Date: Mon, 08 Dec 2026 00:00:00 GMT',
    'Mon, 08 Dec 2026 00:00:00 GMT',
  );
  addLine(
    bytes,
    fields,
    packetId,
    'contentType',
    'field.http.contentType',
    'field.http.contentType.description',
    'Content-Type: text/html; charset=utf-8',
    'text/html; charset=utf-8',
  );
  addLine(
    bytes,
    fields,
    packetId,
    'contentLength',
    'field.http.contentLength',
    'field.http.contentLength.description',
    `Content-Length: ${bodyBytes.length}`,
    `${bodyBytes.length}`,
    true,
  );
  addLine(
    bytes,
    fields,
    packetId,
    'connection',
    'field.http.connection',
    'field.http.connection.description',
    'Connection: close',
    'close',
  );
  bytes.push(0x0d, 0x0a);

  const bodyOffset = bytes.length;
  bytes.push(...bodyBytes);
  fields.push(
    field(
      `${packetId}.http.body`,
      'field.http.body',
      'field.http.body.description',
      bodyOffset,
      bodyBytes,
      body,
      body,
      HTTP_SEMANTICS,
      true,
    ),
  );

  return {
    bytes,
    fields,
    kind: 'response',
    statusCode,
    reason,
    body,
    contentLength: bodyBytes.length,
  };
}

export function buildHttpPacket(input: HttpPacketInput): Packet {
  const packet = buildTcpPacket({
    ...input,
    payload: input.payload.bytes,
    protocolLabel: 'HTTP/1.1',
  });
  const applicationLayer = packet.layers.at(-1);
  if (!applicationLayer) return packet;

  const httpLayer: Layer = {
    id: `${input.id}.http`,
    protocol: 'HTTP/1.1',
    startByte: applicationLayer.startByte,
    endByte: applicationLayer.endByte,
    fields: input.payload.fields,
  };

  packet.layers = [...packet.layers.slice(0, -1), httpLayer];
  return packet;
}
