import type { Field, Layer, ProtocolDefinition, Step } from './types';

function addIssue(issues: string[], code: string, message: string): void {
  issues.push(`${code}: ${message}`);
}

function walkFields(layer: Layer, fields: Field[], visit: (field: Field) => void): void {
  for (const field of fields) {
    visit(field);
    if (field.children?.length) {
      walkFields(layer, field.children, visit);
    }
  }
}

function validateFieldsForLayer(layer: Layer, issues: string[]): void {
  const layerStart = layer.startByte * 8;
  const layerEnd = layer.endByte * 8;

  walkFields(layer, layer.fields, (field) => {
    const start = layerStart + field.bitOffset;
    const end = start + field.bitLength;

    if (field.bitOffset < 0 || field.bitLength <= 0) {
      addIssue(issues, 'V-07', `Field ${field.id} has an invalid bit range`);
    }
    if (start < layerStart || end > layerEnd) {
      addIssue(issues, 'V-07', `Field ${field.id} escapes layer ${layer.id}`);
    }
    if (!field.specRef.trim()) {
      addIssue(issues, 'V-08', `Field ${field.id} has no specRef`);
    }
    if (!field.display.trim()) {
      addIssue(issues, 'V-09', `Field ${field.id} has an empty display value`);
    }
  });

  const validateSiblings = (fields: Field[], parentId?: string) => {
    const sorted = [...fields].sort((a, b) => a.bitOffset - b.bitOffset);
    for (let index = 1; index < sorted.length; index += 1) {
      const previous = sorted[index - 1];
      const current = sorted[index];
      if (previous.bitOffset + previous.bitLength > current.bitOffset) {
        addIssue(
          issues,
          'V-07',
          `Sibling fields ${previous.id} and ${current.id} overlap${parentId ? ` in ${parentId}` : ''}`,
        );
      }
    }
    for (const field of fields) {
      if (field.children?.length) {
        const parentEnd = field.bitOffset + field.bitLength;
        for (const child of field.children) {
          if (child.bitOffset < field.bitOffset || child.bitOffset + child.bitLength > parentEnd) {
            addIssue(issues, 'V-07', `Child ${child.id} escapes parent ${field.id}`);
          }
        }
        validateSiblings(field.children, field.id);
      }
    }
  };

  validateSiblings(layer.fields);
}

function validateSteps(steps: Step[], durationMs: number, issues: string[]): void {
  if (steps.length === 0) {
    addIssue(issues, 'V-02', 'Timeline has no steps');
    return;
  }

  const sorted = [...steps].sort((a, b) => a.startMs - b.startMs);
  if (sorted[0]?.startMs !== 0) {
    addIssue(issues, 'V-02', 'The first step must start at 0ms');
  }

  sorted.forEach((step, index) => {
    if (step.index !== index) {
      addIssue(issues, 'V-02', `Step ${step.id} has index ${step.index}, expected ${index}`);
    }
    if (step.endMs <= step.startMs) {
      addIssue(issues, 'V-02', `Step ${step.id} has an empty or reversed interval`);
    }
    const next = sorted[index + 1];
    if (next && step.endMs !== next.startMs) {
      addIssue(issues, 'V-02', `Gap or overlap between ${step.id} and ${next.id}`);
    }
  });

  if (sorted.at(-1)?.endMs !== durationMs) {
    addIssue(issues, 'V-02', 'The last step must end at durationMs');
  }
}

export function collectTranslationKeys(protocol: ProtocolDefinition): string[] {
  const keys = new Set<string>();
  const add = (key: string | undefined) => {
    if (key) keys.add(key);
  };

  add(protocol.nameKey);
  add(protocol.summaryKey);
  for (const fact of protocol.facts) {
    add(fact.labelKey);
    add(fact.valueKey);
  }
  for (const node of protocol.scene.nodes) add(node.labelKey);
  for (const step of protocol.timeline.steps) {
    add(step.titleKey);
    add(step.subtitleKey);
    add(step.descriptionKey);
    for (const note of step.notes ?? []) add(note.textKey);
  }
  for (const packet of protocol.timeline.packets) add(packet.infoKey);
  for (const packet of protocol.timeline.packets) {
    for (const layer of packet.layers) {
      for (const field of layer.fields) {
        const visit = (item: Field) => {
          add(item.nameKey);
          add(item.descriptionKey);
          for (const child of item.children ?? []) visit(child);
        };
        visit(field);
      }
    }
  }

  return [...keys].sort();
}

export function validateProtocol(protocol: ProtocolDefinition): string[] {
  const issues: string[] = [];
  const idSet = new Set<string>();
  const addId = (id: string) => {
    if (idSet.has(id)) addIssue(issues, 'V-01', `Duplicate id ${id}`);
    idSet.add(id);
  };

  addId(protocol.id);
  for (const node of protocol.scene.nodes) addId(node.id);
  for (const link of protocol.scene.links) addId(link.id);
  for (const step of protocol.timeline.steps) addId(step.id);
  for (const packet of protocol.timeline.packets) addId(packet.id);
  for (const packet of protocol.timeline.packets) {
    for (const layer of packet.layers) {
      addId(layer.id);
      walkFields(layer, layer.fields, (field) => addId(field.id));
    }
  }

  for (const fact of protocol.facts) {
    const hasValue = fact.value !== undefined;
    const hasValueKey = fact.valueKey !== undefined;
    if (hasValue === hasValueKey) {
      addIssue(issues, 'V-14', `Fact ${fact.labelKey} needs exactly one of value or valueKey`);
    }
  }

  validateSteps(protocol.timeline.steps, protocol.timeline.durationMs, issues);

  const nodeIds = new Set(protocol.scene.nodes.map((node) => node.id));
  const linkPairs = new Set(
    protocol.scene.links.map((link) => [link.fromNodeId, link.toNodeId].sort().join('|')),
  );
  const stepIndices = new Set(protocol.timeline.steps.map((step) => step.index));
  const stepById = new Map(protocol.timeline.steps.map((step) => [step.id, step]));

  for (const node of protocol.scene.nodes) {
    for (const stepIndex of node.visibleDuringSteps ?? []) {
      if (!stepIndices.has(stepIndex)) {
        addIssue(issues, 'V-10', `Node ${node.id} references missing step ${stepIndex}`);
      }
    }
  }

  for (const link of protocol.scene.links) {
    if (!nodeIds.has(link.fromNodeId) || !nodeIds.has(link.toNodeId)) {
      addIssue(issues, 'V-10', `Link ${link.id} references a missing node`);
    }
  }

  for (const step of protocol.timeline.steps) {
    for (const note of step.notes ?? []) {
      if (note.atMs < step.startMs || note.atMs > step.endMs) {
        addIssue(issues, 'V-13', `Note ${note.textKey} is outside ${step.id}`);
      }
      if (note.nodeId && !nodeIds.has(note.nodeId)) {
        addIssue(issues, 'V-10', `Note ${note.textKey} references a missing node`);
      }
    }
  }

  const packetIds = new Set(protocol.timeline.packets.map((packet) => packet.id));

  for (const packet of protocol.timeline.packets) {
    const step = stepById.get(packet.stepId);
    if (!step) {
      addIssue(issues, 'V-03', `Packet ${packet.id} references missing step ${packet.stepId}`);
      continue;
    }
    if (packet.retransmissionOf) {
      if (!packetIds.has(packet.retransmissionOf)) {
        addIssue(
          issues,
          'V-10',
          `Packet ${packet.id} retransmits missing packet ${packet.retransmissionOf}`,
        );
      }
      if (packet.retransmissionOf === packet.id) {
        addIssue(issues, 'V-10', `Packet ${packet.id} cannot retransmit itself`);
      }
    }
    if (!nodeIds.has(packet.srcNodeId) || !nodeIds.has(packet.dstNodeId)) {
      addIssue(issues, 'V-10', `Packet ${packet.id} references a missing node`);
    }
    if (packet.routeNodeIds) {
      const route = packet.routeNodeIds;
      if (route[0] !== packet.srcNodeId || route.at(-1) !== packet.dstNodeId) {
        addIssue(issues, 'V-10', `Packet ${packet.id} route endpoints do not match src/dst`);
      }
      for (const nodeId of route) {
        if (!nodeIds.has(nodeId)) {
          addIssue(issues, 'V-10', `Packet ${packet.id} route references missing node ${nodeId}`);
        }
      }
      for (let index = 0; index < route.length - 1; index += 1) {
        const pair = [route[index], route[index + 1]].sort().join('|');
        if (!linkPairs.has(pair)) {
          addIssue(
            issues,
            'V-10',
            `Packet ${packet.id} route has no link between ${route[index]} and ${route[index + 1]}`,
          );
        }
      }
    }
    if (
      packet.sendMs < step.startMs ||
      packet.arriveMs > step.endMs ||
      packet.sendMs > packet.arriveMs
    ) {
      addIssue(issues, 'V-04', `Packet ${packet.id} has invalid time for ${step.id}`);
    }
    if (packet.arriveMs > protocol.timeline.durationMs) {
      addIssue(issues, 'V-04', `Packet ${packet.id} arrives after durationMs`);
    }
    if (packet.bytes.some((byte) => !Number.isInteger(byte) || byte < 0 || byte > 255)) {
      addIssue(issues, 'V-05', `Packet ${packet.id} has an invalid byte`);
    }

    const lastLayer = packet.layers.at(-1);
    if (lastLayer && lastLayer.endByte !== packet.bytes.length) {
      addIssue(issues, 'V-05', `Packet ${packet.id} byte length does not match its last layer`);
    }

    packet.layers.forEach((layer, index) => {
      if (index === 0 && layer.startByte !== 0) {
        addIssue(issues, 'V-06', `Packet ${packet.id} first layer must start at byte 0`);
      }
      if (layer.endByte <= layer.startByte) {
        addIssue(issues, 'V-06', `Layer ${layer.id} has an invalid byte range`);
      }
      const next = packet.layers[index + 1];
      if (next && layer.endByte !== next.startByte) {
        addIssue(issues, 'V-06', `Gap or overlap between ${layer.id} and ${next.id}`);
      }
      if (layer.opaque && layer.fields.length > 0) {
        addIssue(issues, 'V-08', `Opaque layer ${layer.id} must not fabricate fields`);
      }
      validateFieldsForLayer(layer, issues);
    });
  }

  return issues;
}
