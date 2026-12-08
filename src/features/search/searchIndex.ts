import { PROTOCOLS } from '../../data/registry';
import type { Field } from '../../domain/types';

export type SearchKind = 'protocol' | 'step' | 'field';

export interface SearchEntry {
  id: string;
  kind: SearchKind;
  title: string;
  context: string;
  keywords: string[];
  href: string;
}

type Translate = (key: string) => string;

const KIND_ORDER: SearchKind[] = ['protocol', 'step', 'field'];
const LIMITS: Record<SearchKind, number> = { protocol: 6, step: 8, field: 12 };

function flattenFields(fields: Field[]): Field[] {
  return fields.flatMap((field) => [
    field,
    ...(field.children ? flattenFields(field.children) : []),
  ]);
}

export function buildSearchEntries(t: Translate, zh: Translate, en: Translate): SearchEntry[] {
  const entries: SearchEntry[] = [];

  for (const protocol of PROTOCOLS) {
    const protocolName = t(protocol.nameKey);
    entries.push({
      id: `protocol:${protocol.id}`,
      kind: 'protocol',
      title: protocolName,
      context: t(protocol.summaryKey),
      keywords: [
        protocol.id,
        protocol.group,
        protocolName,
        zh(protocol.nameKey),
        en(protocol.nameKey),
        zh(protocol.summaryKey),
        en(protocol.summaryKey),
      ],
      href: `/protocol/${protocol.id}`,
    });

    const stepById = new Map(protocol.timeline.steps.map((step) => [step.id, step]));
    for (const step of protocol.timeline.steps) {
      const title = t(step.titleKey);
      const subtitle = step.subtitleKey ? t(step.subtitleKey) : '';
      entries.push({
        id: `step:${protocol.id}:${step.index}`,
        kind: 'step',
        title,
        context: `${protocolName} · ${subtitle}`,
        keywords: [
          protocol.id,
          protocolName,
          title,
          subtitle,
          t(step.descriptionKey),
          zh(step.titleKey),
          en(step.titleKey),
          zh(step.descriptionKey),
          en(step.descriptionKey),
        ],
        href: `/protocol/${protocol.id}/step/${step.index + 1}`,
      });
    }

    const seenFields = new Set<string>();
    for (const packet of protocol.timeline.packets) {
      const step = stepById.get(packet.stepId);
      if (!step) continue;

      for (const layer of packet.layers) {
        for (const field of flattenFields(layer.fields)) {
          const dedupeKey = `${protocol.id}|${field.nameKey}`;
          if (seenFields.has(dedupeKey)) continue;
          seenFields.add(dedupeKey);

          const title = t(field.nameKey);
          entries.push({
            id: `field:${field.id}`,
            kind: 'field',
            title,
            context: `${protocolName} · ${t(step.titleKey)} · ${layer.protocol}`,
            keywords: [
              field.id,
              layer.protocol,
              protocol.id,
              protocolName,
              title,
              t(field.descriptionKey),
              zh(field.nameKey),
              en(field.nameKey),
              zh(field.descriptionKey),
              en(field.descriptionKey),
            ],
            href: `/protocol/${protocol.id}/step/${step.index + 1}?packet=${encodeURIComponent(
              packet.id,
            )}&field=${encodeURIComponent(field.id)}`,
          });
        }
      }
    }
  }

  return entries;
}

export function searchEntries(entries: SearchEntry[], query: string): SearchEntry[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return entries.filter((entry) => entry.kind === 'protocol');
  }

  const scored = entries
    .map((entry) => {
      const title = entry.title.toLowerCase();
      let score = 0;
      if (title === normalized) score = 4;
      else if (title.startsWith(normalized)) score = 3;
      else if (title.includes(normalized)) score = 2;
      else if (entry.keywords.some((keyword) => keyword.toLowerCase().includes(normalized))) {
        score = 1;
      }
      return { entry, score };
    })
    .filter(({ score }) => score > 0);

  return KIND_ORDER.flatMap((kind) =>
    scored
      .filter(({ entry }) => entry.kind === kind)
      .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
      .slice(0, LIMITS[kind])
      .map(({ entry }) => entry),
  );
}

export { KIND_ORDER };
