import React, { useState, useEffect } from 'react';
import { LibraryAITool } from '../../data/aiLibraryData';
import {
  X,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  DollarSign,
  Copy,
  Check,
  Edit3,
  Trash2,
  Globe,
  CreditCard,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { feedback } from '../../utils/feedback';
import { copyTextSafely } from '../../utils/clipboard';

interface AILibraryDetailModalProps {
  tool: LibraryAITool;
  onClose: () => void;
  onEdit?: (tool: LibraryAITool) => void;
  onDelete?: (toolId: string) => void;
}

export const AILibraryDetailModal: React.FC<AILibraryDetailModalProps> = ({
  tool,
  onClose,
  onEdit,
  onDelete,
}) => {
  const [copied, setCopied] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!confirmingDelete) return;
    const timer = window.setTimeout(() => setConfirmingDelete(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmingDelete]);

  const handleCopy = () => {
    feedback.feedback('click');
    void copyTextSafely(`${tool.name} - ${tool.accessUrl}`).then((ok) => {
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    });
  };

  const pricingBadgeColor =
    tool.pricingType === 'gratuito'
      ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
      : tool.pricingType === 'freemium'
      ? 'bg-cyan-950/80 text-[#00e5ff] border-[#00e5ff]/60 shadow-[0_0_12px_rgba(0,229,255,0.3)]'
      : 'bg-purple-950/80 text-purple-300 border-purple-500/60 shadow-[0_0_12px_rgba(168,85,247,0.3)]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#03070d] border border-[#00e5ff]/60 rounded-3xl overflow-hidden shadow-[0_0_40px_rgba(0,229,255,0.25)] my-8 animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Glow Ribbon */}
        <div className="h-1.5 w-full bg-gradient-to-r from-transparent via-[#00e5ff] to-transparent shadow-[0_0_15px_#00e5ff]" />

        {/* Hero Header with Image */}
        <div className="relative h-48 sm:h-56 w-full bg-black overflow-hidden border-b border-cyan-950">
          {!imgError ? (
            <img
              src={tool.imageUrl}
              alt={tool.name}
              className="w-full h-full object-cover object-center opacity-80 filter brightness-95 contrast-105"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#050b14] via-[#03070d] to-black text-cyan-400">
              <Layers className="w-12 h-12 mb-2 opacity-50" />
              <span className="text-xs font-mono text-slate-400">{tool.name}</span>
            </div>
          )}

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#03070d] via-[#03070d]/60 to-transparent" />

          {/* Close Button */}
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              onClose();
            }}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/70 hover:bg-black border border-cyan-950 hover:border-[#00e5ff] text-slate-300 hover:text-white transition-all shadow-lg active:scale-95"
            aria-label="Fechar detalhes"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Category & Badge over Image */}
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-black/80 backdrop-blur-md border border-[#00e5ff]/50 text-[#00e5ff] text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_10px_rgba(0,229,255,0.2)]">
              <Sparkles className="w-3 h-3 text-[#00e5ff]" />
              <span>#{tool.number.toString().padStart(3, '0')}</span>
              <span className="text-slate-500">|</span>
              <span className="truncate max-w-[200px]">{tool.category}</span>
            </span>

            <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border backdrop-blur-md ${pricingBadgeColor}`}>
              {tool.pricingLabel}
            </span>
          </div>

          {/* Title Area at Bottom of Image */}
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                  {tool.name}
                </h3>
                {tool.isVerified && (
                  <span
                    className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-950/90 border border-[#00e5ff]/70 text-[#00e5ff] text-[10px] font-mono font-bold shadow-[0_0_8px_rgba(0,229,255,0.3)]"
                    title="Ferramenta verificada e link oficial validado"
                  >
                    <ShieldCheck className="w-3 h-3 text-[#00e5ff]" />
                    <span>Oficial</span>
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-cyan-200/90 font-medium mt-0.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] line-clamp-1">
                {tool.tagline}
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-6 max-h-[calc(85vh-200px)] overflow-y-auto">
          {/* Detailed Portuguese Description */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold mb-2 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#00e5ff]" />
              <span>Sobre esta Inteligência Artificial</span>
            </h4>
            <p className="text-sm text-slate-200 leading-relaxed bg-[#050b14] border border-cyan-950 rounded-2xl p-4">
              {tool.description}
            </p>
          </div>

          {/* Core Features */}
          {tool.features && tool.features.length > 0 && (
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-bold mb-3 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#00e5ff]" />
                <span>Principais Funcionalidades</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {tool.features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-[#050b14]/80 border border-cyan-950/80 hover:border-cyan-800/60 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#00e5ff] shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-300 leading-snug">{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pricing Information Card */}
          <div className="p-4 rounded-2xl bg-[#050b14] border border-[#00e5ff]/30 shadow-[0_0_15px_rgba(0,229,255,0.08)]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#00e5ff]" />
                <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                  Informações de Preço & Planos
                </h4>
              </div>
              <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${pricingBadgeColor}`}>
                {tool.pricingLabel}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {tool.pricingDetails}
            </p>
          </div>

          {/* Two Primary Action Buttons (ACESSAR IA & PLANOS E ASSINATURAS) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a
              href={tool.accessUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => feedback.feedback('launch')}
              className="py-3 px-4 rounded-xl bg-[#00e5ff] hover:bg-[#38bdf8] text-black font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all active:scale-[0.98] group"
            >
              <span>ACESSAR IA</span>
              <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>

            <a
              href={tool.pricingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => feedback.feedback('click')}
              className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-[#00e5ff]/50 hover:border-[#00e5ff] text-[#00e5ff] hover:text-white font-bold text-sm flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.15)] transition-all active:scale-[0.98]"
            >
              <CreditCard className="w-4 h-4 text-[#00e5ff]" />
              <span>PLANOS E ASSINATURAS</span>
            </a>
          </div>

          {/* Links Verification & Footer Tools */}
          <div className="pt-2 border-t border-cyan-950 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck className="w-4 h-4 text-[#00e5ff]" />
              <span>Link oficial validado pela equipe NEXUS AI</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-lg bg-black/60 hover:bg-slate-900 border border-cyan-950 hover:border-cyan-800 text-slate-300 flex items-center gap-1.5 transition-colors"
                title="Copiar nome e link oficial"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copiado!' : 'Copiar Link'}</span>
              </button>

              {onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    onEdit(tool);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-black/60 hover:bg-cyan-950/60 border border-cyan-950 hover:border-[#00e5ff]/60 text-cyan-300 flex items-center gap-1.5 transition-colors"
                  title="Editar dados desta ferramenta"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#00e5ff]" />
                  <span>Editar</span>
                </button>
              )}

              {onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    if (confirmingDelete) {
                      onDelete(tool.id);
                      onClose();
                    } else {
                      setConfirmingDelete(true);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-colors ${
                    confirmingDelete
                      ? 'bg-rose-600 border-rose-400 text-white font-bold'
                      : 'bg-black/60 hover:bg-rose-950/60 border-slate-900 hover:border-rose-500/60 text-slate-400 hover:text-rose-400'
                  }`}
                  title={confirmingDelete ? 'Toque novamente para confirmar remoção' : 'Remover ferramenta'}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{confirmingDelete ? 'Confirmar remoção?' : 'Remover'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
