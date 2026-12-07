import type { Field, Layer } from '../domain/types';

export interface HexRow {
  offset: string;
  bytes: string[];
  ascii: string;
}

export function bytesToHexRows(bytes: number[], bytesPerRow = 16): HexRow[] {
  const rows: HexRow[] = [];

  for (let start = 0; start < bytes.length; start += bytesPerRow) {
    const slice = bytes.slice(start, start + bytesPerRow);
    rows.push({
      offset: start.toString(16).padStart(4, '0'),
      bytes: slice.map((byte) => byte.toString(16).padStart(2, '0')),
      ascii: slice
        .map((byte) => (byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : '.'))
        .join(''),
    });
  }

  return rows;
}

export function fieldByteRange(layer: Layer, field: Field): { start: number; end: number } {
  const layerStart = layer.startByte * 8;
  const start = layerStart + field.bitOffset;
  const end = start + field.bitLength;
  return {
    start: Math.max(layer.startByte, Math.floor(start / 8)),
    end: Math.min(layer.endByte, Math.ceil(end / 8)),
  };
}

export function isByteHighlighted(
  byteOffset: number,
  range: { start: number; end: number } | null,
): boolean {
  return range !== null && byteOffset >= range.start && byteOffset < range.end;
}
