import { HTTP3_PROTOCOL } from '../../src/data/http3';
import {
  HTTP3_GOLDEN_FIXTURES,
  HTTP3_TEACHING_FRAMES,
  validateHttp3Golden,
} from '../../src/data/http3/golden';
import { PROTOCOLS } from '../../src/data/registry';
import { validateProtocol } from '../../src/domain/validate';

describe('HTTP/3 data', () => {
  it('is registered and passes structural invariants', () => {
    expect(PROTOCOLS.map((protocol) => protocol.id)).toContain('http3');
    expect(validateProtocol(HTTP3_PROTOCOL)).toEqual([]);
  });

  it('passes the three golden fixtures', () => {
    expect(validateHttp3Golden(HTTP3_PROTOCOL)).toEqual([]);
    expect(HTTP3_GOLDEN_FIXTURES).toHaveLength(3);
  });

  it('models selection, Initial, Handshake, 1-RTT, response, and migration', () => {
    expect(HTTP3_PROTOCOL.timeline.steps).toHaveLength(6);
    expect(HTTP3_PROTOCOL.timeline.packets).toHaveLength(10);
    expect(HTTP3_PROTOCOL.timeline.durationMs).toBe(6000);
    expect(HTTP3_PROTOCOL.scene.nodes.map((node) => node.deviceType)).toEqual([
      'client',
      'router',
      'cloud',
      'server',
    ]);
  });

  it('keeps QUIC payloads opaque and exposes only header fields', () => {
    for (const packet of HTTP3_PROTOCOL.timeline.packets) {
      const encrypted = packet.layers.find((layer) => layer.opaque);
      expect(encrypted).toBeDefined();
      expect(encrypted?.fields).toEqual([]);
      expect(packet.layers.some((layer) => layer.protocol === 'QUIC Packet')).toBe(true);
    }

    expect(HTTP3_TEACHING_FRAMES).toHaveLength(2);
    expect(HTTP3_TEACHING_FRAMES[0]).toMatchObject({
      frame: 'HEADERS',
      qpackOpaque: true,
    });
  });
});
