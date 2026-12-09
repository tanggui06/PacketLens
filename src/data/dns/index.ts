import type { DnsMessage, DnsRecord } from './build';
import { buildPacket, flags } from './build';
import type { ProtocolDefinition, Step } from '../../domain/types';

export { DNS_GOLDEN_FIXTURES } from './golden';

const QNAME = 'www.example.com';
const QUESTION = { name: QNAME, type: 1, qclass: 1 };

const CLIENT_MAC = '02:00:5e:00:53:0a';
const RESOLVER_MAC = '02:00:5e:00:53:35';
const ROOT_MAC = '02:00:5e:00:53:01';
const TLD_MAC = '02:00:5e:00:53:02';
const AUTH_MAC = '02:00:5e:00:53:03';

const CLIENT_IP = '192.168.1.10';
const ROUTER_IP = '192.168.1.1';
const RESOLVER_IP = '8.8.8.8';
const ROOT_IP = '198.41.0.4';
const TLD_IP = '192.5.6.30';
const AUTH_IP = '198.51.100.53';

function query(id: number, rd: number): DnsMessage {
  return {
    id,
    flags: flags({ rd }),
    questions: [QUESTION],
    answers: [],
    authorities: [],
    additionals: [],
  };
}

const ROOT_REFERRAL: DnsMessage = {
  id: 0x6b1f,
  flags: flags({ qr: 1, rd: 1, ra: 1 }),
  questions: [QUESTION],
  answers: [],
  authorities: [
    {
      name: 'com.',
      type: 2,
      rclass: 1,
      ttl: 172800,
      rdata: { kind: 'NS', name: 'a.gtld-servers.net.' },
    },
  ],
  additionals: [
    {
      name: 'a.gtld-servers.net.',
      type: 1,
      rclass: 1,
      ttl: 172800,
      rdata: { kind: 'A', address: '192.5.6.30' },
    },
  ],
};

const TLD_REFERRAL: DnsMessage = {
  id: 0x2c7d,
  flags: flags({ qr: 1, rd: 1, ra: 1 }),
  questions: [QUESTION],
  answers: [],
  authorities: [
    {
      name: 'example.com.',
      type: 2,
      rclass: 1,
      ttl: 172800,
      rdata: { kind: 'NS', name: 'ns1.example.com.' },
    },
  ],
  additionals: [
    {
      name: 'ns1.example.com.',
      type: 1,
      rclass: 1,
      ttl: 172800,
      rdata: { kind: 'A', address: '198.51.100.53' },
    },
  ],
};

const ANSWER: DnsRecord = {
  name: `${QNAME}.`,
  type: 1,
  rclass: 1,
  ttl: 300,
  rdata: { kind: 'A', address: '203.0.113.10' },
};

const AUTHORITATIVE_ANSWER: DnsMessage = {
  id: 0x4f2a,
  flags: flags({ qr: 1, aa: 1, rd: 1, ra: 1 }),
  questions: [QUESTION],
  answers: [ANSWER],
  authorities: [],
  additionals: [],
};

const RECURSIVE_ANSWER: DnsMessage = {
  id: 0x9a3e,
  flags: flags({ qr: 1, rd: 1, ra: 1 }),
  questions: [QUESTION],
  answers: [ANSWER],
  authorities: [],
  additionals: [],
};

const steps: Step[] = [
  {
    id: 'dns-step-1',
    index: 0,
    titleKey: 'dns.step.resolver.title',
    subtitleKey: 'dns.step.resolver.subtitle',
    descriptionKey: 'dns.step.resolver.description',
    startMs: 0,
    endMs: 600,
  },
  {
    id: 'dns-step-2',
    index: 1,
    titleKey: 'dns.step.root.title',
    subtitleKey: 'dns.step.root.subtitle',
    descriptionKey: 'dns.step.root.description',
    startMs: 600,
    endMs: 1100,
  },
  {
    id: 'dns-step-3',
    index: 2,
    titleKey: 'dns.step.tld.title',
    subtitleKey: 'dns.step.tld.subtitle',
    descriptionKey: 'dns.step.tld.description',
    startMs: 1100,
    endMs: 2100,
  },
  {
    id: 'dns-step-4',
    index: 3,
    titleKey: 'dns.step.authoritative.title',
    subtitleKey: 'dns.step.authoritative.subtitle',
    descriptionKey: 'dns.step.authoritative.description',
    startMs: 2100,
    endMs: 4100,
  },
  {
    id: 'dns-step-5',
    index: 4,
    titleKey: 'dns.step.answer.title',
    subtitleKey: 'dns.step.answer.subtitle',
    descriptionKey: 'dns.step.answer.description',
    startMs: 4100,
    endMs: 5000,
  },
];

const packets = [
  buildPacket({
    id: 'dns-packet-1',
    stepId: 'dns-step-1',
    srcNodeId: 'client',
    dstNodeId: 'resolver',
    sendMs: 0,
    arriveMs: 600,
    infoKey: 'dns.packet.1.info',
    srcMac: CLIENT_MAC,
    dstMac: RESOLVER_MAC,
    srcIp: CLIENT_IP,
    dstIp: RESOLVER_IP,
    srcPort: 54871,
    dstPort: 53,
    ipId: 0x7c2b,
    ttl: 128,
    dns: query(0x9a3e, 1),
  }),
  buildPacket({
    id: 'dns-packet-2',
    stepId: 'dns-step-2',
    srcNodeId: 'resolver',
    dstNodeId: 'root',
    sendMs: 600,
    arriveMs: 850,
    infoKey: 'dns.packet.2.info',
    srcMac: RESOLVER_MAC,
    dstMac: ROOT_MAC,
    srcIp: RESOLVER_IP,
    dstIp: ROOT_IP,
    srcPort: 54872,
    dstPort: 53,
    ipId: 0x7c2c,
    ttl: 128,
    dns: query(0x6b1f, 0),
  }),
  buildPacket({
    id: 'dns-packet-3',
    stepId: 'dns-step-2',
    srcNodeId: 'root',
    dstNodeId: 'resolver',
    sendMs: 850,
    arriveMs: 1100,
    infoKey: 'dns.packet.3.info',
    srcMac: ROOT_MAC,
    dstMac: RESOLVER_MAC,
    srcIp: ROOT_IP,
    dstIp: RESOLVER_IP,
    srcPort: 53,
    dstPort: 54872,
    ipId: 0x7c2d,
    ttl: 64,
    dns: ROOT_REFERRAL,
  }),
  buildPacket({
    id: 'dns-packet-4',
    stepId: 'dns-step-3',
    srcNodeId: 'resolver',
    dstNodeId: 'tld',
    sendMs: 1100,
    arriveMs: 1600,
    infoKey: 'dns.packet.4.info',
    srcMac: RESOLVER_MAC,
    dstMac: TLD_MAC,
    srcIp: RESOLVER_IP,
    dstIp: TLD_IP,
    srcPort: 54872,
    dstPort: 53,
    ipId: 0x7c2e,
    ttl: 128,
    dns: query(0x2c7d, 0),
  }),
  buildPacket({
    id: 'dns-packet-5',
    stepId: 'dns-step-3',
    srcNodeId: 'tld',
    dstNodeId: 'resolver',
    sendMs: 1600,
    arriveMs: 2100,
    infoKey: 'dns.packet.5.info',
    srcMac: TLD_MAC,
    dstMac: RESOLVER_MAC,
    srcIp: TLD_IP,
    dstIp: RESOLVER_IP,
    srcPort: 53,
    dstPort: 54872,
    ipId: 0x7c2f,
    ttl: 64,
    dns: TLD_REFERRAL,
  }),
  buildPacket({
    id: 'dns-packet-6',
    stepId: 'dns-step-4',
    srcNodeId: 'resolver',
    dstNodeId: 'authoritative',
    sendMs: 2100,
    arriveMs: 3100,
    infoKey: 'dns.packet.6.info',
    srcMac: RESOLVER_MAC,
    dstMac: AUTH_MAC,
    srcIp: RESOLVER_IP,
    dstIp: AUTH_IP,
    srcPort: 54872,
    dstPort: 53,
    ipId: 0x7c30,
    ttl: 128,
    dns: query(0x4f2a, 0),
  }),
  buildPacket({
    id: 'dns-packet-7',
    stepId: 'dns-step-4',
    srcNodeId: 'authoritative',
    dstNodeId: 'resolver',
    sendMs: 3100,
    arriveMs: 4050,
    infoKey: 'dns.packet.7.info',
    srcMac: AUTH_MAC,
    dstMac: RESOLVER_MAC,
    srcIp: AUTH_IP,
    dstIp: RESOLVER_IP,
    srcPort: 53,
    dstPort: 54872,
    ipId: 0x7c31,
    ttl: 64,
    dns: AUTHORITATIVE_ANSWER,
  }),
  buildPacket({
    id: 'dns-packet-8',
    stepId: 'dns-step-5',
    srcNodeId: 'resolver',
    dstNodeId: 'client',
    sendMs: 4100,
    arriveMs: 4600,
    infoKey: 'dns.packet.8.info',
    srcMac: RESOLVER_MAC,
    dstMac: CLIENT_MAC,
    srcIp: RESOLVER_IP,
    dstIp: CLIENT_IP,
    srcPort: 53,
    dstPort: 54871,
    ipId: 0x7c32,
    ttl: 64,
    dns: RECURSIVE_ANSWER,
  }),
];

const ROUTES: Record<string, string[]> = {
  'dns-packet-1': ['client', 'router', 'internet', 'resolver'],
  'dns-packet-2': ['resolver', 'internet', 'root'],
  'dns-packet-3': ['root', 'internet', 'resolver'],
  'dns-packet-4': ['resolver', 'internet', 'tld'],
  'dns-packet-5': ['tld', 'internet', 'resolver'],
  'dns-packet-6': ['resolver', 'internet', 'authoritative'],
  'dns-packet-7': ['authoritative', 'internet', 'resolver'],
  'dns-packet-8': ['resolver', 'internet', 'router', 'client'],
};

for (const packet of packets) {
  packet.routeNodeIds = ROUTES[packet.id];
}

const PACKET_ROLES: Record<string, 'control' | 'request' | 'response'> = {
  'dns-packet-1': 'request',
  'dns-packet-2': 'request',
  'dns-packet-3': 'response',
  'dns-packet-4': 'request',
  'dns-packet-5': 'response',
  'dns-packet-6': 'request',
  'dns-packet-7': 'response',
  'dns-packet-8': 'response',
};

for (const packet of packets) {
  const role = PACKET_ROLES[packet.id];
  if (role) packet.role = role;
}

export const DNS_PROTOCOL: ProtocolDefinition = {
  id: 'dns',
  group: 'application',
  nameKey: 'dns.name',
  summaryKey: 'dns.summary',
  osiLayer: 7,
  facts: [
    { labelKey: 'dns.fact.rfc.label', value: 'RFC 1034 / 1035' },
    { labelKey: 'dns.fact.transport.label', value: 'UDP/53' },
    {
      labelKey: 'dns.fact.scenario.label',
      valueKey: 'dns.fact.scenario.value',
    },
    { labelKey: 'dns.fact.record.label', value: 'A' },
  ],
  scene: {
    nodes: [
      {
        id: 'client',
        labelKey: 'dns.node.client',
        deviceType: 'client',
        address: CLIENT_IP,
        position: { x: 65, y: 215 },
      },
      {
        id: 'router',
        labelKey: 'dns.node.router',
        deviceType: 'router',
        address: ROUTER_IP,
        position: { x: 185, y: 200 },
      },
      {
        id: 'internet',
        labelKey: 'dns.node.internet',
        deviceType: 'cloud',
        position: { x: 315, y: 235 },
      },
      {
        id: 'resolver',
        labelKey: 'dns.node.resolver',
        deviceType: 'dns-server',
        address: RESOLVER_IP,
        labelPosition: 'above',
        position: { x: 405, y: 95 },
      },
      {
        id: 'root',
        labelKey: 'dns.node.root',
        deviceType: 'dns-server',
        address: ROOT_IP,
        labelPosition: 'right',
        position: { x: 505, y: 115 },
      },
      {
        id: 'tld',
        labelKey: 'dns.node.tld',
        deviceType: 'dns-server',
        address: TLD_IP,
        labelPosition: 'right',
        position: { x: 505, y: 215 },
      },
      {
        id: 'authoritative',
        labelKey: 'dns.node.authoritative',
        deviceType: 'dns-server',
        address: AUTH_IP,
        labelPosition: 'right',
        position: { x: 505, y: 315 },
      },
    ],
    links: [
      { id: 'link-client-router', fromNodeId: 'client', toNodeId: 'router', kind: 'wired' },
      { id: 'link-router-internet', fromNodeId: 'router', toNodeId: 'internet', kind: 'wired' },
      {
        id: 'link-internet-resolver',
        fromNodeId: 'internet',
        toNodeId: 'resolver',
        kind: 'logical',
      },
      { id: 'link-internet-root', fromNodeId: 'internet', toNodeId: 'root', kind: 'logical' },
      { id: 'link-internet-tld', fromNodeId: 'internet', toNodeId: 'tld', kind: 'logical' },
      {
        id: 'link-internet-authoritative',
        fromNodeId: 'internet',
        toNodeId: 'authoritative',
        kind: 'logical',
      },
    ],
  },
  decoderId: 'dns',
  timeline: {
    durationMs: 5000,
    steps,
    packets,
  },
};
