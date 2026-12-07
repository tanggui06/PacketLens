import { describe, expect, it } from 'vitest';
import { DNS_PROTOCOL } from '../../src/data/dns';
import { DNS_GOLDEN_FIXTURES, validateDnsGolden } from '../../src/data/dns/golden';
import { validateProtocol } from '../../src/domain/validate';

describe('DNS data', () => {
  it('passes structural invariants', () => {
    expect(validateProtocol(DNS_PROTOCOL)).toEqual([]);
  });

  it('passes the three golden fixtures', () => {
    expect(validateDnsGolden(DNS_PROTOCOL)).toEqual([]);
    expect(DNS_GOLDEN_FIXTURES).toHaveLength(3);
  });

  it('keeps layer ranges contiguous and covering the packet', () => {
    for (const packet of DNS_PROTOCOL.timeline.packets) {
      expect(packet.layers[0]?.startByte).toBe(0);
      expect(packet.layers.at(-1)?.endByte).toBe(packet.bytes.length);
      for (let index = 1; index < packet.layers.length; index += 1) {
        expect(packet.layers[index - 1]?.endByte).toBe(packet.layers[index]?.startByte);
      }
    }
  });
});
