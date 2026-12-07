import { act, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { beforeEach, describe, expect, it } from 'vitest';
import { usePlaybackStore } from '../../src/app/store/playback';
import { useProgressStore } from '../../src/app/store/progress';
import { DNS_PROTOCOL } from '../../src/data/dns';
import { ProtocolWorkspace } from '../../src/features/protocol-overview/ProtocolWorkspace';
import { i18n } from '../../src/i18n';

function renderWorkspace() {
  return render(
    <I18nextProvider i18n={i18n}>
      <ProtocolWorkspace protocol={DNS_PROTOCOL} />
    </I18nextProvider>,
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
    expect(screen.getByText('时间轴到达前没有数据包。')).toBeInTheDocument();
  });

  it('reveals packets when the timeline advances and opens the inspector on row click', () => {
    renderWorkspace();

    act(() => {
      usePlaybackStore.getState().seek(12, DNS_PROTOCOL.timeline.durationMs);
    });

    const rows = screen.getAllByTestId('packet-row');
    expect(rows).toHaveLength(1);

    fireEvent.click(rows[0]!);
    expect(screen.getByTestId('inspector')).toBeInTheDocument();
    fireEvent.click(screen.getByText('事务 ID'));
    expect(screen.getByTestId('field-detail')).toBeInTheDocument();
  });

  it('marks a step seen when its detail is opened', () => {
    renderWorkspace();

    fireEvent.click(screen.getAllByTestId('step-button')[2]!);

    expect(useProgressStore.getState().protocols.dns?.seenSteps).toEqual([2]);
  });
});
