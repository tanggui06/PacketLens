import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { DNS_PROTOCOL } from '../../src/data/dns';
import type { Packet, Step } from '../../src/domain/types';
import { TopologyView } from '../../src/features/topology-view/TopologyView';
import { i18n } from '../../src/i18n';

interface InFlightPacket {
  packet: Packet;
  progress: number;
}

interface RenderTopologyOptions {
  currentPacket?: Packet | null;
  inFlight?: InFlightPacket[];
  timeMs?: number;
  currentStep?: Step | null;
  inspectorOpen?: boolean;
}

function setCompactMatchMedia(matches: boolean) {
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

function renderTopology({
  currentPacket = null,
  inFlight = [],
  timeMs = 0,
  currentStep = null,
  inspectorOpen = false,
}: RenderTopologyOptions = {}) {
  return render(
    <I18nextProvider i18n={i18n}>
      <TopologyView
        protocol={DNS_PROTOCOL}
        currentPacket={currentPacket}
        currentStep={currentStep}
        inspectorOpen={inspectorOpen}
        inFlight={inFlight}
        timeMs={timeMs}
      />
    </I18nextProvider>,
  );
}

describe('TopologyView', () => {
  it('renders every scene node and link with two directions', () => {
    renderTopology();

    expect(screen.getAllByTestId('topology-node')).toHaveLength(DNS_PROTOCOL.scene.nodes.length);
    expect(screen.getAllByTestId('topology-link')).toHaveLength(DNS_PROTOCOL.scene.links.length);

    for (const link of screen.getAllByTestId('topology-link')) {
      expect(link.querySelectorAll('line')).toHaveLength(2);
      expect(link.querySelectorAll('polygon')).toHaveLength(2);
    }
  });

  it('bounces the destination node when a packet arrives', () => {
    const { rerender } = renderTopology({ timeMs: 599 });

    rerender(
      <I18nextProvider i18n={i18n}>
        <TopologyView
          protocol={DNS_PROTOCOL}
          currentPacket={null}
          currentStep={DNS_PROTOCOL.timeline.steps[1]!}
          inFlight={[]}
          timeMs={600}
        />
      </I18nextProvider>,
    );

    expect(document.querySelector('[data-node-id="resolver"] [data-bounce]')).toHaveAttribute(
      'data-bounce',
      'resolver',
    );
  });

  it('highlights the current step route and the travel direction', () => {
    renderTopology({
      currentStep: DNS_PROTOCOL.timeline.steps[0]!,
      timeMs: 0,
    });

    expect(document.querySelector('[data-node-id="client"]')).toHaveAttribute(
      'data-state',
      'source',
    );
    expect(document.querySelector('[data-node-id="resolver"]')).toHaveAttribute(
      'data-state',
      'destination',
    );
    expect(document.querySelector('[data-node-id="root"]')).toHaveAttribute('data-state', 'idle');

    const clientRouter = document.querySelector('[data-link-id="link-client-router"]');
    const internetResolver = document.querySelector('[data-link-id="link-internet-resolver"]');
    expect(clientRouter).toHaveAttribute('data-direction', 'forward');
    expect(internetResolver).toHaveAttribute('data-direction', 'forward');
    expect(clientRouter?.querySelector('[data-arrow="forward"]')?.getAttribute('data-active')).toBe(
      'true',
    );
    expect(
      clientRouter?.querySelector('[data-arrow="backward"]')?.getAttribute('data-active'),
    ).toBeNull();
  });

  it('uses the inspected packet instead of the current step', () => {
    renderTopology({
      currentPacket: DNS_PROTOCOL.timeline.packets[2]!,
      currentStep: DNS_PROTOCOL.timeline.steps[2]!,
      inspectorOpen: true,
      timeMs: 1100,
    });

    expect(document.querySelector('[data-node-id="root"]')).toHaveAttribute('data-state', 'source');
    expect(document.querySelector('[data-node-id="resolver"]')).toHaveAttribute(
      'data-state',
      'destination',
    );
    expect(document.querySelector('[data-node-id="tld"]')).toHaveAttribute('data-state', 'idle');

    expect(document.querySelector('[data-link-id="link-internet-resolver"]')).toHaveAttribute(
      'data-direction',
      'forward',
    );
    expect(document.querySelector('[data-link-id="link-internet-root"]')).toHaveAttribute(
      'data-direction',
      'backward',
    );
  });

  it('labels in-flight packets and colors the moving ball', () => {
    const packet = DNS_PROTOCOL.timeline.packets[0]!;
    renderTopology({ inFlight: [{ packet, progress: 0.5 }] });

    expect(screen.getByTestId('in-flight-label')).toHaveTextContent('DNS');
    expect(screen.getByTestId('in-flight-ball')).toHaveAttribute('data-accent', 'dns');
  });

  it('uses the compact layout below the tablet breakpoint', () => {
    setCompactMatchMedia(true);
    renderTopology();

    const svg = screen.getByTestId('topology-svg');
    expect(svg).toHaveAttribute('data-layout', 'compact');
    expect(svg).toHaveAttribute('viewBox', '0 0 360 654');

    const transforms = screen
      .getAllByTestId('topology-node')
      .map((node) => node.getAttribute('transform'));
    expect(new Set(transforms).size).toBe(transforms.length);

    setCompactMatchMedia(false);
  });
});
