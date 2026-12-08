import { render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { useProgressStore } from '../../src/app/store/progress';
import { i18n } from '../../src/i18n';
import { HomeRoute } from '../../src/routes/HomeRoute';

function renderHome() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <I18nextProvider i18n={i18n}>
        <HomeRoute />
      </I18nextProvider>
    </MemoryRouter>,
  );
}

describe('HomeRoute', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useProgressStore.getState().resetAll();
  });

  it('shows the DNS start action when there is no progress', () => {
    renderHome();

    expect(screen.getByTestId('home-start')).toHaveAttribute('href', '/protocol/dns');
    expect(screen.queryByTestId('home-progress')).not.toBeInTheDocument();
  });

  it('shows completed and in-progress counts and resumes the last step', () => {
    useProgressStore.getState().markSeen('dns', 2);
    useProgressStore.getState().setLastStep('dns', 2);
    useProgressStore.getState().markCompleted('tcp');
    useProgressStore.getState().setLastProtocol('dns');

    renderHome();

    expect(screen.getByTestId('home-progress')).toHaveTextContent('已完成 1 / 6 个协议');
    expect(screen.getByTestId('home-progress')).toHaveTextContent('1 个进行中');
    expect(screen.getByTestId('home-continue')).toHaveAttribute('href', '/protocol/dns/step/3');
  });
});
