import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { i18n } from './i18n';
import { applyLanguage, applyTheme, resolveInitialLanguage } from './lib/preferences';
import { readPreferences } from './lib/storage';
import './styles/tokens.css';
import './styles/global.css';

const initialLanguage = resolveInitialLanguage();

applyLanguage(initialLanguage);
applyTheme(readPreferences().theme);
if (i18n.language !== initialLanguage) {
  void i18n.changeLanguage(initialLanguage);
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('PacketLens root element was not found.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
