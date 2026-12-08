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
    expect(getCurrentStep(timeline, 599.999)?.id).toBe('dns-step-1');
    expect(getCurrentStep(timeline, 600)?.id).toBe('dns-step-2');
    expect(getCurrentStep(timeline, 5000)?.id).toBe('dns-step-5');
  });

  it('reveals packets by arrival time and picks the latest arrival', () => {
    expect(getRevealedPackets(timeline, 0)).toHaveLength(0);
    expect(getCurrentPacket(timeline, 0)).toBeNull();
    expect(getRevealedPackets(timeline, 600)).toHaveLength(1);
    expect(getRevealedPackets(timeline, 850)).toHaveLength(2);
    expect(getCurrentPacket(timeline, 850)?.id).toBe('dns-packet-2');
  });

  it('tracks in-flight packets and adjacent arrivals', () => {
    expect(getInFlightPackets(timeline, 0).map((packet) => packet.id)).toEqual(['dns-packet-1']);
    expect(getInFlightPackets(timeline, 600).map((packet) => packet.id)).toEqual(['dns-packet-2']);
    expect(getNextPacketArrival(timeline, 0)).toBe(600);
    expect(getPreviousPacketArrival(timeline, 600)).toBeNull();
    expect(getPreviousPacketArrival(timeline, 850)).toBe(600);
    expect(getNextPacketArrival(timeline, 5000)).toBeNull();
  });
});
