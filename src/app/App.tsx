import { lazy, Suspense } from 'react';
import { I18nextProvider } from 'react-i18next';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { RouteLoading } from '../components/RouteLoading';
import { i18n } from '../i18n';
import { NotFoundRoute } from '../routes/NotFoundRoute';
import { AppShell } from './AppShell';
import { ErrorBoundary } from './ErrorBoundary';
import { ErrorFallback } from './ErrorFallback';

const HomeRoute = lazy(() =>
  import('../routes/HomeRoute').then((module) => ({ default: module.HomeRoute })),
);
const ProtocolRoute = lazy(() =>
  import('../routes/ProtocolRoute').then((module) => ({ default: module.ProtocolRoute })),
);
const DeviceSheetRoute = lazy(() =>
  import('../routes/DeviceSheetRoute').then((module) => ({ default: module.DeviceSheetRoute })),
);

export function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <BrowserRouter>
        <ErrorBoundary fallback={<ErrorFallback />}>
          <AppShell>
            <Suspense fallback={<RouteLoading />}>
              <Routes>
                <Route path="/" element={<HomeRoute />} />
                <Route path="/protocol/:id" element={<ProtocolRoute />} />
                <Route path="/protocol/:id/step/:index" element={<ProtocolRoute />} />
                {import.meta.env.DEV ? (
                  <Route path="/devices" element={<DeviceSheetRoute />} />
                ) : null}
                <Route path="*" element={<NotFoundRoute />} />
              </Routes>
            </Suspense>
          </AppShell>
        </ErrorBoundary>
      </BrowserRouter>
    </I18nextProvider>
  );
}
