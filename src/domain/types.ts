export type Id = string;

export const DEVICE_TYPES = [
  'client',
  'mobile',
  'router',
  'switch',
  'access-point',
  'cloud',
  'server',
  'dns-server',
  'proxy',
  'firewall',
  'vpn-gateway',
] as const;

export type DeviceType = (typeof DEVICE_TYPES)[number];

export interface Fact {
  labelKey: string;
  value?: string;
  valueKey?: string;
}

export interface SceneNode {
  id: Id;
  labelKey: string;
  deviceType?: DeviceType;
  address?: string;
  labelPosition?: 'above' | 'below' | 'right';
  position: { x: number; y: number };
  visibleDuringSteps?: number[];
}

export interface SceneLink {
  id: Id;
  fromNodeId: Id;
  toNodeId: Id;
  kind: 'wired' | 'wireless' | 'logical';
}

export interface Scene {
  nodes: SceneNode[];
  links: SceneLink[];
}

export interface Note {
  atMs: number;
  textKey: string;
  nodeId?: Id;
}

export interface Step {
  id: Id;
  index: number;
  titleKey: string;
  subtitleKey?: string;
  descriptionKey: string;
  startMs: number;
  endMs: number;
  notes?: Note[];
}

export interface Field {
  id: Id;
  nameKey: string;
  descriptionKey: string;
  bitOffset: number;
  bitLength: number;
  raw: number | string;
  display: string;
  example?: boolean;
  specRef: string;
  children?: Field[];
}

export interface Layer {
  id: Id;
  protocol: string;
  startByte: number;
  endByte: number;
  opaque?: boolean;
  fields: Field[];
}

export type PacketRole = 'control' | 'request' | 'response';

export interface Packet {
  id: Id;
  stepId: Id;
  srcNodeId: Id;
  dstNodeId: Id;
  routeNodeIds?: Id[];
  sendMs: number;
  arriveMs: number;
  protocolLabel: string;
  infoKey: string;
  bytes: number[];
  layers: Layer[];
  delivery?: 'delivered' | 'lost';
  retransmissionOf?: Id;
  role?: PacketRole;
}

export interface Timeline {
  durationMs: number;
  steps: Step[];
  packets: Packet[];
}

export interface ProtocolDefinition {
  id: string;
  group: 'application' | 'transport' | 'security';
  nameKey: string;
  summaryKey: string;
  osiLayer: 3 | 4 | 6 | 7;
  facts: Fact[];
  scene: Scene;
  decoderId: string;
  timeline: Timeline;
}
