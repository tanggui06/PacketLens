import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DNS_PROTOCOL } from '../src/data/dns/index';
import { validateDnsGolden } from '../src/data/dns/golden';
import { HTTP1_PROTOCOL } from '../src/data/http1/index';
import { validateHttp1Golden } from '../src/data/http1/golden';
import { HTTP2_PROTOCOL } from '../src/data/http2/index';
import { validateHttp2Golden } from '../src/data/http2/golden';
import { HTTP3_PROTOCOL } from '../src/data/http3/index';
import { validateHttp3Golden } from '../src/data/http3/golden';
import { TCP_PROTOCOL } from '../src/data/tcp/index';
import { validateTcpGolden } from '../src/data/tcp/golden';
import { TLS_PROTOCOL } from '../src/data/tls/index';
import { validateTlsGolden } from '../src/data/tls/golden';
import { PROTOCOLS } from '../src/data/registry';
import { ProtocolDefinitionSchema } from '../src/domain/schemas/protocol';
import { collectTranslationKeys, validateProtocol } from '../src/domain/validate';

type TranslationTree = Record<string, unknown>;

function flattenKeys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) {
    return [prefix];
  }

  return Object.entries(value).flatMap(([key, child]) => {
    const nextPrefix = prefix ? `${prefix}.${key}` : key;
    return flattenKeys(child, nextPrefix);
  });
}

function readTranslations(fileName: string): TranslationTree {
  const path = resolve('src/i18n/locales', fileName);
  return JSON.parse(readFileSync(path, 'utf8')) as TranslationTree;
}

const zhKeys = new Set(flattenKeys(readTranslations('zh.json')));
const enKeys = new Set(flattenKeys(readTranslations('en.json')));
const issues: string[] = [];

if (PROTOCOLS.length === 0) {
  issues.push('V-00: no protocols registered');
}

for (const protocol of PROTOCOLS) {
  const parsed = ProtocolDefinitionSchema.safeParse(protocol);
  if (!parsed.success) {
    issues.push(`SCHEMA: ${protocol.id} failed Zod validation`);
    for (const issue of parsed.error.issues) {
      issues.push(`SCHEMA: ${protocol.id} ${issue.path.join('.')}: ${issue.message}`);
    }
  }

  issues.push(...validateProtocol(protocol).map((issue) => `${protocol.id} ${issue}`));

  for (const key of collectTranslationKeys(protocol)) {
    if (!zhKeys.has(key)) issues.push(`V-11: zh.json is missing ${key}`);
    if (!enKeys.has(key)) issues.push(`V-11: en.json is missing ${key}`);
  }
}

if (PROTOCOLS.includes(DNS_PROTOCOL)) {
  issues.push(...validateDnsGolden(DNS_PROTOCOL));
}

if (PROTOCOLS.includes(TCP_PROTOCOL)) {
  issues.push(...validateTcpGolden(TCP_PROTOCOL));
}

if (PROTOCOLS.includes(TLS_PROTOCOL)) {
  issues.push(...validateTlsGolden(TLS_PROTOCOL));
}

if (PROTOCOLS.includes(HTTP1_PROTOCOL)) {
  issues.push(...validateHttp1Golden(HTTP1_PROTOCOL));
}

if (PROTOCOLS.includes(HTTP2_PROTOCOL)) {
  issues.push(...validateHttp2Golden(HTTP2_PROTOCOL));
}

if (PROTOCOLS.includes(HTTP3_PROTOCOL)) {
  issues.push(...validateHttp3Golden(HTTP3_PROTOCOL));
}

if (issues.length > 0) {
  console.error(`validate:data failed with ${issues.length} issue(s):`);
  for (const issue of issues) console.error(`- ${issue}`);
  process.exit(1);
}

console.log(
  `validate:data — ${PROTOCOLS.length} protocol(s), ${zhKeys.size} zh keys, ${enKeys.size} en keys; all checks passed.`,
);
