import { fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { DNS_PROTOCOL } from '../../src/data/dns';
import { PacketInspector } from '../../src/features/inspector/PacketInspector';
import { i18n } from '../../src/i18n';

function renderInspector() {
  return render(
    <I18nextProvider i18n={i18n}>
      <PacketInspector
        packet={DNS_PROTOCOL.timeline.packets[0]!}
        canPrevious={false}
        canNext
        onClose={() => {}}
        onPrevious={() => {}}
        onNext={() => {}}
      />
    </I18nextProvider>,
  );
}

describe('inspector layer tabs', () => {
  it('uses roving tabindex and arrow-key selection', () => {
    renderInspector();

    const tabs = screen.getAllByRole('tab');
    expect(tabs.length).toBeGreaterThan(1);

    const selected = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')!;
    expect(selected).toHaveAttribute('tabindex', '0');
    for (const tab of tabs) {
      if (tab !== selected) expect(tab).toHaveAttribute('tabindex', '-1');
    }

    const currentIndex = tabs.indexOf(selected);
    const next = tabs[(currentIndex + 1) % tabs.length]!;
    fireEvent.keyDown(selected, { key: 'ArrowRight' });

    expect(next).toHaveAttribute('aria-selected', 'true');
    expect(next).toHaveAttribute('tabindex', '0');
    expect(next).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', next.id);
  });
});
