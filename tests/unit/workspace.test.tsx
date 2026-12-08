import { act, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { usePlaybackStore } from '../../src/app/store/playback';
import { useProgressStore } from '../../src/app/store/progress';
import { DNS_PROTOCOL } from '../../src/data/dns';
import { ProtocolWorkspace } from '../../src/features/protocol-overview/ProtocolWorkspace';
import { i18n } from '../../src/i18n';

function renderWorkspace() {
  return render(
    <MemoryRouter initialEntries={['/protocol/dns']}>
      <I18nextProvider i18n={i18n}>
        <ProtocolWorkspace protocol={DNS_PROTOCOL} />
      </I18nextProvider>
    </MemoryRouter>,
  );
}

describe('ProtocolWorkspace', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePlaybackStore.getState().reset();
    useProgressStore.getState().resetAll();
  });

  it('renders the DNS title and five steps', () => {
    renderWorkspace();

    expect(screen.getByTestId('protocol-title')).toHaveTextContent('DNS');
    expect(screen.getAllByTestId('step-button')).toHaveLength(5);
    expect(screen.getByTestId('catalog')).toBeInTheDocument();
    expect(screen.getByTestId('context-rail')).toBeInTheDocument();
    expect(screen.getByTestId('packet-flow')).toBeInTheDocument();
    expect(screen.getByText('时间轴到达前没有数据包。')).toBeInTheDocument();
  });

  it('switches between topology and sequence without losing the timeline', () => {
    renderWorkspace();

    act(() => {
      usePlaybackStore.getState().seek(1100, DNS_PROTOCOL.timeline.durationMs);
    });

    fireEvent.click(screen.getByTestId('view-sequence'));

    expect(screen.getByTestId('sequence-view')).toBeInTheDocument();
    expect(screen.queryByTestId('topology-view')).not.toBeInTheDocument();
    expect(screen.getByTestId('timeline-time')).toHaveTextContent('1.10 s');

    fireEvent.click(screen.getByTestId('view-topology'));
    expect(screen.getByTestId('topology-view')).toBeInTheDocument();
  });

  it('restores a deep-linked step, view, and seen state', () => {
    render(
      <MemoryRouter initialEntries={['/protocol/dns/step/3?view=sequence']}>
        <I18nextProvider i18n={i18n}>
          <ProtocolWorkspace protocol={DNS_PROTOCOL} initialStepNumber={3} initialView="sequence" />
        </I18nextProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('timeline-time')).toHaveTextContent('1.10 s');
    expect(screen.getByTestId('step-detail')).toHaveTextContent('.com 顶级域服务器');
    expect(screen.getByTestId('sequence-view')).toBeInTheDocument();
    expect(useProgressStore.getState().protocols.dns?.seenSteps).toEqual([2]);
  });

  it('shows the overview first, swaps to step detail on step click, and returns via overview', () => {
    renderWorkspace();

    expect(screen.getByTestId('protocol-overview')).toBeInTheDocument();
    expect(screen.queryByTestId('step-detail')).not.toBeInTheDocument();
    expect(screen.getByText('流程一览')).toBeInTheDocument();
    expect(screen.getByText('数据概览')).toBeInTheDocument();
    expect(screen.getByText('协议层')).toBeInTheDocument();

    fireEvent.click(screen.getAllByTestId('step-button')[1]!);

    expect(screen.getByTestId('step-detail')).toBeInTheDocument();
    expect(screen.queryByTestId('protocol-overview')).not.toBeInTheDocument();
    expect(screen.getByTestId('step-detail')).toHaveTextContent('根服务器');

    fireEvent.click(screen.getByRole('button', { name: '概览' }));

    expect(screen.getByTestId('protocol-overview')).toBeInTheDocument();
    expect(screen.queryByTestId('step-detail')).not.toBeInTheDocument();
  });

  it('reveals packets when the timeline advances and opens the inspector on row click', () => {
    renderWorkspace();

    act(() => {
      usePlaybackStore.getState().seek(600, DNS_PROTOCOL.timeline.durationMs);
    });

    const rows = screen.getAllByTestId('packet-row');
    expect(rows).toHaveLength(1);
    expect(screen.getByTestId('live-status')).toHaveTextContent('当前数据包');

    fireEvent.click(rows[0]!);
    const inspector = screen.getByTestId('inspector');
    expect(inspector).toBeInTheDocument();
    expect(screen.getByTestId('canvas-panel')).toContainElement(inspector);
    expect(screen.getByTestId('context-rail')).not.toContainElement(inspector);
    fireEvent.click(screen.getByText('事务 ID'));
    expect(screen.getByTestId('field-detail')).toBeInTheDocument();
  });

  it('marks a step seen when its detail is opened', () => {
    renderWorkspace();

    fireEvent.click(screen.getAllByTestId('step-button')[2]!);

    expect(useProgressStore.getState().protocols.dns?.seenSteps).toEqual([2]);
  });

  it('marks the packet rows that belong to the current step', () => {
    renderWorkspace();

    act(() => {
      usePlaybackStore.getState().seek(3100, DNS_PROTOCOL.timeline.durationMs);
    });

    const activeStepRows = document.querySelectorAll(
      '[data-testid="packet-row"][data-step-active]',
    );
    expect(activeStepRows).toHaveLength(1);
    expect(activeStepRows[0]).toHaveTextContent('DNS 解析器');
    expect(activeStepRows[0]).toHaveAttribute('data-state', 'current');
  });

  it('does not record progress when the timeline is scrubbed', () => {
    renderWorkspace();

    fireEvent.change(screen.getByRole('slider'), { target: { value: '5000' } });

    expect(useProgressStore.getState().protocols.dns?.seenSteps ?? []).toEqual([]);
    expect(useProgressStore.getState().protocols.dns?.completed ?? false).toBe(false);
  });
});
