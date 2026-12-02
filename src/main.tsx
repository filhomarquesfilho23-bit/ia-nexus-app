import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext';
import './index.css';

declare global {
  interface Window {
    __nexusDeferredPrompt?: Event | null;
    __nexusUpdateSW?: (reloadPage?: boolean) => Promise<void>;
  }
}

// Capture beforeinstallprompt early so it is never missed before React hydrates
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__nexusDeferredPrompt = e;
    window.dispatchEvent(new CustomEvent('nexus:pwa-prompt-ready'));
  });
}

if (typeof window !== 'undefined') {
  if (import.meta.env.PROD) {
    try {
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          window.dispatchEvent(new CustomEvent('nexus:pwa-update-available'));
        },
        onOfflineReady() {
          window.dispatchEvent(new CustomEvent('nexus:pwa-offline-ready'));
        },
        onRegisterError() {
          // Silently ignore SW registration restrictions in sandboxed/iframe contexts
        },
      });
      window.__nexusUpdateSW = updateSW;
    } catch {
      // Ignore SW initialization errors in restricted environments
    }
  } else if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) => {
        registrations.forEach((reg) => {
          const scriptUrl =
            reg.active?.scriptURL || reg.installing?.scriptURL || reg.waiting?.scriptURL || '';
          if (scriptUrl.includes('dev-sw')) {
            reg.unregister().catch(() => {});
          }
        });
      })
      .catch(() => {});
  }
}

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
