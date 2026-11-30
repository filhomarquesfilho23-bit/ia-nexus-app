import React, { useState } from 'react';
import { ExternalLink, Sparkles, X, Zap, ShieldCheck } from 'lucide-react';
import { feedback } from '../utils/feedback';

interface AdBannerPlaceholderProps {
  className?: string;
  variant?: 'banner' | 'compact';
}

export const AdBannerPlaceholder: React.FC<AdBannerPlaceholderProps> = ({
  className = '',
  variant = 'banner',
}) => {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#03070d] via-[#050f1a] to-[#03070d] border border-cyan-900/60 hover:border-[#00e5ff]/50 shadow-[0_0_25px_rgba(0,229,255,0.08)] transition-all duration-300 p-4 sm:p-5 ${className}`}
    >
      {/* Background Cyber Grid Accent */}
      <div className="absolute inset-0 bg-[radial-gradient(#00e5ff_1px,transparent_1px)] [background-size:20px_20px] opacity-[0.04] pointer-events-none" />
      <div className="absolute top-0 right-1/4 w-40 h-40 bg-[#00e5ff]/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        
        {/* Left Ad Info */}
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-[#00e5ff]/40 flex items-center justify-center text-[#00e5ff] shrink-0 shadow-[0_0_12px_rgba(0,229,255,0.25)]">
            <Zap className="w-5 h-5 animate-pulse text-[#00e5ff]" />
          </div>

          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-950/80 text-[#00e5ff] border border-cyan-800 font-bold">
                Publicidade Parceira
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                Espaço Patrocinado
              </span>
            </div>

            <h4 className="text-xs sm:text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
              <span>Cloud Neural Engine: GPUs H100 para Inferência de Modelos</span>
              <Sparkles className="w-3 h-3 text-[#00e5ff]" />
            </h4>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 leading-relaxed max-w-2xl">
              Hospede seus agentes e pipelines neurais com latência ultrabaixa. Use o cupom <span className="font-mono text-[#00e5ff] font-semibold bg-black/60 px-1 py-0.5 rounded border border-cyan-900/60">NEXUS100</span> para 30% de desconto no primeiro mês.
            </p>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          <a
            href="https://cloud.google.com"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => feedback.feedback('click')}
            className="px-3.5 py-1.5 bg-[#00e5ff]/10 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/50 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(0,229,255,0.2)] active:scale-95"
          >
            <span>Conhecer Parceiro</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              setIsDismissed(true);
            }}
            className="p-1.5 rounded-lg bg-black/40 hover:bg-slate-900 border border-slate-800 text-slate-500 hover:text-slate-300 transition-colors"
            title="Fechar anúncio"
            aria-label="Dispensar publicidade"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>
    </div>
  );
};
