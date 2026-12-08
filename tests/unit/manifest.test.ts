import { PROTOCOL_SUMMARIES } from '../../src/data/manifest';
import { PROTOCOLS } from '../../src/data/registry';

describe('protocol manifest', () => {
  it('stays in sync with the full registry', () => {
    expect(PROTOCOL_SUMMARIES).toEqual(
      PROTOCOLS.map(({ id, nameKey, group }) => ({ id, nameKey, group })),
    );
  });
});
