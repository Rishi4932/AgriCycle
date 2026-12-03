import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import { RouteErrorBoundary } from './components/layout/AppErrorBoundary';
import './i18n';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import App from './App';
import './styles.css';
import './components.css';

if (import.meta.env.PROD) {
  registerSW({ immediate: true });
} else if ('serviceWorker' in navigator) {
  // A worker from an earlier production build can serve stale HTML/chunks on
  // the same localhost origin and make Vite's lazy routes fail intermittently.
  void navigator.serviceWorker.getRegistrations().then(async registrations => {
    if (!registrations.length) return;
    await Promise.all(registrations.map(registration => registration.unregister()));
    if (navigator.serviceWorker.controller && sessionStorage.getItem('agricycle-dev-sw-reloaded') !== '1') {
      sessionStorage.setItem('agricycle-dev-sw-reloaded', '1');
      window.location.reload();
    }
  }).catch(error => console.warn('Could not remove an old AgriCycle service worker.', error));
}

let chunkReloadAttempted = false;
window.addEventListener('vite:preloadError', event => {
  event.preventDefault();
  const reloadKey = 'agricycle-chunk-reload-attempted';
  try {
    if (sessionStorage.getItem(reloadKey) === '1' || chunkReloadAttempted) return;
    sessionStorage.setItem(reloadKey, '1');
  } catch {
    if (chunkReloadAttempted) return;
  }
  chunkReloadAttempted = true;
  window.location.reload();
});
window.addEventListener('load', () => {
  try { sessionStorage.removeItem('agricycle-chunk-reload-attempted'); } catch { /* storage may be blocked */ }
}, { once: true });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <RouteErrorBoundary><App /></RouteErrorBoundary>
    </BrowserRouter>,
  </React.StrictMode>,
);
