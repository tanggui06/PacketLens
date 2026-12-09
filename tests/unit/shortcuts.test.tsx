import { act, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { usePlaybackStore } from '../../src/app/store/playback';
import { usePreferencesStore } from '../../src/app/store/preferences';
import { useProgressStore } from '../../src/app/store/progress';
import { useUiStore } from '../../src/app/store/ui';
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

describe('workspace keyboard shortcuts', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePlaybackStore.getState().reset();
    useProgressStore.getState().resetAll();
    useUiStore.setState({ drawerOpen: false, offline: false });
    usePreferencesStore.setState({ sidebarOpen: true });
  });

  it('toggles playback with Space', () => {
    renderWorkspace();

    fireEvent.keyDown(window, { key: ' ' });
    expect(usePlaybackStore.getState().status).toBe('playing');

    fireEvent.keyDown(window, { key: ' ' });
    expect(usePlaybackStore.getState().status).toBe('paused');
  });

  it('moves between packets with the arrow keys', () => {
    renderWorkspace();
    const duration = DNS_PROTOCOL.timeline.durationMs;

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(usePlaybackStore.getState().stopAtMs).toBe(600);
    act(() => usePlaybackStore.getState().tick(600, duration));
    expect(screen.getByTestId('timeline-time')).toHaveTextContent('600 ms');

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(usePlaybackStore.getState().stopAtMs).toBe(850);
    act(() => usePlaybackStore.getState().tick(250, duration));
    expect(screen.getByTestId('timeline-time')).toHaveTextContent('850 ms');

    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(screen.getByTestId('timeline-time')).toHaveTextContent('600 ms');
  });

  it('jumps to a numbered step and records it', () => {
    renderWorkspace();

    fireEvent.keyDown(window, { key: '3' });

    expect(screen.getByTestId('timeline-time')).toHaveTextContent('1.10 s');
    expect(screen.getByTestId('step-detail')).toBeInTheDocument();
    expect(useProgressStore.getState().protocols.dns?.seenSteps).toEqual([2]);
  });

  it('toggles the catalog and focus mode', () => {
    renderWorkspace();
    const workspace = screen.getByTestId('protocol-workspace');

    fireEvent.keyDown(window, { key: 'l' });
    expect(usePreferencesStore.getState().sidebarOpen).toBe(false);

    fireEvent.keyDown(window, { key: 'l' });
    expect(usePreferencesStore.getState().sidebarOpen).toBe(true);

    fireEvent.keyDown(window, { key: 'f' });
    expect(workspace).toHaveAttribute('data-focus', 'true');

    fireEvent.keyDown(window, { key: 'f' });
    expect(workspace).not.toHaveAttribute('data-focus');
  });

  it('ignores shortcuts while an input is focused', () => {
    renderWorkspace();
    const slider = screen.getByRole('slider');
    slider.focus();

    fireEvent.keyDown(slider, { key: 'ArrowRight' });

    expect(screen.getByTestId('timeline-time')).toHaveTextContent('0 ms');
  });
});
