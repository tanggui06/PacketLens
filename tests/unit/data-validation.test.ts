import { DNS_PROTOCOL } from '../../src/data/dns';
import { DNS_GOLDEN_FIXTURES, validateDnsGolden } from '../../src/data/dns/golden';
import { SceneNodeSchema } from '../../src/domain/schemas/protocol';
import { validateProtocol } from '../../src/domain/validate';

describe('DNS data', () => {
  it('passes structural invariants', () => {
    expect(validateProtocol(DNS_PROTOCOL)).toEqual([]);
  });

  it('passes the three golden fixtures', () => {
    expect(validateDnsGolden(DNS_PROTOCOL)).toEqual([]);
    expect(DNS_GOLDEN_FIXTURES).toHaveLength(3);
  });

  it('assigns the approved device types to DNS nodes', () => {
    expect(
      Object.fromEntries(DNS_PROTOCOL.scene.nodes.map((node) => [node.id, node.deviceType])),
    ).toEqual({
      client: 'client',
      router: 'router',
      internet: 'cloud',
      resolver: 'dns-server',
      root: 'dns-server',
      tld: 'dns-server',
      authoritative: 'dns-server',
    });
  });

  it('accepts an absent device type and rejects an unknown one', () => {
    const base = { id: 'n', labelKey: 'n', position: { x: 0, y: 0 } };
    expect(SceneNodeSchema.safeParse(base).success).toBe(true);
    expect(SceneNodeSchema.safeParse({ ...base, deviceType: 'server' }).success).toBe(true);
    expect(SceneNodeSchema.safeParse({ ...base, deviceType: 'toaster' }).success).toBe(false);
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
