import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { ErrorFallback } from '../../src/app/ErrorFallback';
import { i18n } from '../../src/i18n';

describe('ErrorFallback', () => {
  it('renders inside a main landmark with a page title', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <ErrorFallback />
      </I18nextProvider>,
    );

    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('页面加载出错');
    expect(document.title).toBe('页面加载出错 · PacketLens');
  });
});
