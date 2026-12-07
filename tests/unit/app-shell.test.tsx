import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { describe, expect, it } from 'vitest';
import { AppShell } from '../../src/app/AppShell';
import { i18n } from '../../src/i18n';

function renderShell() {
  return render(
    <I18nextProvider i18n={i18n}>
      <AppShell>
        <p>content</p>
      </AppShell>
    </I18nextProvider>,
  );
}

describe('AppShell', () => {
  it('renders the brand, skip link, and main landmark', () => {
    renderShell();

    expect(screen.getByText('PacketLens')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '跳到主要内容' })).toHaveAttribute(
      'href',
      '#main-content',
    );
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByText('content')).toBeInTheDocument();
  });
});
