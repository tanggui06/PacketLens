import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { DeviceType, Packet, ProtocolDefinition, SceneNode } from '../../domain/types';
import { deviceAssetSrc } from '../../lib/deviceAssets';
import styles from './TopologyView.module.css';

interface InFlightPacket {
  packet: Packet;
  progress: number;
}

interface TopologyViewProps {
  protocol: ProtocolDefinition;
  inFlight: InFlightPacket[];
  currentPacket: Packet | null;
  timeMs: number;
}

interface LinkArrowsProps {
  from: SceneNode;
  to: SceneNode;
  kind: 'wired' | 'wireless' | 'logical';
  active: boolean;
}

function arrowPoints(x: number, y: number, ux: number, uy: number) {
  const size = 5;
  const px = -uy * size * 0.65;
  const py = ux * size * 0.65;
  return `${x},${y} ${x - ux * size + px},${y - uy * size + py} ${x - ux * size - px},${y - uy * size - py}`;
}

function LinkArrows({ from, to, kind, active }: LinkArrowsProps) {
  const dx = to.position.x - from.position.x;
  const dy = to.position.y - from.position.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return null;

  const ux = dx / length;
  const uy = dy / length;
  const offsetX = -uy * 7;
  const offsetY = ux * 7;
  const trim = 5;
  const nodeGap = 34;

  const forwardStart = {
    x: from.position.x + ux * nodeGap + offsetX,
    y: from.position.y + uy * nodeGap + offsetY,
  };
  const forwardEnd = {
    x: to.position.x - ux * nodeGap + offsetX,
    y: to.position.y - uy * nodeGap + offsetY,
  };
  const backwardStart = {
    x: to.position.x - ux * nodeGap - offsetX,
    y: to.position.y - uy * nodeGap - offsetY,
  };
  const backwardEnd = {
    x: from.position.x + ux * nodeGap - offsetX,
    y: from.position.y + uy * nodeGap - offsetY,
  };

  const lineClass = active
    ? styles.activeLink
    : kind === 'wired'
      ? styles.wiredLink
      : kind === 'wireless'
        ? styles.wirelessLink
        : styles.logicalLink;
  const arrowClass = active ? styles.activeArrow : styles[`${kind}Arrow`];

  return (
    <>
      <line
        x1={forwardStart.x}
        y1={forwardStart.y}
        x2={forwardEnd.x - ux * trim}
        y2={forwardEnd.y - uy * trim}
        className={lineClass}
      />
      <polygon points={arrowPoints(forwardEnd.x, forwardEnd.y, ux, uy)} className={arrowClass} />
      <line
        x1={backwardStart.x}
        y1={backwardStart.y}
        x2={backwardEnd.x + ux * trim}
        y2={backwardEnd.y + uy * trim}
        className={lineClass}
      />
      <polygon
        points={arrowPoints(backwardEnd.x, backwardEnd.y, -ux, -uy)}
        className={arrowClass}
      />
    </>
  );
}

function DeviceImage({ type }: { type?: DeviceType }) {
  if (type === 'client') {
    return (
      <svg x="-40" y="-64" width="80" height="80" viewBox="120 150 760 650">
        <image href="/devices/client.svg" width="1024" height="1024" />
      </svg>
    );
  }

  return (
    <image
      href={deviceAssetSrc(type)}
      x="-36"
      y="-66"
      width="72"
      height="72"
      preserveAspectRatio="xMidYMax meet"
    />
  );
}

function routePoints(packet: Packet, nodes: Map<string, SceneNode>) {
  const ids = packet.routeNodeIds ?? [packet.srcNodeId, packet.dstNodeId];
  return ids
    .map((id) => nodes.get(id))
    .filter((node): node is SceneNode => node !== undefined)
    .map((node) => node.position);
}

function pointOnRoute(points: { x: number; y: number }[], progress: number) {
  if (points.length === 0) return null;
  if (points.length === 1) return points[0]!;

  const segments = points.slice(1).map((point, index) => {
    const start = points[index]!;
    return {
      start,
      end: point,
      length: Math.hypot(point.x - start.x, point.y - start.y),
    };
  });
  const total = segments.reduce((sum, segment) => sum + segment.length, 0);
  let target = Math.max(0, Math.min(1, progress)) * total;

  for (const segment of segments) {
    if (target <= segment.length) {
      const ratio = segment.length === 0 ? 0 : target / segment.length;
      return {
        x: segment.start.x + (segment.end.x - segment.start.x) * ratio,
        y: segment.start.y + (segment.end.y - segment.start.y) * ratio,
      };
    }
    target -= segment.length;
  }

  return points.at(-1)!;
}

export function TopologyView({ protocol, inFlight, currentPacket, timeMs }: TopologyViewProps) {
  const { t } = useTranslation();
  const nodes = new Map(protocol.scene.nodes.map((node) => [node.id, node]));
  const rawId = useId();
  const id = rawId.replace(/:/g, '');
  const gridId = `grid-${id}`;
  const fadeId = `fade-${id}`;
  const [bounceNodeId, setBounceNodeId] = useState<string | null>(null);
  const previousTimeRef = useRef(timeMs);
  const bounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const previous = previousTimeRef.current;
    previousTimeRef.current = timeMs;
    if (timeMs <= previous || timeMs - previous > 120) return;

    const arrived = protocol.timeline.packets.filter(
      (packet) => previous < packet.arriveMs && timeMs >= packet.arriveMs,
    );
    if (arrived.length === 0) return;

    setBounceNodeId(arrived.at(-1)!.dstNodeId);
    if (bounceTimerRef.current !== null) window.clearTimeout(bounceTimerRef.current);
    bounceTimerRef.current = window.setTimeout(() => {
      setBounceNodeId(null);
      bounceTimerRef.current = null;
    }, 500);
  }, [timeMs, protocol.timeline.packets]);

  useEffect(
    () => () => {
      if (bounceTimerRef.current !== null) window.clearTimeout(bounceTimerRef.current);
    },
    [],
  );

  const routeIdSet = new Set(
    currentPacket?.routeNodeIds ??
      (currentPacket ? [currentPacket.srcNodeId, currentPacket.dstNodeId] : []),
  );
  const activePairs = new Set<string>();
  const route = currentPacket?.routeNodeIds ?? [];
  for (let index = 0; index < route.length - 1; index += 1) {
    activePairs.add([route[index], route[index + 1]].sort().join('|'));
  }
  if (currentPacket && route.length === 0) {
    activePairs.add([currentPacket.srcNodeId, currentPacket.dstNodeId].sort().join('|'));
  }

  return (
    <section className={styles.section} aria-labelledby="topology-title">
      <h2 id="topology-title" className={styles.title}>
        {t('topology.title')}
      </h2>
      <svg
        className={styles.canvas}
        viewBox="0 0 660 400"
        role="img"
        aria-label={t('topology.title')}
      >
        <defs>
          <pattern id={gridId} width="62" height="36" patternUnits="userSpaceOnUse">
            <path
              d="M0 18 L31 0 L62 18 L31 36 Z"
              fill="none"
              stroke="var(--grid-line)"
              strokeWidth="1"
            />
          </pattern>
          <radialGradient id={fadeId} cx="50%" cy="45%" r="62%">
            <stop offset="0%" stopColor="var(--surface)" stopOpacity="0" />
            <stop offset="100%" stopColor="var(--surface)" stopOpacity="0.92" />
          </radialGradient>
        </defs>

        <rect width="660" height="400" fill={`url(#${gridId})`} />
        <rect width="660" height="400" fill={`url(#${fadeId})`} pointerEvents="none" />

        {protocol.scene.links.map((link) => {
          const from = nodes.get(link.fromNodeId);
          const to = nodes.get(link.toNodeId);
          if (!from || !to) return null;
          const active = activePairs.has([link.fromNodeId, link.toNodeId].sort().join('|'));

          return (
            <g
              key={link.id}
              data-testid="topology-link"
              data-link-id={link.id}
              data-active={active || undefined}
            >
              <LinkArrows from={from} to={to} kind={link.kind} active={active} />
            </g>
          );
        })}

        {protocol.scene.nodes.map((node) => {
          const current =
            currentPacket?.srcNodeId === node.id || currentPacket?.dstNodeId === node.id;
          const inRoute = routeIdSet.has(node.id);
          const labelRight = node.labelPosition === 'right';
          const labelAbove = node.labelPosition === 'above';
          const nameClass = current
            ? labelRight
              ? styles.currentNameRight
              : styles.currentName
            : labelRight
              ? styles.nodeLabelRight
              : styles.nodeLabel;
          const addressClass = current
            ? labelRight
              ? styles.currentAddressRight
              : styles.currentAddress
            : labelRight
              ? styles.nodeAddressRight
              : styles.nodeAddress;

          return (
            <g
              key={node.id}
              data-testid="topology-node"
              data-node-id={node.id}
              data-state={current ? 'current' : inRoute ? 'route' : undefined}
              transform={`translate(${node.position.x} ${node.position.y})`}
            >
              <g
                className={bounceNodeId === node.id ? styles.bouncing : undefined}
                data-bounce={bounceNodeId === node.id ? node.id : undefined}
              >
                <DeviceImage type={node.deviceType} />
              </g>
              <text
                x={labelRight ? 40 : 0}
                y={labelRight ? 0 : labelAbove ? -86 : 24}
                className={nameClass}
              >
                {t(node.labelKey)}
              </text>
              {node.address ? (
                <text
                  x={labelRight ? 40 : 0}
                  y={labelRight ? 14 : labelAbove ? -72 : 38}
                  className={addressClass}
                >
                  {node.address}
                </text>
              ) : null}
            </g>
          );
        })}
        {inFlight.map(({ packet, progress }) => {
          const position = pointOnRoute(routePoints(packet, nodes), progress);
          if (!position) return null;
          return (
            <g
              key={packet.id}
              className={styles.inFlight}
              transform={`translate(${position.x} ${position.y})`}
            >
              <circle r="10" className={styles.packetHalo} />
              <g transform="scale(1.25)">
                <path d="M0 -5 L4.5 -2.5 L0 0 L-4.5 -2.5 Z" className={styles.packetTop} />
                <path d="M-4.5 -2.5 L0 0 L0 5 L-4.5 2.5 Z" className={styles.packetLeft} />
                <path d="M0 0 L4.5 -2.5 L4.5 2.5 L0 5 Z" className={styles.packetRight} />
              </g>
              <text y="-14" className={styles.packetLabel} data-testid="in-flight-label">
                {packet.protocolLabel}
              </text>
            </g>
          );
        })}

        {inFlight.map(({ packet }) => {
          const points = routePoints(packet, nodes);
          const middle = pointOnRoute(points, 0.5);
          if (!middle) return null;
          return (
            <g
              key={`static-${packet.id}`}
              className={styles.staticPacket}
              transform={`translate(${middle.x} ${middle.y})`}
            >
              <rect x="-12" y="-7" width="24" height="14" rx="3" />
              <text y="3">{packet.protocolLabel}</text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
