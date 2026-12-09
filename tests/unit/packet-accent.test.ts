import { DNS_PROTOCOL } from '../../src/data/dns';
import { HTTP1_PROTOCOL } from '../../src/data/http1';
import { HTTP2_PROTOCOL } from '../../src/data/http2';
import { HTTP3_PROTOCOL } from '../../src/data/http3';
import { TCP_PROTOCOL } from '../../src/data/tcp';
import { TLS_PROTOCOL } from '../../src/data/tls';
import { packetAccent } from '../../src/lib/packetAccent';

const PROTOCOLS = [
  DNS_PROTOCOL,
  TCP_PROTOCOL,
  TLS_PROTOCOL,
  HTTP1_PROTOCOL,
  HTTP2_PROTOCOL,
  HTTP3_PROTOCOL,
];

describe('packet accents', () => {
  it('assigns an explicit semantic role to every packet', () => {
    for (const protocol of PROTOCOLS) {
      for (const packet of protocol.timeline.packets) {
        expect(packet.role).toBeDefined();
      }
    }
  });

  it('colors DNS queries and responses by their role, not by protocol', () => {
    expect(packetAccent(DNS_PROTOCOL.timeline.packets[0]!, DNS_PROTOCOL)).toBe('request');
    expect(packetAccent(DNS_PROTOCOL.timeline.packets[2]!, DNS_PROTOCOL)).toBe('response');
  });

  it('separates TCP control packets from data direction', () => {
    expect(packetAccent(TCP_PROTOCOL.timeline.packets[0]!, TCP_PROTOCOL)).toBe('control');
    expect(packetAccent(TCP_PROTOCOL.timeline.packets[3]!, TCP_PROTOCOL)).toBe('request');
    expect(packetAccent(TCP_PROTOCOL.timeline.packets[5]!, TCP_PROTOCOL)).toBe('response');
  });

  it('colors application packets by direction', () => {
    const request = HTTP1_PROTOCOL.timeline.packets.find(
      (packet) => packet.id === 'http1-packet-6',
    )!;
    const response = HTTP1_PROTOCOL.timeline.packets.find(
      (packet) => packet.id === 'http1-packet-7',
    )!;

    expect(packetAccent(request, HTTP1_PROTOCOL)).toBe('request');
    expect(packetAccent(response, HTTP1_PROTOCOL)).toBe('response');
  });
});
