import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { DNS_PROTOCOL } from '../../src/data/dns';
import { SequenceView } from '../../src/features/sequence-view/SequenceView';
import { i18n } from '../../src/i18n';

describe('SequenceView', () => {
  it('renders participants, revealed messages, and the current message', () => {
    const revealedPackets = DNS_PROTOCOL.timeline.packets.slice(0, 2);
    const currentPacket = revealedPackets[1]!;

    render(
      <I18nextProvider i18n={i18n}>
        <SequenceView
          protocol={DNS_PROTOCOL}
          revealedPackets={revealedPackets}
          currentPacket={currentPacket}
        />
      </I18nextProvider>,
    );

    expect(screen.getByText('客户端')).toBeInTheDocument();
    expect(screen.getByText('DNS 解析器')).toBeInTheDocument();

    const messages = screen.getAllByTestId('sequence-message');
    expect(messages).toHaveLength(2);
    expect(messages[1]).toHaveAttribute('data-current', 'true');
    expect(messages[0]).not.toHaveAttribute('data-current');
  });
});
