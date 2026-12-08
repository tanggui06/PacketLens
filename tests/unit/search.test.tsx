import { fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { buildSearchEntries, searchEntries } from '../../src/features/search/searchIndex';
import { CommandPalette } from '../../src/features/search/CommandPalette';
import { i18n } from '../../src/i18n';

const t = (key: string) => i18n.t(key) as string;
const entries = buildSearchEntries(t, i18n.getFixedT('zh'), i18n.getFixedT('en'));

describe('search index', () => {
  it('finds protocols in Chinese, English, and by id', () => {
    expect(searchEntries(entries, 'dns').some((entry) => entry.kind === 'protocol')).toBe(true);
    expect(searchEntries(entries, '域名').some((entry) => entry.kind === 'protocol')).toBe(true);
    expect(searchEntries(entries, 'tls').some((entry) => entry.kind === 'protocol')).toBe(true);
  });

  it('finds steps and links to the numbered deep link', () => {
    const step = searchEntries(entries, '根服务器').find(
      (entry) => entry.kind === 'step' && entry.title === '根服务器',
    );

    expect(step).toBeDefined();
    expect(step?.href).toBe('/protocol/dns/step/2');
  });

  it('finds fields and links to the packet and field', () => {
    const field = searchEntries(entries, '事务 ID').find(
      (entry) => entry.kind === 'field' && entry.title === '事务 ID',
    );

    expect(field).toBeDefined();
    expect(field?.href).toContain('packet=dns-packet-1');
    expect(field?.href).toContain('field=dns-packet-1.dns.header.id');
  });

  it('returns protocols for an empty query', () => {
    expect(searchEntries(entries, '').every((entry) => entry.kind === 'protocol')).toBe(true);
  });
});

describe('CommandPalette', () => {
  it('filters results and navigates with Enter', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <I18nextProvider i18n={i18n}>
          <Routes>
            <Route path="/protocol/tls" element={<div>tls-route</div>} />
            <Route path="*" element={<CommandPalette onClose={() => {}} />} />
          </Routes>
        </I18nextProvider>
      </MemoryRouter>,
    );

    const input = screen.getByTestId('command-input');
    fireEvent.change(input, { target: { value: 'tls' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(screen.getByText('tls-route')).toBeInTheDocument();
  });
});
