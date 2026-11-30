import React, { useEffect, useState } from 'react';
import { RefreshCw, CheckCircle2, X } from 'lucide-react';
import { feedback } from '../utils/feedback';

export const AppUpdateToast: React.FC = () => {
  const [hasUpdate, setHasUpdate] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);

  useEffect(() => {
    const onUpdate = () => setHasUpdate(true);
    const onOffline = () => {
      setOfflineReady(true);
      window.setTimeout(() => setOfflineReady(false), 4000);
    };

    window.addEventListener('nexus:pwa-update-available', onUpdate);
    window.addEventListener('nexus:pwa-offline-ready', onOffline);

    return () => {
      window.removeEventListener('nexus:pwa-update-available', onUpdate);
      window.removeEventListener('nexus:pwa-offline-ready', onOffline);
    };
  }, []);

  if (!hasUpdate && !offlineReady) return null;

  return (
    <div className="fixed top-16 right-4 z-50 max-w-xs animate-fadeIn">
      {hasUpdate ? (
        <div className="p-3.5 rounded-2xl bg-[#040c14] border border-[#00e5ff] shadow-[0_0_28px_rgba(0,229,255,0.35)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-[#00e5ff]/60 flex items-center justify-center text-[#00e5ff] shrink-0">
            <RefreshCw className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-white">Nova versão do IA NEXUS</div>
            <p className="text-[11px] text-slate-400">Toque para atualizar o aplicativo.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              feedback.feedback('launch');
              window.__nexusUpdateSW?.(true);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#00e5ff] hover:bg-cyan-300 text-black text-xs font-extrabold shrink-0"
          >
            Atualizar
          </button>
          <button
            type="button"
            onClick={() => setHasUpdate(false)}
            className="text-slate-400 hover:text-white"
            aria-label="Fechar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="px-3.5 py-2.5 rounded-xl bg-[#040c14] border border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.25)] flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Aplicativo pronto para uso offline</span>
        </div>
      )}
    </div>
  );
};
