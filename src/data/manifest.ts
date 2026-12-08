export interface ProtocolSummary {
  id: string;
  nameKey: string;
  group: string;
}

/** Lightweight metadata that keeps the home route out of the full protocol-data chunk. */
export const PROTOCOL_SUMMARIES: ProtocolSummary[] = [
  { id: 'dns', nameKey: 'dns.name', group: 'application' },
  { id: 'http1', nameKey: 'http1.name', group: 'application' },
  { id: 'http2', nameKey: 'http2.name', group: 'application' },
  { id: 'http3', nameKey: 'http3.name', group: 'application' },
  { id: 'tcp', nameKey: 'tcp.name', group: 'transport' },
  { id: 'tls', nameKey: 'tls.name', group: 'security' },
];
