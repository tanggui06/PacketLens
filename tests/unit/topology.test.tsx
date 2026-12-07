import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { DNS_PROTOCOL } from '../../src/data/dns';
import type { Packet } from '../../src/domain/types';
import { TopologyView } from '../../src/features/topology-view/TopologyView';
import { i18n } from '../../src/i18n';

interface InFlightPacket {
  packet: Packet;
  progress: number;
}

function renderTopology(
  currentPacket: Packet | null = null,
  inFlight: InFlightPacket[] = [],
  timeMs = 0,
) {
  return render(
    <I18nextProvider i18n={i18n}>
      <TopologyView
        protocol={DNS_PROTOCOL}
        currentPacket={currentPacket}
        inFlight={inFlight}
        timeMs={timeMs}
      />
    </I18nextProvider>,
  );
}

describe('TopologyView', () => {
  it('renders every scene node and link', () => {
    renderTopology();

    expect(screen.getAllByTestId('topology-node')).toHaveLength(DNS_PROTOCOL.scene.nodes.length);
    expect(screen.getAllByTestId('topology-link')).toHaveLength(DNS_PROTOCOL.scene.links.length);

    for (const link of screen.getAllByTestId('topology-link')) {
      expect(link.querySelectorAll('line')).toHaveLength(2);
      expect(link.querySelectorAll('polygon')).toHaveLength(2);
    }
  });

  it('bounces the destination node when a packet arrives', () => {
    const { rerender } = renderTopology(null, [], 0);

    rerender(
      <I18nextProvider i18n={i18n}>
        <TopologyView protocol={DNS_PROTOCOL} currentPacket={null} inFlight={[]} timeMs={12} />
      </I18nextProvider>,
    );

    expect(document.querySelector('[data-node-id="resolver"] [data-bounce]')).toHaveAttribute(
      'data-bounce',
      'resolver',
    );
  });

  it('marks the current packet endpoints and active link', () => {
    const packet = DNS_PROTOCOL.timeline.packets.at(-1)!;
    renderTopology(packet);

    expect(document.querySelector('[data-node-id="client"]')).toHaveAttribute(
      'data-state',
      'current',
    );
    expect(document.querySelector('[data-node-id="resolver"]')).toHaveAttribute(
      'data-state',
      'current',
    );
    expect(document.querySelector('[data-link-id="link-client-router"]')).toHaveAttribute(
      'data-active',
      'true',
    );
  });

  it('labels in-flight packets', () => {
    const packet = DNS_PROTOCOL.timeline.packets[0]!;
    renderTopology(null, [{ packet, progress: 0.5 }]);

    expect(screen.getByTestId('in-flight-label')).toHaveTextContent('DNS');
  });
});
