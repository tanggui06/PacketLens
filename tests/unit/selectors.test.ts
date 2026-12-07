import { describe, expect, it } from 'vitest';
import { DNS_PROTOCOL } from '../../src/data/dns';
import {
  getCurrentPacket,
  getCurrentStep,
  getInFlightPackets,
  getNextPacketArrival,
  getPreviousPacketArrival,
  getRevealedPackets,
} from '../../src/engines/playback/selectors';

const timeline = DNS_PROTOCOL.timeline;

describe('playback selectors', () => {
  it('uses half-open step intervals and assigns duration to the last step', () => {
    expect(getCurrentStep(timeline, 0)?.id).toBe('dns-step-1');
    expect(getCurrentStep(timeline, 11.999)?.id).toBe('dns-step-1');
    expect(getCurrentStep(timeline, 12)?.id).toBe('dns-step-2');
    expect(getCurrentStep(timeline, 100)?.id).toBe('dns-step-5');
  });

  it('reveals packets by arrival time and picks the latest arrival', () => {
    expect(getRevealedPackets(timeline, 0)).toHaveLength(0);
    expect(getCurrentPacket(timeline, 0)).toBeNull();
    expect(getRevealedPackets(timeline, 12)).toHaveLength(1);
    expect(getRevealedPackets(timeline, 17)).toHaveLength(2);
    expect(getCurrentPacket(timeline, 17)?.id).toBe('dns-packet-2');
  });

  it('tracks in-flight packets and adjacent arrivals', () => {
    expect(getInFlightPackets(timeline, 0).map((packet) => packet.id)).toEqual(['dns-packet-1']);
    expect(getInFlightPackets(timeline, 12).map((packet) => packet.id)).toEqual(['dns-packet-2']);
    expect(getNextPacketArrival(timeline, 0)).toBe(12);
    expect(getPreviousPacketArrival(timeline, 12)).toBeNull();
    expect(getPreviousPacketArrival(timeline, 17)).toBe(12);
    expect(getNextPacketArrival(timeline, 100)).toBeNull();
  });
});
