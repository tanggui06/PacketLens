import { PROTOCOLS } from '../../src/data/registry';
import { TLS_PROTOCOL } from '../../src/data/tls';
import { TLS_GOLDEN_FIXTURES, validateTlsGolden } from '../../src/data/tls/golden';
import { validateProtocol } from '../../src/domain/validate';

describe('TLS data', () => {
  it('is registered and passes structural invariants', () => {
    expect(PROTOCOLS.map((protocol) => protocol.id)).toContain('tls');
    expect(validateProtocol(TLS_PROTOCOL)).toEqual([]);
  });

  it('passes the three golden fixtures', () => {
    expect(validateTlsGolden(TLS_PROTOCOL)).toEqual([]);
    expect(TLS_GOLDEN_FIXTURES).toHaveLength(3);
  });

  it('models ClientHello, ServerHello, encrypted handshake, and close', () => {
    expect(TLS_PROTOCOL.timeline.steps).toHaveLength(6);
    expect(TLS_PROTOCOL.timeline.packets).toHaveLength(6);
    expect(TLS_PROTOCOL.timeline.durationMs).toBe(6000);
    expect(TLS_PROTOCOL.scene.nodes.map((node) => node.deviceType)).toEqual([
      'client',
      'router',
      'cloud',
      'server',
    ]);
  });

  it('keeps encrypted records opaque and free of fabricated plaintext', () => {
    for (const packetId of ['tls-packet-3', 'tls-packet-4', 'tls-packet-5', 'tls-packet-6']) {
      const packet = TLS_PROTOCOL.timeline.packets.find((item) => item.id === packetId);
      const encrypted = packet?.layers.find((layer) => layer.opaque);
      expect(encrypted).toBeDefined();
      expect(encrypted?.fields).toEqual([]);
    }

    const fields = TLS_PROTOCOL.timeline.packets.flatMap((packet) =>
      packet.layers.flatMap((layer) => layer.fields),
    );
    expect(fields.some((field) => /certificate/i.test(field.id))).toBe(false);
  });
});
