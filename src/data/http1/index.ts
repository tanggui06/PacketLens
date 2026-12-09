import type { ProtocolDefinition, Step } from '../../domain/types';
import { buildPacket as buildDnsPacket, flags as dnsFlags } from '../dns/build';
import { buildTcpPacket } from '../tcp/build';
import { buildHttpPacket, buildHttpRequest, buildHttpResponse } from './build';

export { HTTP1_GOLDEN_FIXTURES } from './golden';

const CLIENT_MAC = '02:00:5e:00:53:0a';
const RESOLVER_MAC = '02:00:5e:00:53:35';
const SERVER_MAC = '02:00:5e:00:53:20';
const CLIENT_IP = '192.168.1.10';
const ROUTER_IP = '192.168.1.1';
const RESOLVER_IP = '8.8.8.8';
const SERVER_IP = '203.0.113.10';
const CLIENT_PORT = 52344;
const SERVER_PORT = 80;
const WINDOW = 64240;
const CLIENT_ISN = 0x50000000;
const SERVER_ISN = 0x60000000;

const CLIENT_TO_SERVER = ['client', 'router', 'internet', 'server'];
const SERVER_TO_CLIENT = ['server', 'internet', 'router', 'client'];
const CLIENT_TO_RESOLVER = ['client', 'router', 'internet', 'resolver'];
const RESOLVER_TO_CLIENT = ['resolver', 'internet', 'router', 'client'];

const QUESTION = { name: 'www.example.com', type: 1, qclass: 1 };
const DNS_QUERY = {
  id: 0x6a11,
  flags: dnsFlags({ rd: 1 }),
  questions: [QUESTION],
  answers: [],
  authorities: [],
  additionals: [],
};
const DNS_RESPONSE = {
  id: 0x6a11,
  flags: dnsFlags({ qr: 1, rd: 1, ra: 1 }),
  questions: [QUESTION],
  answers: [
    {
      name: 'www.example.com.',
      type: 1,
      rclass: 1,
      ttl: 300,
      rdata: { kind: 'A' as const, address: SERVER_IP },
    },
  ],
  authorities: [],
  additionals: [],
};

const REQUEST = buildHttpRequest('http1-packet-6');
const RESPONSE = buildHttpResponse('http1-packet-7');
const REQUEST_LENGTH = REQUEST.bytes.length;

const steps: Step[] = [
  {
    id: 'http1-step-1',
    index: 0,
    titleKey: 'http1.step.client.title',
    subtitleKey: 'http1.step.client.subtitle',
    descriptionKey: 'http1.step.client.description',
    startMs: 0,
    endMs: 800,
  },
  {
    id: 'http1-step-2',
    index: 1,
    titleKey: 'http1.step.dns.title',
    subtitleKey: 'http1.step.dns.subtitle',
    descriptionKey: 'http1.step.dns.description',
    startMs: 800,
    endMs: 1800,
  },
  {
    id: 'http1-step-3',
    index: 2,
    titleKey: 'http1.step.connect.title',
    subtitleKey: 'http1.step.connect.subtitle',
    descriptionKey: 'http1.step.connect.description',
    startMs: 1800,
    endMs: 3000,
  },
  {
    id: 'http1-step-4',
    index: 3,
    titleKey: 'http1.step.exchange.title',
    subtitleKey: 'http1.step.exchange.subtitle',
    descriptionKey: 'http1.step.exchange.description',
    startMs: 3000,
    endMs: 4200,
  },
  {
    id: 'http1-step-5',
    index: 4,
    titleKey: 'http1.step.render.title',
    subtitleKey: 'http1.step.render.subtitle',
    descriptionKey: 'http1.step.render.description',
    startMs: 4200,
    endMs: 5000,
  },
];

const packets = [
  buildDnsPacket({
    id: 'http1-packet-1',
    stepId: 'http1-step-2',
    srcNodeId: 'client',
    dstNodeId: 'resolver',
    routeNodeIds: CLIENT_TO_RESOLVER,
    sendMs: 900,
    arriveMs: 1300,
    infoKey: 'http1.packet.1.info',
    srcMac: CLIENT_MAC,
    dstMac: RESOLVER_MAC,
    srcIp: CLIENT_IP,
    dstIp: RESOLVER_IP,
    srcPort: CLIENT_PORT,
    dstPort: 53,
    ipId: 0x5001,
    ttl: 128,
    dns: DNS_QUERY,
  }),
  buildDnsPacket({
    id: 'http1-packet-2',
    stepId: 'http1-step-2',
    srcNodeId: 'resolver',
    dstNodeId: 'client',
    routeNodeIds: RESOLVER_TO_CLIENT,
    sendMs: 1400,
    arriveMs: 1750,
    infoKey: 'http1.packet.2.info',
    srcMac: RESOLVER_MAC,
    dstMac: CLIENT_MAC,
    srcIp: RESOLVER_IP,
    dstIp: CLIENT_IP,
    srcPort: 53,
    dstPort: CLIENT_PORT,
    ipId: 0x5002,
    ttl: 64,
    dns: DNS_RESPONSE,
  }),
  buildTcpPacket({
    id: 'http1-packet-3',
    stepId: 'http1-step-3',
    srcNodeId: 'client',
    dstNodeId: 'server',
    routeNodeIds: CLIENT_TO_SERVER,
    sendMs: 1900,
    arriveMs: 2300,
    infoKey: 'http1.packet.3.info',
    srcMac: CLIENT_MAC,
    dstMac: SERVER_MAC,
    srcIp: CLIENT_IP,
    dstIp: SERVER_IP,
    srcPort: CLIENT_PORT,
    dstPort: SERVER_PORT,
    ipId: 0x5003,
    ttl: 64,
    seq: CLIENT_ISN,
    ack: 0,
    flags: { syn: true },
    window: WINDOW,
    mss: 1460,
  }),
  buildTcpPacket({
    id: 'http1-packet-4',
    stepId: 'http1-step-3',
    srcNodeId: 'server',
    dstNodeId: 'client',
    routeNodeIds: SERVER_TO_CLIENT,
    sendMs: 2400,
    arriveMs: 2700,
    infoKey: 'http1.packet.4.info',
    srcMac: SERVER_MAC,
    dstMac: CLIENT_MAC,
    srcIp: SERVER_IP,
    dstIp: CLIENT_IP,
    srcPort: SERVER_PORT,
    dstPort: CLIENT_PORT,
    ipId: 0x5004,
    ttl: 64,
    seq: SERVER_ISN,
    ack: CLIENT_ISN + 1,
    flags: { syn: true, ack: true },
    window: WINDOW,
    mss: 1460,
  }),
  buildTcpPacket({
    id: 'http1-packet-5',
    stepId: 'http1-step-3',
    srcNodeId: 'client',
    dstNodeId: 'server',
    routeNodeIds: CLIENT_TO_SERVER,
    sendMs: 2800,
    arriveMs: 2950,
    infoKey: 'http1.packet.5.info',
    srcMac: CLIENT_MAC,
    dstMac: SERVER_MAC,
    srcIp: CLIENT_IP,
    dstIp: SERVER_IP,
    srcPort: CLIENT_PORT,
    dstPort: SERVER_PORT,
    ipId: 0x5005,
    ttl: 64,
    seq: CLIENT_ISN + 1,
    ack: SERVER_ISN + 1,
    flags: { ack: true },
    window: WINDOW,
  }),
  buildHttpPacket({
    id: 'http1-packet-6',
    stepId: 'http1-step-4',
    srcNodeId: 'client',
    dstNodeId: 'server',
    routeNodeIds: CLIENT_TO_SERVER,
    sendMs: 3100,
    arriveMs: 3600,
    infoKey: 'http1.packet.6.info',
    srcMac: CLIENT_MAC,
    dstMac: SERVER_MAC,
    srcIp: CLIENT_IP,
    dstIp: SERVER_IP,
    srcPort: CLIENT_PORT,
    dstPort: SERVER_PORT,
    ipId: 0x5006,
    ttl: 64,
    seq: CLIENT_ISN + 1,
    ack: SERVER_ISN + 1,
    flags: { psh: true, ack: true },
    window: WINDOW,
    payload: REQUEST,
  }),
  buildHttpPacket({
    id: 'http1-packet-7',
    stepId: 'http1-step-4',
    srcNodeId: 'server',
    dstNodeId: 'client',
    routeNodeIds: SERVER_TO_CLIENT,
    sendMs: 3700,
    arriveMs: 4100,
    infoKey: 'http1.packet.7.info',
    srcMac: SERVER_MAC,
    dstMac: CLIENT_MAC,
    srcIp: SERVER_IP,
    dstIp: CLIENT_IP,
    srcPort: SERVER_PORT,
    dstPort: CLIENT_PORT,
    ipId: 0x5007,
    ttl: 64,
    seq: SERVER_ISN + 1,
    ack: CLIENT_ISN + 1 + REQUEST_LENGTH,
    flags: { psh: true, ack: true },
    window: WINDOW,
    payload: RESPONSE,
  }),
];

const PACKET_ROLES: Record<string, 'control' | 'request' | 'response'> = {
  'http1-packet-1': 'request',
  'http1-packet-2': 'response',
  'http1-packet-3': 'control',
  'http1-packet-4': 'control',
  'http1-packet-5': 'control',
  'http1-packet-6': 'request',
  'http1-packet-7': 'response',
};

for (const packet of packets) {
  const role = PACKET_ROLES[packet.id];
  if (role) packet.role = role;
}

export const HTTP1_PROTOCOL: ProtocolDefinition = {
  id: 'http1',
  group: 'application',
  nameKey: 'http1.name',
  summaryKey: 'http1.summary',
  osiLayer: 7,
  facts: [
    { labelKey: 'http1.fact.rfc.label', value: 'RFC 9110 / 9112' },
    { labelKey: 'http1.fact.transport.label', value: 'TCP/80' },
    { labelKey: 'http1.fact.body.label', valueKey: 'http1.fact.body.value' },
    { labelKey: 'http1.fact.scenario.label', valueKey: 'http1.fact.scenario.value' },
  ],
  scene: {
    nodes: [
      {
        id: 'client',
        labelKey: 'http1.node.client',
        deviceType: 'client',
        address: CLIENT_IP,
        position: { x: 65, y: 215 },
      },
      {
        id: 'router',
        labelKey: 'http1.node.router',
        deviceType: 'router',
        address: ROUTER_IP,
        position: { x: 185, y: 200 },
      },
      {
        id: 'internet',
        labelKey: 'http1.node.internet',
        deviceType: 'cloud',
        position: { x: 315, y: 235 },
      },
      {
        id: 'resolver',
        labelKey: 'http1.node.resolver',
        deviceType: 'dns-server',
        address: RESOLVER_IP,
        labelPosition: 'above',
        position: { x: 405, y: 95 },
      },
      {
        id: 'server',
        labelKey: 'http1.node.server',
        deviceType: 'server',
        address: SERVER_IP,
        labelPosition: 'right',
        position: { x: 505, y: 215 },
      },
    ],
    links: [
      { id: 'http1-link-client-router', fromNodeId: 'client', toNodeId: 'router', kind: 'wired' },
      {
        id: 'http1-link-router-internet',
        fromNodeId: 'router',
        toNodeId: 'internet',
        kind: 'wired',
      },
      {
        id: 'http1-link-internet-resolver',
        fromNodeId: 'internet',
        toNodeId: 'resolver',
        kind: 'logical',
      },
      {
        id: 'http1-link-internet-server',
        fromNodeId: 'internet',
        toNodeId: 'server',
        kind: 'logical',
      },
    ],
  },
  decoderId: 'http1',
  timeline: {
    durationMs: 5000,
    steps,
    packets,
  },
};
