import type { Field, Layer } from '../../src/domain/types';
import { bytesToHexRows, fieldByteRange, isByteHighlighted } from '../../src/lib/hex';

const layer: Layer = {
  id: 'test-layer',
  protocol: 'Test',
  startByte: 4,
  endByte: 12,
  fields: [],
};

function field(bitOffset: number, bitLength: number): Field {
  return {
    id: `test.${bitOffset}.${bitLength}`,
    nameKey: 'field.test.name',
    descriptionKey: 'field.test.description',
    bitOffset,
    bitLength,
    raw: 0,
    display: '0',
    specRef: 'test',
  };
}

describe('hex helpers', () => {
  it('builds offsets, byte columns, and ascii', () => {
    const rows = bytesToHexRows([0x00, 0x41, 0x7e, 0x7f], 2);

    expect(rows).toEqual([
      { offset: '0000', bytes: ['00', '41'], ascii: '.A' },
      { offset: '0002', bytes: ['7e', '7f'], ascii: '~.' },
    ]);
  });

  it('maps field bit ranges to layer byte ranges', () => {
    expect(fieldByteRange(layer, field(0, 8))).toEqual({ start: 4, end: 5 });
    expect(fieldByteRange(layer, field(4, 8))).toEqual({ start: 4, end: 6 });
    expect(fieldByteRange(layer, field(60, 16))).toEqual({ start: 11, end: 12 });
  });

  it('checks whether a byte is inside the highlight range', () => {
    expect(isByteHighlighted(4, { start: 4, end: 6 })).toBe(true);
    expect(isByteHighlighted(5, { start: 4, end: 6 })).toBe(true);
    expect(isByteHighlighted(6, { start: 4, end: 6 })).toBe(false);
    expect(isByteHighlighted(4, null)).toBe(false);
  });
});
