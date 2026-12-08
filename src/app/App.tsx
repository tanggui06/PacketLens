import { I18nextProvider } from 'react-i18next';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { i18n } from '../i18n';
import { DeviceSheetRoute } from '../routes/DeviceSheetRoute';
import { HomeRoute } from '../routes/HomeRoute';
import { NotFoundRoute } from '../routes/NotFoundRoute';
import { ProtocolRoute } from '../routes/ProtocolRoute';
import { AppShell } from './AppShell';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorFallback } from './ErrorFallback';

export function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <BrowserRouter>
        <ErrorBoundary fallback={<ErrorFallback />}>
          <AppShell>
            <Routes>
              <Route path="/" element={<HomeRoute />} />
              <Route path="/protocol/:id" element={<ProtocolRoute />} />
              <Route path="/protocol/:id/step/:index" element={<ProtocolRoute />} />
              {import.meta.env.DEV ? (
                <Route path="/devices" element={<DeviceSheetRoute />} />
              ) : null}
              <Route path="*" element={<NotFoundRoute />} />
            </Routes>
          </AppShell>
        </ErrorBoundary>
      </BrowserRouter>
    </I18nextProvider>
  );
}
