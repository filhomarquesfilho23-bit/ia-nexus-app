import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../utils/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-950/95 border border-amber-400/70 px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.35)] backdrop-blur-md"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0 animate-pulse" />
      <span>Modo Offline — Dados em cache disponíveis.</span>
    </div>
  );
};
