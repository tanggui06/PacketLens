import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { usePlaybackStore } from '../../src/app/store/playback';
import { useProgressStore } from '../../src/app/store/progress';
import { useUiStore } from '../../src/app/store/ui';
import { DNS_PROTOCOL } from '../../src/data/dns';
import { ProtocolWorkspace } from '../../src/features/protocol-overview/ProtocolWorkspace';
import { i18n } from '../../src/i18n';

function setMatchMedia(matches: boolean) {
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

function renderWorkspace() {
  return render(
    <MemoryRouter initialEntries={['/protocol/dns']}>
      <I18nextProvider i18n={i18n}>
        <ProtocolWorkspace protocol={DNS_PROTOCOL} />
      </I18nextProvider>
    </MemoryRouter>,
  );
}

describe('mobile workspace', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePlaybackStore.getState().reset();
    useProgressStore.getState().resetAll();
    useUiStore.setState({ drawerOpen: false, offline: false });
    setMatchMedia(true);
  });

  afterEach(() => {
    setMatchMedia(false);
  });

  it('opens the catalog drawer, traps focus, closes on Escape, and restores focus', () => {
    renderWorkspace();

    const trigger = screen.getByTestId('catalog-trigger');
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByTestId('catalog-close')).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(trigger).toHaveFocus();
  });

  it('closes the drawer after selecting a step', () => {
    renderWorkspace();

    fireEvent.click(screen.getByTestId('catalog-trigger'));
    fireEvent.click(screen.getAllByTestId('step-button')[2]!);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('step-detail')).toBeInTheDocument();
  });

  it('opens the packet inspector as a modal and closes it on Escape', () => {
    renderWorkspace();

    act(() => {
      usePlaybackStore.getState().seek(600, DNS_PROTOCOL.timeline.durationMs);
    });

    const row = screen.getAllByTestId('packet-row')[0]!;
    row.focus();
    fireEvent.click(row);

    const inspector = screen.getByTestId('inspector');
    expect(inspector).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(within(inspector).getByRole('button', { name: '关闭' })).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByTestId('inspector')).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(row).toHaveFocus();
  });
});
