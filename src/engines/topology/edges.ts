import type {
  Packet,
  ProtocolDefinition,
  Scene,
  SceneLink,
  SceneNode,
  Timeline,
} from '../../domain/types';
import { packetAccent, type PacketAccent } from '../../lib/packetAccent';

export interface Point {
  x: number;
  y: number;
}

export type EdgeDirection = 'forward' | 'backward';

export interface EdgeSegment {
  start: Point;
  end: Point;
  lineEnd: Point;
}

export interface LinkGeometry {
  ux: number;
  uy: number;
  length: number;
  forward: EdgeSegment;
  backward: EdgeSegment;
}

export interface DirectionalEdge {
  edgeId: string;
  linkId: string;
  direction: EdgeDirection;
  fromNodeId: string;
  toNodeId: string;
  kind: SceneLink['kind'];
  start: Point;
  end: Point;
}

export interface EdgePoint {
  position: Point;
  edge: DirectionalEdge;
  index: number;
  localProgress: number;
}

export interface TransferFrame {
  packet: Packet;
  accent: PacketAccent;
  progress: number;
  position: Point;
  edge: DirectionalEdge;
  edges: DirectionalEdge[];
  phase: 'travel' | 'arrived';
  bounceProgress: number;
  arrivalNodeId: string;
}

export const BOUNCE_MS = 480;
const LOST_PROGRESS = 0.55;

function travelEndMs(packet: Packet): number {
  return packet.delivery === 'lost'
    ? packet.sendMs + (packet.arriveMs - packet.sendMs) * LOST_PROGRESS
    : packet.arriveMs;
}

export function nodeBounds(node: SceneNode) {
  if (node.deviceType === 'client') {
    return { left: -40, right: 40, top: -64, bottom: 16 };
  }
  return { left: -36, right: 36, top: -66, bottom: 6 };
}

export function exitDistance(node: SceneNode, ux: number, uy: number): number {
  const bounds = nodeBounds(node);
  const horizontal = ux === 0 ? Infinity : (ux > 0 ? bounds.right : -bounds.left) / Math.abs(ux);
  const vertical = uy === 0 ? Infinity : (uy > 0 ? bounds.bottom : -bounds.top) / Math.abs(uy);
  return Math.min(horizontal, vertical);
}

export function arrowPoints(x: number, y: number, ux: number, uy: number) {
  const size = 5;
  const px = -uy * size * 0.65;
  const py = ux * size * 0.65;
  return `${x},${y} ${x - ux * size + px},${y - uy * size + py} ${x - ux * size - px},${y - uy * size - py}`;
}

/** The exact geometry used by the two rendered directional arrows for a link. */
export function getLinkGeometry(from: SceneNode, to: SceneNode): LinkGeometry | null {
  const dx = to.position.x - from.position.x;
  const dy = to.position.y - from.position.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return null;

  const ux = dx / length;
  const uy = dy / length;
  const offsetX = -uy * 7;
  const offsetY = ux * 7;
  const trim = 5;
  const startGap = exitDistance(from, ux, uy) + 4;
  const endGap = exitDistance(to, -ux, -uy) + 4;

  const forwardStart = {
    x: from.position.x + ux * startGap + offsetX,
    y: from.position.y + uy * startGap + offsetY,
  };
  const forwardEnd = {
    x: to.position.x - ux * endGap + offsetX,
    y: to.position.y - uy * endGap + offsetY,
  };
  const backwardStart = {
    x: to.position.x - ux * endGap - offsetX,
    y: to.position.y - uy * endGap - offsetY,
  };
  const backwardEnd = {
    x: from.position.x + ux * startGap - offsetX,
    y: from.position.y + uy * startGap - offsetY,
  };

  return {
    ux,
    uy,
    length,
    forward: {
      start: forwardStart,
      end: forwardEnd,
      lineEnd: { x: forwardEnd.x - ux * trim, y: forwardEnd.y - uy * trim },
    },
    backward: {
      start: backwardStart,
      end: backwardEnd,
      lineEnd: { x: backwardEnd.x + ux * trim, y: backwardEnd.y + uy * trim },
    },
  };
}

function findLink(scene: Scene, fromNodeId: string, toNodeId: string): SceneLink | null {
  return (
    scene.links.find(
      (link) =>
        (link.fromNodeId === fromNodeId && link.toNodeId === toNodeId) ||
        (link.fromNodeId === toNodeId && link.toNodeId === fromNodeId),
    ) ?? null
  );
}

export function packetEdges(
  packet: Packet,
  scene: Scene,
  nodes: Map<string, SceneNode>,
): DirectionalEdge[] {
  const route = packet.routeNodeIds ?? [packet.srcNodeId, packet.dstNodeId];
  const edges: DirectionalEdge[] = [];

  for (let index = 0; index < route.length - 1; index += 1) {
    const fromNodeId = route[index]!;
    const toNodeId = route[index + 1]!;
    const link = findLink(scene, fromNodeId, toNodeId);
    if (!link) continue;

    const from = nodes.get(link.fromNodeId);
    const to = nodes.get(link.toNodeId);
    if (!from || !to) continue;

    const geometry = getLinkGeometry(from, to);
    if (!geometry) continue;

    const direction: EdgeDirection =
      link.fromNodeId === fromNodeId && link.toNodeId === toNodeId ? 'forward' : 'backward';
    const segment = geometry[direction];

    edges.push({
      edgeId: `${link.id}:${direction}`,
      linkId: link.id,
      direction,
      fromNodeId,
      toNodeId,
      kind: link.kind,
      start: segment.start,
      end: segment.end,
    });
  }

  return edges;
}

function edgeLength(edge: DirectionalEdge): number {
  return Math.hypot(edge.end.x - edge.start.x, edge.end.y - edge.start.y);
}

export function pointOnEdges(edges: DirectionalEdge[], progress: number): EdgePoint | null {
  if (edges.length === 0) return null;
  const lengths = edges.map(edgeLength);
  const total = lengths.reduce((sum, length) => sum + length, 0);
  if (total === 0) {
    const edge = edges[0]!;
    return { position: edge.start, edge, index: 0, localProgress: 0 };
  }

  let target = Math.max(0, Math.min(1, progress)) * total;
  for (let index = 0; index < edges.length; index += 1) {
    const edge = edges[index]!;
    const length = lengths[index]!;
    if (target <= length || index === edges.length - 1) {
      const localProgress = length === 0 ? 0 : Math.min(1, target / length);
      return {
        position: {
          x: edge.start.x + (edge.end.x - edge.start.x) * localProgress,
          y: edge.start.y + (edge.end.y - edge.start.y) * localProgress,
        },
        edge,
        index,
        localProgress,
      };
    }
    target -= length;
  }

  return null;
}

export interface ArrivalBounce {
  arrivalNodeId: string;
  progress: number;
}

export function getArrivalBounce(
  timeline: Timeline,
  timeMs: number,
  settleProgress?: number | null,
): ArrivalBounce | null {
  const candidate = timeline.packets
    .filter((packet) => packet.delivery !== 'lost' && packet.arriveMs <= timeMs)
    .sort((a, b) => b.arriveMs - a.arriveMs || a.id.localeCompare(b.id))[0];
  if (!candidate) return null;

  const hasSettle = settleProgress !== null && settleProgress !== undefined;
  const progress = hasSettle
    ? Math.max(0, Math.min(1, settleProgress))
    : Math.max(0, Math.min(1, (timeMs - candidate.arriveMs) / BOUNCE_MS));
  if (!hasSettle && timeMs - candidate.arriveMs >= BOUNCE_MS) return null;

  return { arrivalNodeId: candidate.dstNodeId, progress };
}

export function getTransferFrame(
  timeline: Timeline,
  timeMs: number,
  protocol: ProtocolDefinition,
  nodes: Map<string, SceneNode>,
  settleProgress?: number | null,
): TransferFrame | null {
  const moving = timeline.packets
    .filter((packet) => packet.sendMs < timeMs && timeMs < travelEndMs(packet))
    .sort((a, b) => b.sendMs - a.sendMs || a.id.localeCompare(b.id));

  let packet = moving[0];
  let phase: 'travel' | 'arrived' = 'travel';
  let progress = packet
    ? Math.max(0, Math.min(1, (timeMs - packet.sendMs) / (travelEndMs(packet) - packet.sendMs)))
    : 0;
  let bounceProgress = 0;

  if (!packet) {
    const arrived = timeline.packets
      .filter((candidate) => candidate.delivery !== 'lost' && candidate.arriveMs <= timeMs)
      .sort((a, b) => b.arriveMs - a.arriveMs || a.id.localeCompare(b.id));
    const candidate = arrived[0];
    if (!candidate) return null;

    const hasSettle = settleProgress !== null && settleProgress !== undefined;
    const inWindow = hasSettle
      ? settleProgress >= 0 && (settleProgress > 0 || candidate.arriveMs === timeMs)
      : timeMs - candidate.arriveMs < BOUNCE_MS;
    if (!inWindow) return null;

    packet = candidate;
    phase = 'arrived';
    progress = 1;
    bounceProgress = hasSettle
      ? Math.max(0, Math.min(1, settleProgress))
      : Math.max(0, Math.min(1, (timeMs - candidate.arriveMs) / BOUNCE_MS));
  }

  const edges = packetEdges(packet, protocol.scene, nodes);
  const point = pointOnEdges(edges, progress);
  if (!point) return null;

  return {
    packet,
    accent: packetAccent(packet, protocol),
    progress,
    position: point.position,
    edge: point.edge,
    edges,
    phase,
    bounceProgress,
    arrivalNodeId: packet.dstNodeId,
  };
}
