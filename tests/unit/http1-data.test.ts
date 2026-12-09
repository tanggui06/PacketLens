import { HTTP1_PROTOCOL } from '../../src/data/http1';
import { HTTP1_GOLDEN_FIXTURES, validateHttp1Golden } from '../../src/data/http1/golden';
import { PROTOCOLS } from '../../src/data/registry';
import { validateProtocol } from '../../src/domain/validate';

describe('HTTP/1.1 data', () => {
  it('is registered and passes structural invariants', () => {
    expect(PROTOCOLS.map((protocol) => protocol.id)).toContain('http1');
    expect(validateProtocol(HTTP1_PROTOCOL)).toEqual([]);
  });

  it('passes the three golden fixtures', () => {
    expect(validateHttp1Golden(HTTP1_PROTOCOL)).toEqual([]);
    expect(HTTP1_GOLDEN_FIXTURES).toHaveLength(3);
  });

  it('models DNS lookup, TCP setup, HTTP exchange, and page render', () => {
    expect(HTTP1_PROTOCOL.timeline.steps).toHaveLength(5);
    expect(HTTP1_PROTOCOL.timeline.packets).toHaveLength(7);
    expect(HTTP1_PROTOCOL.timeline.durationMs).toBe(5000);
    expect(HTTP1_PROTOCOL.scene.nodes.map((node) => node.deviceType)).toEqual([
      'client',
      'router',
      'cloud',
      'dns-server',
      'server',
    ]);
  });

  it('keeps an HTTP layer after TCP and matches Content-Length to the body', () => {
    const request = HTTP1_PROTOCOL.timeline.packets.find(
      (packet) => packet.id === 'http1-packet-6',
    );
    const response = HTTP1_PROTOCOL.timeline.packets.find(
      (packet) => packet.id === 'http1-packet-7',
    );

    expect(request?.layers.map((layer) => layer.protocol)).toEqual([
      'Ethernet II',
      'IPv4',
      'TCP',
      'HTTP/1.1',
    ]);
    expect(response?.layers.at(-1)?.protocol).toBe('HTTP/1.1');

    const contentLength = response?.layers
      .flatMap((layer) => layer.fields)
      .find((field) => field.id.endsWith('.http.contentLength'));
    const body = response?.layers
      .flatMap((layer) => layer.fields)
      .find((field) => field.id.endsWith('.http.body'));
    expect(contentLength?.raw).toBe('42');
    expect(String(body?.raw)).toHaveLength(42);
  });
});
