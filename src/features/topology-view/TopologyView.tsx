import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { DeviceType, Packet, ProtocolDefinition, SceneNode, Step } from '../../domain/types';
import { deriveTopologyLayout } from '../../engines/topology/layout';
import { deviceAssetSrc } from '../../lib/deviceAssets';
import { PACKET_ACCENT_COLOR, packetAccent, type PacketAccent } from '../../lib/packetAccent';
import { useMediaQuery } from '../../lib/useMediaQuery';
import styles from './TopologyView.module.css';

interface InFlightPacket {
  packet: Packet;
  progress: number;
}

interface TopologyViewProps {
  protocol: ProtocolDefinition;
  inFlight: InFlightPacket[];
  currentPacket: Packet | null;
  currentStep: Step | null;
  inspectorOpen?: boolean;
  timeMs: number;
}

interface LinkArrowsProps {
  from: SceneNode;
  to: SceneNode;
  kind: 'wired' | 'wireless' | 'logical';
  forwardActive: boolean;
  backwardActive: boolean;
  accent?: PacketAccent;
}

function nodeBounds(node: SceneNode) {
  if (node.deviceType === 'client') {
    return { left: -40, right: 40, top: -64, bottom: 16 };
  }
  return { left: -36, right: 36, top: -66, bottom: 6 };
}

function exitDistance(node: SceneNode, ux: number, uy: number): number {
  const bounds = nodeBounds(node);
  const horizontal = ux === 0 ? Infinity : (ux > 0 ? bounds.right : -bounds.left) / Math.abs(ux);
  const vertical = uy === 0 ? Infinity : (uy > 0 ? bounds.bottom : -bounds.top) / Math.abs(uy);
  return Math.min(horizontal, vertical);
}

function arrowPoints(x: number, y: number, ux: number, uy: number) {
  const size = 5;
  const px = -uy * size * 0.65;
  const py = ux * size * 0.65;
  return `${x},${y} ${x - ux * size + px},${y - uy * size + py} ${x - ux * size - px},${y - uy * size - py}`;
}

function LinkArrows({ from, to, kind, forwardActive, backwardActive, accent }: LinkArrowsProps) {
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

  const baseLineClass =
    kind === 'wired'
      ? styles.wiredLink
      : kind === 'wireless'
        ? styles.wirelessLink
        : styles.logicalLink;
  const baseArrowClass = styles[`${kind}Arrow`];
  const flowStyle = accent
    ? ({ '--flow-color': PACKET_ACCENT_COLOR[accent] } as CSSProperties)
    : undefined;

  return (
    <>
      <line
        x1={forwardStart.x}
        y1={forwardStart.y}
        x2={forwardEnd.x - ux * trim}
        y2={forwardEnd.y - uy * trim}
        className={forwardActive ? styles.activeLink : baseLineClass}
        data-arrow="forward"
        data-active={forwardActive || undefined}
        style={forwardActive ? flowStyle : undefined}
      />
      <polygon
        points={arrowPoints(forwardEnd.x, forwardEnd.y, ux, uy)}
        className={forwardActive ? styles.activeArrow : baseArrowClass}
        data-arrow="forward"
        data-active={forwardActive || undefined}
        style={forwardActive ? flowStyle : undefined}
      />
      <line
        x1={backwardStart.x}
        y1={backwardStart.y}
        x2={backwardEnd.x + ux * trim}
        y2={backwardEnd.y + uy * trim}
        className={backwardActive ? styles.activeLink : baseLineClass}
        data-arrow="backward"
        data-active={backwardActive || undefined}
        style={backwardActive ? flowStyle : undefined}
      />
      <polygon
        points={arrowPoints(backwardEnd.x, backwardEnd.y, -ux, -uy)}
        className={backwardActive ? styles.activeArrow : baseArrowClass}
        data-arrow="backward"
        data-active={backwardActive || undefined}
        style={backwardActive ? flowStyle : undefined}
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

type NodeVisualState = 'source' | 'destination' | 'active' | 'idle';

interface DirectionState {
  forward: boolean;
  backward: boolean;
}

function packetRoute(packet: Packet): string[] {
  return packet.routeNodeIds ?? [packet.srcNodeId, packet.dstNodeId];
}

function pairKey(a: string, b: string): string {
  return [a, b].sort().join('|');
}

export function TopologyView({
  protocol,
  inFlight,
  currentPacket,
  currentStep,
  inspectorOpen = false,
  timeMs,
}: TopologyViewProps) {
  const { t } = useTranslation();
  const compact = useMediaQuery('(max-width: 1023px)');
  const layout = useMemo(
    () => deriveTopologyLayout(protocol.scene, compact ? 'compact' : 'desktop'),
    [protocol.scene, compact],
  );
  const nodes = useMemo(() => new Map(layout.nodes.map((node) => [node.id, node])), [layout.nodes]);
  const rawId = useId();
  const id = rawId.replace(/:/g, '');
  const gridId = `grid-${id}`;
  const fadeId = `fade-${id}`;
  const descriptionId = `topology-description-${id}`;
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

  const stepPackets = currentStep
    ? protocol.timeline.packets.filter((packet) => packet.stepId === currentStep.id)
    : [];
  const focusPackets = inspectorOpen && currentPacket ? [currentPacket] : stepPackets;
  const focusPacket = focusPackets[0] ?? null;
  const activeNodeIds = new Set<string>();
  const directions = new Map<string, DirectionState>();
  const linkAccents = new Map<string, PacketAccent>();
  const linksByPair = new Map(
    protocol.scene.links.map((link) => [pairKey(link.fromNodeId, link.toNodeId), link]),
  );

  for (const packet of focusPackets) {
    const route = packetRoute(packet);
    for (const nodeId of route) activeNodeIds.add(nodeId);

    for (let index = 0; index < route.length - 1; index += 1) {
      const fromId = route[index]!;
      const toId = route[index + 1]!;
      const key = pairKey(fromId, toId);
      const link = linksByPair.get(key);
      if (!link) continue;

      linkAccents.set(key, packetAccent(packet, protocol));
      const state = directions.get(key) ?? { forward: false, backward: false };
      if (link.fromNodeId === fromId && link.toNodeId === toId) {
        state.forward = true;
      } else if (link.fromNodeId === toId && link.toNodeId === fromId) {
        state.backward = true;
      }
      directions.set(key, state);
    }
  }

  const focusRoute = focusPacket ? packetRoute(focusPacket) : [];
  const badgeSourceId = focusRoute[0] ?? null;
  const badgeDestinationId = focusRoute.at(-1) ?? null;
  const hasFocus = focusPackets.length > 0;

  return (
    <section
      className={styles.section}
      aria-label={t('topology.title')}
      data-testid="topology-view"
    >
      <svg
        className={compact ? `${styles.canvas} ${styles.compactCanvas}` : styles.canvas}
        viewBox={`0 0 ${layout.viewBox.width} ${layout.viewBox.height}`}
        role="img"
        aria-label={t('topology.title')}
        aria-describedby={descriptionId}
        data-layout={layout.mode}
        data-testid="topology-svg"
      >
        <title>{t('topology.title')}</title>
        <desc id={descriptionId}>
          {t('topology.description', {
            protocol: t(protocol.nameKey),
            nodes: protocol.scene.nodes.length,
            links: protocol.scene.links.length,
            step: currentStep ? t(currentStep.titleKey) : t('topology.overview'),
          })}
        </desc>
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

        <rect
          width={layout.viewBox.width}
          height={layout.viewBox.height}
          fill={`url(#${gridId})`}
        />
        <rect
          width={layout.viewBox.width}
          height={layout.viewBox.height}
          fill={`url(#${fadeId})`}
          pointerEvents="none"
        />

        {protocol.scene.links.map((link) => {
          const from = nodes.get(link.fromNodeId);
          const to = nodes.get(link.toNodeId);
          if (!from || !to) return null;
          const direction = directions.get(pairKey(link.fromNodeId, link.toNodeId));
          const forwardActive = direction?.forward ?? false;
          const backwardActive = direction?.backward ?? false;
          const active = forwardActive || backwardActive;
          const directionLabel =
            forwardActive && backwardActive
              ? 'both'
              : forwardActive
                ? 'forward'
                : backwardActive
                  ? 'backward'
                  : undefined;

          return (
            <g
              key={link.id}
              data-testid="topology-link"
              data-link-id={link.id}
              data-active={active || undefined}
              data-direction={directionLabel}
            >
              <LinkArrows
                from={from}
                to={to}
                kind={link.kind}
                forwardActive={forwardActive}
                backwardActive={backwardActive}
                accent={linkAccents.get(pairKey(link.fromNodeId, link.toNodeId))}
              />
            </g>
          );
        })}

        {layout.nodes.map((node) => {
          const state: NodeVisualState | undefined = !hasFocus
            ? undefined
            : node.id === badgeSourceId
              ? 'source'
              : node.id === badgeDestinationId
                ? 'destination'
                : activeNodeIds.has(node.id)
                  ? 'active'
                  : 'idle';
          const endpoint = state === 'source' || state === 'destination';
          const idle = state === 'idle';
          const labelRight = node.labelPosition === 'right';
          const labelAbove = node.labelPosition === 'above';
          const nameClass = endpoint
            ? labelRight
              ? styles.currentNameRight
              : styles.currentName
            : labelRight
              ? idle
                ? styles.idleLabelRight
                : styles.nodeLabelRight
              : idle
                ? styles.idleLabel
                : styles.nodeLabel;
          const addressClass = endpoint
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
              data-state={state}
              transform={`translate(${node.position.x} ${node.position.y})`}
            >
              <g
                className={
                  [bounceNodeId === node.id ? styles.bouncing : '', idle ? styles.idleIcon : '']
                    .filter(Boolean)
                    .join(' ') || undefined
                }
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
          const points = routePoints(packet, nodes);
          const position = pointOnRoute(points, progress);
          if (!position) return null;

          const tail = pointOnRoute(points, Math.max(0, progress - 0.07));
          const accent = packetAccent(packet, protocol);
          const color = PACKET_ACCENT_COLOR[accent];

          return (
            <g
              key={packet.id}
              className={styles.inFlight}
              transform={`translate(${position.x} ${position.y})`}
              data-testid="in-flight-ball"
              data-accent={accent}
              style={{ filter: `drop-shadow(0 0 5px ${color})` }}
            >
              {tail && (tail.x !== position.x || tail.y !== position.y) ? (
                <circle
                  cx={tail.x - position.x}
                  cy={tail.y - position.y}
                  r="5.5"
                  className={styles.flowTail}
                  fill={color}
                />
              ) : null}
              <circle r="18" className={styles.flowHalo} fill={color} />
              <circle r="9" className={styles.flowCore} fill={color} />
              <circle r="3" className={styles.flowSpark} />
              <text
                y="-24"
                className={styles.packetLabel}
                style={{ fill: color }}
                data-testid="in-flight-label"
              >
                {packet.protocolLabel}
              </text>
            </g>
          );
        })}

        {inFlight.map(({ packet }) => {
          const points = routePoints(packet, nodes);
          const middle = pointOnRoute(points, 0.5);
          if (!middle) return null;
          const color = PACKET_ACCENT_COLOR[packetAccent(packet, protocol)];

          return (
            <g
              key={`static-${packet.id}`}
              className={styles.staticPacket}
              data-testid="static-packet"
              transform={`translate(${middle.x} ${middle.y})`}
            >
              <rect x="-12" y="-7" width="24" height="14" rx="3" style={{ stroke: color }} />
              <text y="3" style={{ fill: color }}>
                {packet.protocolLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </section>
  );
}
