import { DNS_PROTOCOL } from '../../src/data/dns';
import { HTTP1_PROTOCOL } from '../../src/data/http1';
import { TCP_PROTOCOL } from '../../src/data/tcp';
import { packetAccent } from '../../src/lib/packetAccent';

describe('packet accents', () => {
  it('colors DNS and TCP packets by protocol', () => {
    expect(packetAccent(DNS_PROTOCOL.timeline.packets[0]!, DNS_PROTOCOL)).toBe('dns');
    expect(packetAccent(TCP_PROTOCOL.timeline.packets[0]!, TCP_PROTOCOL)).toBe('tcp');
  });

  it('colors application packets by direction', () => {
    const request = HTTP1_PROTOCOL.timeline.packets.find(
      (packet) => packet.protocolLabel.startsWith('HTTP') && packet.srcNodeId === 'client',
    )!;
    const response = HTTP1_PROTOCOL.timeline.packets.find(
      (packet) => packet.protocolLabel.startsWith('HTTP') && packet.srcNodeId === 'server',
    )!;

    expect(packetAccent(request, HTTP1_PROTOCOL)).toBe('request');
    expect(packetAccent(response, HTTP1_PROTOCOL)).toBe('response');
  });
});
