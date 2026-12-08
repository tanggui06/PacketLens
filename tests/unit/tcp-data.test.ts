import { PROTOCOLS } from '../../src/data/registry';
import { TCP_PROTOCOL } from '../../src/data/tcp';
import { TCP_GOLDEN_FIXTURES, validateTcpGolden } from '../../src/data/tcp/golden';
import { validateProtocol } from '../../src/domain/validate';

describe('TCP data', () => {
  it('is registered and passes structural invariants', () => {
    expect(PROTOCOLS.map((protocol) => protocol.id)).toEqual(
      expect.arrayContaining(['dns', 'tcp']),
    );
    expect(validateProtocol(TCP_PROTOCOL)).toEqual([]);
  });

  it('passes the three golden fixtures', () => {
    expect(validateTcpGolden(TCP_PROTOCOL)).toEqual([]);
    expect(TCP_GOLDEN_FIXTURES).toHaveLength(3);
  });

  it('models the three-way handshake, data transfer, and four-way close', () => {
    expect(TCP_PROTOCOL.timeline.steps).toHaveLength(9);
    expect(TCP_PROTOCOL.timeline.packets).toHaveLength(9);
    expect(TCP_PROTOCOL.timeline.durationMs).toBe(9000);
    expect(TCP_PROTOCOL.scene.nodes.map((node) => node.deviceType)).toEqual([
      'client',
      'router',
      'cloud',
      'server',
    ]);
  });

  it('keeps layer ranges contiguous and the payload opaque', () => {
    for (const packet of TCP_PROTOCOL.timeline.packets) {
      expect(packet.layers[0]?.startByte).toBe(0);
      expect(packet.layers.at(-1)?.endByte).toBe(packet.bytes.length);
      for (let index = 1; index < packet.layers.length; index += 1) {
        expect(packet.layers[index - 1]?.endByte).toBe(packet.layers[index]?.startByte);
      }
    }

    const data = TCP_PROTOCOL.timeline.packets.find((packet) => packet.id === 'tcp-packet-4');
    const application = data?.layers.find((layer) => layer.protocol === 'Application data');
    expect(application).toMatchObject({ opaque: true, fields: [] });
    expect((application?.endByte ?? 0) - (application?.startByte ?? 0)).toBe(12);
  });
});
