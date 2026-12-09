import { useId, useMemo, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import type { DeviceType, Packet, ProtocolDefinition, SceneNode, Step } from '../../domain/types';
import {
  arrowPoints,
  getArrivalBounce,
  getLinkGeometry,
  getTransferFrame,
  pointOnEdges,
} from '../../engines/topology/edges';
import { deriveTopologyLayout } from '../../engines/topology/layout';
import { deviceAssetSrc } from '../../lib/deviceAssets';
import { PACKET_ACCENT_COLOR, packetAccent, type PacketAccent } from '../../lib/packetAccent';
import { useMediaQuery } from '../../lib/useMediaQuery';
import styles from './TopologyView.module.css';

interface TopologyViewProps {
  protocol: ProtocolDefinition;
  currentPacket: Packet | null;
  currentStep: Step | null;
  inspectorOpen?: boolean;
  timeMs: number;
  settleProgress?: number | null;
}

interface LinkArrowsProps {
  linkId: string;
  from: SceneNode;
  to: SceneNode;
  kind: 'wired' | 'wireless' | 'logical';
  forwardActive: boolean;
  backwardActive: boolean;
  accent?: PacketAccent;
  transferEdgeId?: string;
  transferAccent?: PacketAccent;
  traversedEdgeIds?: Set<string>;
  suppressBaseHighlight?: boolean;
}

function LinkArrows({
  linkId,
  from,
  to,
  kind,
  forwardActive,
  backwardActive,
  accent,
  transferEdgeId,
  transferAccent,
  traversedEdgeIds,
  suppressBaseHighlight = false,
}: LinkArrowsProps) {
  const geometry = getLinkGeometry(from, to);
  if (!geometry) return null;

  const hasTransfer = transferEdgeId !== undefined;
  const forwardEdgeId = `${linkId}:forward`;
  const backwardEdgeId = `${linkId}:backward`;
  const animatedForward = transferEdgeId === forwardEdgeId;
  const animatedBackward = transferEdgeId === backwardEdgeId;
  const traversedForward = hasTransfer && traversedEdgeIds?.has(forwardEdgeId) === true;
  const traversedBackward = hasTransfer && traversedEdgeIds?.has(backwardEdgeId) === true;
  const showForward = hasTransfer ? animatedForward : suppressBaseHighlight ? false : forwardActive;
  const showBackward = hasTransfer
    ? animatedBackward
    : suppressBaseHighlight
      ? false
      : backwardActive;
  const highlightedForward = !hasTransfer && !suppressBaseHighlight && forwardActive;
  const highlightedBackward = !hasTransfer && !suppressBaseHighlight && backwardActive;
  const forwardAccent = animatedForward || traversedForward ? transferAccent : accent;
  const backwardAccent = animatedBackward || traversedBackward ? transferAccent : accent;
  const { ux, uy, forward, backward } = geometry;

  const baseLineClass =
    kind === 'wired'
      ? styles.wiredLink
      : kind === 'wireless'
        ? styles.wirelessLink
        : styles.logicalLink;
  const baseArrowClass = styles[`${kind}Arrow`];
  const forwardLineClass = animatedForward
    ? styles.activeLink
    : traversedForward
      ? styles.traversedLink
      : highlightedForward
        ? `${baseLineClass} ${styles.highlightedLink}`
        : baseLineClass;
  const backwardLineClass = animatedBackward
    ? styles.activeLink
    : traversedBackward
      ? styles.traversedLink
      : highlightedBackward
        ? `${baseLineClass} ${styles.highlightedLink}`
        : baseLineClass;
  const forwardStyle = forwardAccent
    ? ({ '--flow-color': PACKET_ACCENT_COLOR[forwardAccent] } as CSSProperties)
    : undefined;
  const backwardStyle = backwardAccent
    ? ({ '--flow-color': PACKET_ACCENT_COLOR[backwardAccent] } as CSSProperties)
    : undefined;

  return (
    <>
      <line
        x1={forward.start.x}
        y1={forward.start.y}
        x2={forward.lineEnd.x}
        y2={forward.lineEnd.y}
        className={forwardLineClass}
        data-arrow="forward"
        data-edge-id={forwardEdgeId}
        data-active={showForward || undefined}
        data-traversed={traversedForward || undefined}
        style={showForward || traversedForward ? forwardStyle : undefined}
      />
      <polygon
        points={arrowPoints(forward.end.x, forward.end.y, ux, uy)}
        className={
          showForward
            ? styles.activeArrow
            : traversedForward
              ? styles.traversedArrow
              : baseArrowClass
        }
        data-arrow="forward"
        data-edge-id={forwardEdgeId}
        data-active={showForward || undefined}
        data-traversed={traversedForward || undefined}
        style={showForward || traversedForward ? forwardStyle : undefined}
      />
      <line
        x1={backward.start.x}
        y1={backward.start.y}
        x2={backward.lineEnd.x}
        y2={backward.lineEnd.y}
        className={backwardLineClass}
        data-arrow="backward"
        data-edge-id={backwardEdgeId}
        data-active={showBackward || undefined}
        data-traversed={traversedBackward || undefined}
        style={showBackward || traversedBackward ? backwardStyle : undefined}
      />
      <polygon
        points={arrowPoints(backward.end.x, backward.end.y, -ux, -uy)}
        className={
          showBackward
            ? styles.activeArrow
            : traversedBackward
              ? styles.traversedArrow
              : baseArrowClass
        }
        data-arrow="backward"
        data-edge-id={backwardEdgeId}
        data-active={showBackward || undefined}
        data-traversed={traversedBackward || undefined}
        style={showBackward || traversedBackward ? backwardStyle : undefined}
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

function bounceTransform(progress: number): string {
  const wave = Math.abs(Math.sin(progress * Math.PI * 2));
  const damping = 1 - progress;
  return `translateY(${-wave * 7 * damping}px) scale(${1 + wave * 0.03 * damping})`;
}

export function TopologyView({
  protocol,
  currentPacket,
  currentStep,
  inspectorOpen = false,
  timeMs,
  settleProgress = null,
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
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const inSettle = settleProgress !== null;
  const transfer = useMemo(
    () => (inSettle ? null : getTransferFrame(protocol.timeline, timeMs, protocol, nodes)),
    [inSettle, protocol, timeMs, nodes],
  );

  const activeTransfer = transfer?.phase === 'travel' ? transfer : null;
  const transferEdgeId = activeTransfer?.edge.edgeId;
  const transferAccent = activeTransfer?.accent;
  const transferEdgeIndex = activeTransfer
    ? activeTransfer.edges.findIndex((edge) => edge.edgeId === activeTransfer.edge.edgeId)
    : -1;
  const traversedEdgeIds =
    activeTransfer && transferEdgeIndex > 0
      ? new Set(activeTransfer.edges.slice(0, transferEdgeIndex).map((edge) => edge.edgeId))
      : undefined;
  const arrivalBounce = getArrivalBounce(protocol.timeline, timeMs, settleProgress);
  const bounceNodeId = arrivalBounce && !reduceMotion ? arrivalBounce.arrivalNodeId : null;
  const bounceProgress = arrivalBounce && !reduceMotion ? arrivalBounce.progress : 0;
  const transferBallPosition = activeTransfer?.position ?? null;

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
                linkId={link.id}
                from={from}
                to={to}
                kind={link.kind}
                forwardActive={forwardActive}
                backwardActive={backwardActive}
                accent={linkAccents.get(pairKey(link.fromNodeId, link.toNodeId))}
                transferEdgeId={transferEdgeId}
                transferAccent={transferAccent}
                traversedEdgeIds={traversedEdgeIds}
                suppressBaseHighlight={inSettle}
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
                className={idle ? styles.idleIcon : undefined}
                data-bounce={bounceNodeId === node.id ? node.id : undefined}
                style={
                  bounceNodeId === node.id && bounceProgress > 0
                    ? {
                        transform: bounceTransform(bounceProgress),
                        transformBox: 'fill-box',
                        transformOrigin: 'center bottom',
                      }
                    : undefined
                }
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
        {activeTransfer && transferBallPosition
          ? (() => {
              const color = PACKET_ACCENT_COLOR[activeTransfer.accent];
              const tailPoint = pointOnEdges(
                activeTransfer.edges,
                Math.max(0, activeTransfer.progress - 0.05),
              );
              const tail = tailPoint?.position ?? null;
              return (
                <g
                  key={activeTransfer.packet.id}
                  className={styles.inFlight}
                  transform={`translate(${transferBallPosition.x} ${transferBallPosition.y})`}
                  data-testid="in-flight-ball"
                  data-edge-id={activeTransfer.edge.edgeId}
                  data-accent={activeTransfer.accent}
                  data-delivery={activeTransfer.packet.delivery}
                  style={{ filter: `drop-shadow(0 0 5px ${color})` }}
                >
                  {tail &&
                  (tail.x !== transferBallPosition.x || tail.y !== transferBallPosition.y) ? (
                    <circle
                      cx={tail.x - transferBallPosition.x}
                      cy={tail.y - transferBallPosition.y}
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
                    {activeTransfer.packet.protocolLabel}
                  </text>
                </g>
              );
            })()
          : null}

        {activeTransfer && transferBallPosition ? (
          <g
            key={`static-${activeTransfer.packet.id}`}
            className={styles.staticPacket}
            data-testid="static-packet"
            transform={`translate(${transferBallPosition.x} ${transferBallPosition.y})`}
          >
            <rect
              x="-12"
              y="-7"
              width="24"
              height="14"
              rx="3"
              style={{ stroke: PACKET_ACCENT_COLOR[activeTransfer.accent] }}
            />
            <text y="3" style={{ fill: PACKET_ACCENT_COLOR[activeTransfer.accent] }}>
              {activeTransfer.packet.protocolLabel}
            </text>
          </g>
        ) : null}
      </svg>
    </section>
  );
}
