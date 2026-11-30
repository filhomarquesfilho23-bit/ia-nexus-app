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

const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    window.dispatchEvent(new CustomEvent('nexus:pwa-update-available'));
  },
  onOfflineReady() {
    window.dispatchEvent(new CustomEvent('nexus:pwa-offline-ready'));
  },
});

if (typeof window !== 'undefined') {
  window.__nexusUpdateSW = updateSW;
}

createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);
