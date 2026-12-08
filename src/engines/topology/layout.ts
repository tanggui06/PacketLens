import type { Scene, SceneNode } from '../../domain/types';

export type TopologyLayoutMode = 'desktop' | 'compact';

export interface TopologyLayout {
  mode: TopologyLayoutMode;
  viewBox: { width: number; height: number };
  nodes: SceneNode[];
}

const DESKTOP_VIEWBOX = { width: 660, height: 400 };
const COMPACT_WIDTH = 360;
const COMPACT_TOP = 82;
const ROW_GAP = 126;
const COLUMN_GAP = 140;
const COMPACT_BOTTOM_PADDING = 68;

function levelsFromScene(scene: Scene): SceneNode[][] {
  const nodeById = new Map(scene.nodes.map((node) => [node.id, node]));
  const neighbors = new Map<string, string[]>();
  for (const node of scene.nodes) neighbors.set(node.id, []);
  for (const link of scene.links) {
    neighbors.get(link.fromNodeId)?.push(link.toNodeId);
    neighbors.get(link.toNodeId)?.push(link.fromNodeId);
  }

  const incoming = new Set(scene.links.map((link) => link.toNodeId));
  const root = scene.nodes.find((node) => !incoming.has(node.id)) ?? scene.nodes[0];
  if (!root) return [];

  const depth = new Map<string, number>([[root.id, 0]]);
  const queue = [root.id];
  while (queue.length > 0) {
    const id = queue.shift()!;
    for (const neighbor of neighbors.get(id) ?? []) {
      if (depth.has(neighbor)) continue;
      depth.set(neighbor, (depth.get(id) ?? 0) + 1);
      queue.push(neighbor);
    }
  }

  const unvisited = scene.nodes.filter((node) => !depth.has(node.id));
  const levels: SceneNode[][] = [];
  for (const [id, level] of depth) {
    const node = nodeById.get(id);
    if (!node) continue;
    (levels[level] ??= []).push(node);
  }
  if (unvisited.length > 0) {
    levels.push(unvisited);
  }

  for (const level of levels) {
    if (!level) continue;
    level.sort(
      (a, b) =>
        a.position.x - b.position.x || a.position.y - b.position.y || a.id.localeCompare(b.id),
    );
  }
  return levels;
}

function compactNodes(scene: Scene): { nodes: SceneNode[]; height: number } {
  const levels = levelsFromScene(scene);
  const placed: SceneNode[] = [];
  let levelTop = COMPACT_TOP;

  for (const level of levels) {
    if (!level) continue;
    const rows = Math.ceil(level.length / 2);
    const columns = level.length > 1 ? 2 : 1;

    level.forEach((node, index) => {
      const row = Math.floor(index / 2);
      const column = index % 2;
      placed.push({
        ...node,
        labelPosition: 'below',
        position: {
          x:
            columns === 1
              ? COMPACT_WIDTH / 2
              : COMPACT_WIDTH / 2 + (column === 0 ? -COLUMN_GAP / 2 : COLUMN_GAP / 2),
          y: levelTop + row * ROW_GAP,
        },
      });
    });

    levelTop += rows * ROW_GAP;
  }

  const last = placed.reduce((max, node) => Math.max(max, node.position.y), COMPACT_TOP);
  return { nodes: placed, height: last + COMPACT_BOTTOM_PADDING };
}

export function deriveTopologyLayout(scene: Scene, mode: TopologyLayoutMode): TopologyLayout {
  if (mode === 'desktop') {
    return {
      mode,
      viewBox: { ...DESKTOP_VIEWBOX },
      nodes: scene.nodes.map((node) => ({ ...node, position: { ...node.position } })),
    };
  }

  const { nodes, height } = compactNodes(scene);
  return {
    mode,
    viewBox: { width: COMPACT_WIDTH, height },
    nodes,
  };
}
