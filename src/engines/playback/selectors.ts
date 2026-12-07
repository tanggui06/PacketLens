import type { Packet, Step, Timeline } from '../../domain/types';

export function getCurrentStep(timeline: Timeline, timeMs: number): Step | null {
  const { steps, durationMs } = timeline;
  if (steps.length === 0) return null;
  if (timeMs >= durationMs) return steps[steps.length - 1] ?? null;

  return (
    steps.find((step) => timeMs >= step.startMs && timeMs < step.endMs) ??
    steps[steps.length - 1] ??
    null
  );
}

export function getRevealedPackets(timeline: Timeline, timeMs: number): Packet[] {
  return timeline.packets
    .filter((packet) => packet.arriveMs <= timeMs)
    .sort((a, b) => a.arriveMs - b.arriveMs || a.id.localeCompare(b.id));
}

export function getCurrentPacket(timeline: Timeline, timeMs: number): Packet | null {
  const revealed = getRevealedPackets(timeline, timeMs);
  return revealed.at(-1) ?? null;
}

export function getInFlightPackets(timeline: Timeline, timeMs: number): Packet[] {
  return timeline.packets.filter((packet) => packet.sendMs <= timeMs && timeMs < packet.arriveMs);
}

export function getPacketTravelProgress(packet: Packet, timeMs: number): number {
  if (packet.arriveMs <= packet.sendMs) return 1;
  return Math.max(0, Math.min(1, (timeMs - packet.sendMs) / (packet.arriveMs - packet.sendMs)));
}

export function getNextPacketArrival(timeline: Timeline, timeMs: number): number | null {
  const next = timeline.packets
    .filter((packet) => packet.arriveMs > timeMs)
    .sort((a, b) => a.arriveMs - b.arriveMs || a.id.localeCompare(b.id))[0];
  return next?.arriveMs ?? null;
}

export function getPreviousPacketArrival(timeline: Timeline, timeMs: number): number | null {
  const previous = timeline.packets
    .filter((packet) => packet.arriveMs < timeMs)
    .sort((a, b) => b.arriveMs - a.arriveMs || b.id.localeCompare(a.id))[0];
  return previous?.arriveMs ?? null;
}

export function getStepByIndex(timeline: Timeline, index: number | undefined): Step | null {
  if (index === undefined) return null;
  return timeline.steps.find((step) => step.index === index) ?? null;
}
