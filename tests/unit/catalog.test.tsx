import { fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter } from 'react-router-dom';
import { DNS_PROTOCOL } from '../../src/data/dns';
import { CatalogSidebar } from '../../src/features/catalog/CatalogSidebar';
import { i18n } from '../../src/i18n';

function renderCatalog() {
  const onStepClick = vi.fn();
  render(
    <MemoryRouter initialEntries={['/protocol/dns']}>
      <I18nextProvider i18n={i18n}>
        <CatalogSidebar
          protocols={[DNS_PROTOCOL]}
          activeProtocolId="dns"
          currentStepId="dns-step-3"
          seenSteps={[0, 2]}
          onStepClick={onStepClick}
        />
      </I18nextProvider>
    </MemoryRouter>,
  );
  return { onStepClick };
}

describe('CatalogSidebar', () => {
  it('marks the active protocol and current step', () => {
    renderCatalog();

    expect(screen.getByRole('link', { name: /DNS/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getAllByTestId('step-button')).toHaveLength(5);
    expect(screen.getAllByTestId('step-button')[2]).toHaveAttribute('aria-current', 'step');
  });

  it('exposes seen steps as text, not only a color dot', () => {
    renderCatalog();

    expect(screen.getAllByRole('img', { name: '已看步骤' })).toHaveLength(2);
  });

  it('calls the step handler with the selected step', () => {
    const { onStepClick } = renderCatalog();

    fireEvent.click(screen.getAllByTestId('step-button')[0]!);

    expect(onStepClick).toHaveBeenCalledWith(DNS_PROTOCOL.timeline.steps[0]);
  });
});
