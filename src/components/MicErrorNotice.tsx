import React, { useState } from 'react';
import { Mic, ExternalLink, X, RotateCcw } from 'lucide-react';
import { feedback } from '../utils/feedback';

interface MicErrorNoticeProps {
  message: string;
  isPermissionDenied?: boolean;
  onRetryPermission?: () => Promise<boolean>;
  onOpenHelp: () => void;
  onDismiss: () => void;
  compact?: boolean;
}

export const MicErrorNotice: React.FC<MicErrorNoticeProps> = ({
  message,
  isPermissionDenied = false,
  onRetryPermission,
  onOpenHelp,
  onDismiss,
  compact = false,
}) => {
  const [trying, setTrying] = useState(false);
  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleQuickUnlock = async () => {
    feedback.feedback('launch');
    if (!onRetryPermission) {
      onOpenHelp();
      return;
    }
    setTrying(true);
    try {
      const granted = await onRetryPermission();
      if (!granted) {
        onOpenHelp();
      }
    } finally {
      setTrying(false);
    }
  };

  return (
    <div
      className={`rounded-xl bg-cyan-950/50 border border-[#00e5ff]/45 text-cyan-100 flex flex-wrap items-center justify-between gap-2 ${
        compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-xs'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Mic className="w-3.5 h-3.5 text-[#00e5ff] shrink-0" />
        <span className="leading-snug">{message}</span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {isPermissionDenied && (
          <button
            type="button"
            onClick={handleQuickUnlock}
            disabled={trying}
            className="px-2.5 py-1 rounded-lg bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold text-[11px] flex items-center gap-1 transition-all active:scale-95 disabled:opacity-60"
          >
            {trying ? (
              <RotateCcw className="w-3 h-3 animate-spin" />
            ) : (
              <Mic className="w-3 h-3" />
            )}
            <span>{trying ? 'Ativando...' : 'Liberar'}</span>
          </button>
        )}

        {isPermissionDenied && isInIframe && (
          <a
            href={currentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-[#00e5ff]/50 text-[#00e5ff] font-semibold text-[11px] flex items-center gap-1 transition-all"
          >
            <ExternalLink className="w-3 h-3" />
            <span>Nova Aba</span>
          </a>
        )}

        <button
          type="button"
          onClick={() => {
            feedback.feedback('click');
            onDismiss();
          }}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900/80 transition-colors"
          aria-label="Fechar aviso do microfone"
          title="Fechar aviso"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
