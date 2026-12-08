import { HTTP2_PROTOCOL } from '../../src/data/http2';
import { HTTP2_GOLDEN_FIXTURES, validateHttp2Golden } from '../../src/data/http2/golden';
import { PROTOCOLS } from '../../src/data/registry';
import { validateProtocol } from '../../src/domain/validate';

describe('HTTP/2 data', () => {
  it('is registered and passes structural invariants', () => {
    expect(PROTOCOLS.map((protocol) => protocol.id)).toContain('http2');
    expect(validateProtocol(HTTP2_PROTOCOL)).toEqual([]);
  });

  it('passes the three golden fixtures', () => {
    expect(validateHttp2Golden(HTTP2_PROTOCOL)).toEqual([]);
    expect(HTTP2_GOLDEN_FIXTURES).toHaveLength(3);
  });

  it('models preface, SETTINGS, two streams, and GOAWAY', () => {
    expect(HTTP2_PROTOCOL.timeline.steps).toHaveLength(6);
    expect(HTTP2_PROTOCOL.timeline.packets).toHaveLength(7);
    expect(HTTP2_PROTOCOL.timeline.durationMs).toBe(6000);
    expect(HTTP2_PROTOCOL.scene.nodes.map((node) => node.deviceType)).toEqual([
      'client',
      'router',
      'cloud',
      'server',
    ]);
  });

  it('keeps HPACK opaque and models interleaved streams 1 and 3', () => {
    const request1 = HTTP2_PROTOCOL.timeline.packets.find(
      (packet) => packet.id === 'http2-packet-3',
    );
    const request3 = HTTP2_PROTOCOL.timeline.packets.find(
      (packet) => packet.id === 'http2-packet-4',
    );
    const response1 = HTTP2_PROTOCOL.timeline.packets.find(
      (packet) => packet.id === 'http2-packet-5',
    );

    for (const packet of [request1, request3, response1]) {
      const hpack = packet?.layers.find((layer) => layer.protocol === 'HPACK block');
      expect(hpack).toMatchObject({ opaque: true, fields: [] });
    }

    const headers = request1?.layers.find((layer) => layer.protocol === 'HTTP/2 HEADERS');
    expect(headers?.fields.find((field) => field.id.endsWith('.headers.streamId'))?.raw).toBe(1);
    expect(response1?.layers.at(-2)?.protocol).toBe('HTTP/2 DATA');
    expect(response1?.layers.at(-1)?.fields[0]?.raw).toBe('Hello stream 1');
  });
});
