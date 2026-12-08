import { DNS_PROTOCOL } from '../../src/data/dns';
import { TCP_PROTOCOL } from '../../src/data/tcp';
import { deriveTopologyLayout } from '../../src/engines/topology/layout';

describe('topology layout', () => {
  it('keeps desktop positions and viewBox unchanged', () => {
    const layout = deriveTopologyLayout(DNS_PROTOCOL.scene, 'desktop');

    expect(layout.viewBox).toEqual({ width: 660, height: 400 });
    expect(layout.nodes.map((node) => [node.id, node.position])).toEqual(
      DNS_PROTOCOL.scene.nodes.map((node) => [node.id, node.position]),
    );
  });

  it('lays a four-node chain out as a vertical column', () => {
    const layout = deriveTopologyLayout(TCP_PROTOCOL.scene, 'compact');
    const positions = layout.nodes.map((node) => node.position);

    expect(new Set(positions.map((position) => position.x)).size).toBe(1);
    expect(positions.map((position) => position.y)).toEqual(
      [...positions.map((position) => position.y)].sort((a, b) => a - b),
    );
    expect(layout.viewBox.height).toBeGreaterThan(positions.at(-1)!.y + 38);
  });

  it('keeps the DNS hub and places its four roles in a 2x2 grid', () => {
    const layout = deriveTopologyLayout(DNS_PROTOCOL.scene, 'compact');
    const leafIds = ['resolver', 'root', 'tld', 'authoritative'];
    const leaves = layout.nodes.filter((node) => leafIds.includes(node.id));

    expect(leaves).toHaveLength(4);
    expect(new Set(leaves.map((node) => node.position.x)).size).toBe(2);
    expect(new Set(leaves.map((node) => node.position.y)).size).toBe(2);
    expect(new Set(layout.nodes.map((node) => `${node.position.x}:${node.position.y}`)).size).toBe(
      layout.nodes.length,
    );
  });

  it('is deterministic and keeps every node inside the compact viewBox', () => {
    const first = deriveTopologyLayout(DNS_PROTOCOL.scene, 'compact');
    const second = deriveTopologyLayout(DNS_PROTOCOL.scene, 'compact');

    expect(second).toEqual(first);
    for (const node of first.nodes) {
      expect(node.position.x).toBeGreaterThan(40);
      expect(node.position.x).toBeLessThan(first.viewBox.width - 40);
      expect(node.position.y).toBeGreaterThan(0);
      expect(node.position.y + 38).toBeLessThan(first.viewBox.height);
      expect(node.labelPosition).toBe('below');
    }
  });
});
