import { DNS_PROTOCOL } from '../../src/data/dns';
import { TCP_PROTOCOL } from '../../src/data/tcp';
import {
  getArrivalBounce,
  getLinkGeometry,
  getTransferFrame,
  packetEdges,
  pointOnEdges,
} from '../../src/engines/topology/edges';

const nodes = new Map(DNS_PROTOCOL.scene.nodes.map((node) => [node.id, node]));

function distanceToSegment(
  point: { x: number; y: number },
  start: { x: number; y: number },
  end: { x: number; y: number },
) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return Math.hypot(point.x - start.x, point.y - start.y);
  const t = Math.max(
    0,
    Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared),
  );
  return Math.hypot(point.x - (start.x + dx * t), point.y - (start.y + dy * t));
}

describe('directional topology edges', () => {
  it('renders two distinct offset lines for the same link', () => {
    const client = nodes.get('client')!;
    const router = nodes.get('router')!;
    const geometry = getLinkGeometry(client, router)!;

    expect(geometry.forward.start).not.toEqual(geometry.backward.start);
    expect(geometry.forward.end).not.toEqual(geometry.backward.end);
    expect(geometry.forward.start.x).not.toBeCloseTo(geometry.backward.start.x);
    expect(geometry.forward.start.y).not.toBeCloseTo(geometry.backward.start.y);
  });

  it('maps packet direction to the forward and backward edge ids', () => {
    const forwardEdges = packetEdges(DNS_PROTOCOL.timeline.packets[0]!, DNS_PROTOCOL.scene, nodes);
    expect(forwardEdges[0]?.edgeId).toBe('link-client-router:forward');

    const reversePacket = DNS_PROTOCOL.timeline.packets.at(-1)!;
    const reverseEdges = packetEdges(reversePacket, DNS_PROTOCOL.scene, nodes);
    const lastEdge = reverseEdges.at(-1)!;
    expect(lastEdge.edgeId).toBe('link-client-router:backward');
    expect(lastEdge.toNodeId).toBe('client');
  });

  it('moves the transfer point along the rendered directional line', () => {
    const packet = DNS_PROTOCOL.timeline.packets[0]!;
    const edges = packetEdges(packet, DNS_PROTOCOL.scene, nodes);
    const middle = pointOnEdges(edges, 0.1)!;
    const firstEdge = edges[0]!;

    expect(distanceToSegment(middle.position, firstEdge.start, firstEdge.end)).toBeLessThan(0.001);

    const client = nodes.get('client')!;
    const router = nodes.get('router')!;
    const centerMidpoint = {
      x: (client.position.x + router.position.x) / 2,
      y: (client.position.y + router.position.y) / 2,
    };
    expect(
      Math.hypot(middle.position.x - centerMidpoint.x, middle.position.y - centerMidpoint.y),
    ).toBeGreaterThan(4);
  });

  it('returns the actual edge and exact line position from the transfer frame', () => {
    const packet = DNS_PROTOCOL.timeline.packets[0]!;
    const frame = getTransferFrame(
      DNS_PROTOCOL.timeline,
      packet.sendMs + (packet.arriveMs - packet.sendMs) * 0.1,
      DNS_PROTOCOL,
      nodes,
    )!;

    expect(frame.phase).toBe('travel');
    expect(frame.progress).toBeCloseTo(0.1);
    expect(frame.edge.edgeId).toBe('link-client-router:forward');
    expect(distanceToSegment(frame.position, frame.edge.start, frame.edge.end)).toBeLessThan(0.001);
  });

  it('uses the backward line for a response packet', () => {
    const packet = DNS_PROTOCOL.timeline.packets[6]!;
    const frame = getTransferFrame(
      DNS_PROTOCOL.timeline,
      packet.sendMs + (packet.arriveMs - packet.sendMs) / 2,
      DNS_PROTOCOL,
      nodes,
    )!;

    expect(frame.edge.edgeId).toBe('link-internet-authoritative:backward');
    expect(distanceToSegment(frame.position, frame.edge.start, frame.edge.end)).toBeLessThan(0.001);
  });
});

describe('lost packet transfer', () => {
  const tcpNodes = new Map(TCP_PROTOCOL.scene.nodes.map((node) => [node.id, node]));

  it('stops the ball partway and never triggers arrival', () => {
    const frame = getTransferFrame(TCP_PROTOCOL.timeline, 3700, TCP_PROTOCOL, tcpNodes)!;
    expect(frame.packet.id).toBe('tcp-packet-6');
    expect(frame.phase).toBe('travel');
    expect(frame.progress).toBeLessThan(1);

    const afterLoss = getTransferFrame(TCP_PROTOCOL.timeline, 3900, TCP_PROTOCOL, tcpNodes);
    expect(afterLoss?.packet.id).not.toBe('tcp-packet-6');
    expect(getArrivalBounce(TCP_PROTOCOL.timeline, 3900)).toBeNull();
  });

  it('lets the retransmission use the normal travel path', () => {
    const frame = getTransferFrame(TCP_PROTOCOL.timeline, 6300, TCP_PROTOCOL, tcpNodes)!;
    expect(frame.packet.id).toBe('tcp-packet-9');
    expect(frame.packet.retransmissionOf).toBe('tcp-packet-6');
    expect(frame.phase).toBe('travel');
  });
});
