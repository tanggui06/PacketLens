import type { ProtocolDefinition, Step } from '../../domain/types';
import {
  buildH2Packet,
  dataFrame,
  goawayFrame,
  headersFrame,
  prefaceLayer,
  settingsFrame,
  windowUpdateFrame,
  type H2LayerSpec,
} from './build';

export { HTTP2_GOLDEN_FIXTURES } from './golden';

const CLIENT_MAC = '02:00:5e:00:53:0a';
const SERVER_MAC = '02:00:5e:00:53:20';
const CLIENT_IP = '192.168.1.10';
const ROUTER_IP = '192.168.1.1';
const SERVER_IP = '203.0.113.10';
const CLIENT_PORT = 49155;
const SERVER_PORT = 80;
const WINDOW = 64240;
const CLIENT_ISN = 0x70000000;
const SERVER_ISN = 0x80000000;

const CLIENT_TO_SERVER = ['client', 'router', 'internet', 'server'];
const SERVER_TO_CLIENT = ['server', 'internet', 'router', 'client'];

const block = (length: number, seed: number) =>
  Array.from({ length }, (_, index) => (seed + index * 13) & 0xff);

const SEGMENTS: Record<string, H2LayerSpec[]> = {
  'http2-packet-1': [
    prefaceLayer('http2-packet-1'),
    settingsFrame('http2-packet-1', [
      { id: 3, name: 'MAX_CONCURRENT_STREAMS', value: 100 },
      { id: 4, name: 'INITIAL_WINDOW_SIZE', value: 65535 },
    ]),
  ],
  'http2-packet-2': [
    settingsFrame('http2-packet-2', [{ id: 5, name: 'MAX_FRAME_SIZE', value: 16384 }]),
  ],
  'http2-packet-3': headersFrame('http2-packet-3', 1, 0x5, block(24, 0x11)),
  'http2-packet-4': headersFrame('http2-packet-4', 3, 0x5, block(18, 0x31)),
  'http2-packet-5': [
    ...headersFrame('http2-packet-5', 1, 0x4, block(16, 0x51)),
    ...dataFrame('http2-packet-5', 1, 0x1, 'Hello stream 1'),
  ],
  'http2-packet-6': [
    ...headersFrame('http2-packet-6', 3, 0x4, block(16, 0x71)),
    ...dataFrame('http2-packet-6', 3, 0x1, 'Hello stream 3'),
  ],
  'http2-packet-7': [
    windowUpdateFrame('http2-packet-7', 1, 1024),
    goawayFrame('http2-packet-7', 3, 0),
  ],
};

const lengthOf = (packetId: string) =>
  SEGMENTS[packetId]!.reduce((sum, segment) => sum + segment.bytes.length, 0);

const L1 = lengthOf('http2-packet-1');
const L2 = lengthOf('http2-packet-2');
const L3 = lengthOf('http2-packet-3');
const L4 = lengthOf('http2-packet-4');
const L5 = lengthOf('http2-packet-5');
const L6 = lengthOf('http2-packet-6');

const steps: Step[] = [
  {
    id: 'http2-step-1',
    index: 0,
    titleKey: 'http2.step.preface.title',
    subtitleKey: 'http2.step.preface.subtitle',
    descriptionKey: 'http2.step.preface.description',
    startMs: 0,
    endMs: 1000,
  },
  {
    id: 'http2-step-2',
    index: 1,
    titleKey: 'http2.step.stream1.title',
    subtitleKey: 'http2.step.stream1.subtitle',
    descriptionKey: 'http2.step.stream1.description',
    startMs: 1000,
    endMs: 2000,
  },
  {
    id: 'http2-step-3',
    index: 2,
    titleKey: 'http2.step.stream3.title',
    subtitleKey: 'http2.step.stream3.subtitle',
    descriptionKey: 'http2.step.stream3.description',
    startMs: 2000,
    endMs: 3000,
  },
  {
    id: 'http2-step-4',
    index: 3,
    titleKey: 'http2.step.response1.title',
    subtitleKey: 'http2.step.response1.subtitle',
    descriptionKey: 'http2.step.response1.description',
    startMs: 3000,
    endMs: 4000,
  },
  {
    id: 'http2-step-5',
    index: 4,
    titleKey: 'http2.step.response3.title',
    subtitleKey: 'http2.step.response3.subtitle',
    descriptionKey: 'http2.step.response3.description',
    startMs: 4000,
    endMs: 5000,
  },
  {
    id: 'http2-step-6',
    index: 5,
    titleKey: 'http2.step.flowControl.title',
    subtitleKey: 'http2.step.flowControl.subtitle',
    descriptionKey: 'http2.step.flowControl.description',
    startMs: 5000,
    endMs: 6000,
  },
];

const packets = [
  buildH2Packet({
    id: 'http2-packet-1',
    stepId: 'http2-step-1',
    srcNodeId: 'client',
    dstNodeId: 'server',
    routeNodeIds: CLIENT_TO_SERVER,
    sendMs: 100,
    arriveMs: 400,
    infoKey: 'http2.packet.1.info',
    srcMac: CLIENT_MAC,
    dstMac: SERVER_MAC,
    srcIp: CLIENT_IP,
    dstIp: SERVER_IP,
    srcPort: CLIENT_PORT,
    dstPort: SERVER_PORT,
    ipId: 0x6001,
    ttl: 64,
    seq: CLIENT_ISN,
    ack: SERVER_ISN,
    flags: { psh: true, ack: true },
    window: WINDOW,
    segments: SEGMENTS['http2-packet-1']!,
  }),
  buildH2Packet({
    id: 'http2-packet-2',
    stepId: 'http2-step-1',
    srcNodeId: 'server',
    dstNodeId: 'client',
    routeNodeIds: SERVER_TO_CLIENT,
    sendMs: 600,
    arriveMs: 900,
    infoKey: 'http2.packet.2.info',
    srcMac: SERVER_MAC,
    dstMac: CLIENT_MAC,
    srcIp: SERVER_IP,
    dstIp: CLIENT_IP,
    srcPort: SERVER_PORT,
    dstPort: CLIENT_PORT,
    ipId: 0x6002,
    ttl: 64,
    seq: SERVER_ISN,
    ack: CLIENT_ISN + L1,
    flags: { psh: true, ack: true },
    window: WINDOW,
    segments: SEGMENTS['http2-packet-2']!,
  }),
  buildH2Packet({
    id: 'http2-packet-3',
    stepId: 'http2-step-2',
    srcNodeId: 'client',
    dstNodeId: 'server',
    routeNodeIds: CLIENT_TO_SERVER,
    sendMs: 1100,
    arriveMs: 1900,
    infoKey: 'http2.packet.3.info',
    srcMac: CLIENT_MAC,
    dstMac: SERVER_MAC,
    srcIp: CLIENT_IP,
    dstIp: SERVER_IP,
    srcPort: CLIENT_PORT,
    dstPort: SERVER_PORT,
    ipId: 0x6003,
    ttl: 64,
    seq: CLIENT_ISN + L1,
    ack: SERVER_ISN + L2,
    flags: { psh: true, ack: true },
    window: WINDOW,
    segments: SEGMENTS['http2-packet-3']!,
  }),
  buildH2Packet({
    id: 'http2-packet-4',
    stepId: 'http2-step-3',
    srcNodeId: 'client',
    dstNodeId: 'server',
    routeNodeIds: CLIENT_TO_SERVER,
    sendMs: 2100,
    arriveMs: 2900,
    infoKey: 'http2.packet.4.info',
    srcMac: CLIENT_MAC,
    dstMac: SERVER_MAC,
    srcIp: CLIENT_IP,
    dstIp: SERVER_IP,
    srcPort: CLIENT_PORT,
    dstPort: SERVER_PORT,
    ipId: 0x6004,
    ttl: 64,
    seq: CLIENT_ISN + L1 + L3,
    ack: SERVER_ISN + L2,
    flags: { psh: true, ack: true },
    window: WINDOW,
    segments: SEGMENTS['http2-packet-4']!,
  }),
  buildH2Packet({
    id: 'http2-packet-5',
    stepId: 'http2-step-4',
    srcNodeId: 'server',
    dstNodeId: 'client',
    routeNodeIds: SERVER_TO_CLIENT,
    sendMs: 3100,
    arriveMs: 3900,
    infoKey: 'http2.packet.5.info',
    srcMac: SERVER_MAC,
    dstMac: CLIENT_MAC,
    srcIp: SERVER_IP,
    dstIp: CLIENT_IP,
    srcPort: SERVER_PORT,
    dstPort: CLIENT_PORT,
    ipId: 0x6005,
    ttl: 64,
    seq: SERVER_ISN + L2,
    ack: CLIENT_ISN + L1 + L3 + L4,
    flags: { psh: true, ack: true },
    window: WINDOW,
    segments: SEGMENTS['http2-packet-5']!,
  }),
  buildH2Packet({
    id: 'http2-packet-6',
    stepId: 'http2-step-5',
    srcNodeId: 'server',
    dstNodeId: 'client',
    routeNodeIds: SERVER_TO_CLIENT,
    sendMs: 4100,
    arriveMs: 4900,
    infoKey: 'http2.packet.6.info',
    srcMac: SERVER_MAC,
    dstMac: CLIENT_MAC,
    srcIp: SERVER_IP,
    dstIp: CLIENT_IP,
    srcPort: SERVER_PORT,
    dstPort: CLIENT_PORT,
    ipId: 0x6006,
    ttl: 64,
    seq: SERVER_ISN + L2 + L5,
    ack: CLIENT_ISN + L1 + L3 + L4,
    flags: { psh: true, ack: true },
    window: WINDOW,
    segments: SEGMENTS['http2-packet-6']!,
  }),
  buildH2Packet({
    id: 'http2-packet-7',
    stepId: 'http2-step-6',
    srcNodeId: 'server',
    dstNodeId: 'client',
    routeNodeIds: SERVER_TO_CLIENT,
    sendMs: 5100,
    arriveMs: 5900,
    infoKey: 'http2.packet.7.info',
    srcMac: SERVER_MAC,
    dstMac: CLIENT_MAC,
    srcIp: SERVER_IP,
    dstIp: CLIENT_IP,
    srcPort: SERVER_PORT,
    dstPort: CLIENT_PORT,
    ipId: 0x6007,
    ttl: 64,
    seq: SERVER_ISN + L2 + L5 + L6,
    ack: CLIENT_ISN + L1 + L3 + L4,
    flags: { psh: true, ack: true },
    window: WINDOW,
    segments: SEGMENTS['http2-packet-7']!,
  }),
];

const PACKET_ROLES: Record<string, 'control' | 'request' | 'response'> = {
  'http2-packet-1': 'control',
  'http2-packet-2': 'control',
  'http2-packet-3': 'request',
  'http2-packet-4': 'request',
  'http2-packet-5': 'response',
  'http2-packet-6': 'response',
  'http2-packet-7': 'control',
};

for (const packet of packets) {
  const role = PACKET_ROLES[packet.id];
  if (role) packet.role = role;
}

export const HTTP2_PROTOCOL: ProtocolDefinition = {
  id: 'http2',
  group: 'application',
  nameKey: 'http2.name',
  summaryKey: 'http2.summary',
  osiLayer: 7,
  facts: [
    { labelKey: 'http2.fact.rfc.label', value: 'RFC 9113 / 7541' },
    { labelKey: 'http2.fact.transport.label', value: 'h2c / TCP 80' },
    { labelKey: 'http2.fact.streams.label', valueKey: 'http2.fact.streams.value' },
    { labelKey: 'http2.fact.scenario.label', valueKey: 'http2.fact.scenario.value' },
  ],
  scene: {
    nodes: [
      {
        id: 'client',
        labelKey: 'http2.node.client',
        deviceType: 'client',
        address: CLIENT_IP,
        position: { x: 65, y: 215 },
      },
      {
        id: 'router',
        labelKey: 'http2.node.router',
        deviceType: 'router',
        address: ROUTER_IP,
        position: { x: 185, y: 200 },
      },
      {
        id: 'internet',
        labelKey: 'http2.node.internet',
        deviceType: 'cloud',
        position: { x: 315, y: 235 },
      },
      {
        id: 'server',
        labelKey: 'http2.node.server',
        deviceType: 'server',
        address: SERVER_IP,
        labelPosition: 'right',
        position: { x: 505, y: 215 },
      },
    ],
    links: [
      { id: 'http2-link-client-router', fromNodeId: 'client', toNodeId: 'router', kind: 'wired' },
      {
        id: 'http2-link-router-internet',
        fromNodeId: 'router',
        toNodeId: 'internet',
        kind: 'wired',
      },
      {
        id: 'http2-link-internet-server',
        fromNodeId: 'internet',
        toNodeId: 'server',
        kind: 'logical',
      },
    ],
  },
  decoderId: 'http2',
  timeline: {
    durationMs: 6000,
    steps,
    packets,
  },
};
