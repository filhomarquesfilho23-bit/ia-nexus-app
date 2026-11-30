import React from 'react';
import { AITool } from '../types';
import { IconRenderer } from './IconRenderer';
import { Heart, Zap, ArrowUpRight, Sparkles, ArrowLeft, Mic } from 'lucide-react';
import { feedback } from '../utils/feedback';
import { getToolRobotImage } from '../utils/robotAvatars';

interface FavoritesViewProps {
  favoriteTools: AITool[];
  onSelectTool: (tool: AITool, autoStartVoice?: boolean) => void;
  onToggleFavorite: (toolId: string) => void;
  onExploreCatalog: () => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  favoriteTools,
  onSelectTool,
  onToggleFavorite,
  onExploreCatalog,
}) => {
  return (
    <section className="py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6 text-slate-100">
      {/* Header with Cyber Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cyan-950/60">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-[#00e5ff]/40 text-[#00e5ff] text-xs font-mono font-semibold mb-2 shadow-[0_0_15px_rgba(0,229,255,0.2)]">
            <Heart className="w-3.5 h-3.5 fill-[#00e5ff] text-[#00e5ff]" />
            <span>PAINEL DE FERRAMENTAS FAVORITAS</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Suas IAs Selecionadas ({favoriteTools.length})
          </h2>

          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Acesso prioritário às ferramentas de inteligência artificial que você favoritou no ecossistema NEXUS AI 100.
          </p>
        </div>

        {favoriteTools.length > 0 && (
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              onExploreCatalog();
            }}
            className="self-start sm:self-auto px-4 py-2 bg-slate-900 hover:bg-[#00e5ff] text-slate-300 hover:text-black border border-slate-800 hover:border-[#00e5ff] rounded-xl text-xs font-semibold flex items-center gap-2 transition-all active:scale-95 shadow-md"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao Catálogo de 100 IAs</span>
          </button>
        )}
      </div>

      {/* Empty State */}
      {favoriteTools.length === 0 ? (
        <div className="py-16 sm:py-20 px-4 text-center rounded-3xl bg-[#03070d] border border-cyan-950/80 shadow-[0_0_30px_rgba(0,0,0,0.8)] space-y-5 max-w-xl mx-auto">
          <div className="relative w-16 h-16 rounded-2xl bg-cyan-950/40 border border-[#00e5ff]/40 flex items-center justify-center text-[#00e5ff] mx-auto shadow-[0_0_25px_rgba(0,229,255,0.2)]">
            <Heart className="w-8 h-8 text-[#00e5ff]" />
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-[#00e5ff] animate-ping" />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg sm:text-xl font-bold text-white">
              Nenhuma Ferramenta Favoritada Ainda
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
              Explore o catálogo completo com as 100 ferramentas de IA e toque no ícone de coração de qualquer uma para adicioná-la a este painel rápido.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('launch');
                onExploreCatalog();
              }}
              className="px-6 py-3 bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold text-xs sm:text-sm rounded-xl shadow-[0_0_20px_rgba(0,229,255,0.4)] active:scale-95 transition-all inline-flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 fill-black" />
              <span>Explorar as 100 Ferramentas</span>
            </button>
          </div>
        </div>
      ) : (
        /* Grid of Compact Rounded Favorite Robot Cards */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-3.5">
          {favoriteTools.map((tool) => {
            const robotPhoto = getToolRobotImage(tool.number, tool.category);
            return (
              <div
                key={tool.id}
                onClick={() => {
                  feedback.feedback('launch');
                  onSelectTool(tool);
                }}
                className="group relative bg-[#050b14] hover:bg-[#081526] border border-cyan-900/70 hover:border-[#00e5ff] rounded-[28px] p-3.5 flex flex-col items-center text-center justify-between transition-all duration-200 cursor-pointer shadow-[0_0_20px_rgba(0,0,0,0.8)] hover:shadow-[0_0_22px_rgba(0,229,255,0.22)] hover:-translate-y-0.5"
              >
                <div className="w-full flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono text-[#00e5ff] font-bold">
                    #{tool.number.toString().padStart(2, '0')}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      feedback.feedback('favorite');
                      onToggleFavorite(tool.id);
                    }}
                    className="w-7 h-7 rounded-full bg-rose-950/70 border border-rose-500/80 text-rose-400 hover:bg-rose-900 flex items-center justify-center transition-colors"
                    title="Remover dos favoritos"
                    aria-label={`Remover ${tool.name} dos favoritos`}
                  >
                    <Heart className="w-3 h-3 fill-rose-400" />
                  </button>
                </div>

                {/* Circular Robot Photo */}
                <div className="relative mb-2.5">
                  <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full overflow-hidden border-2 border-[#00e5ff]/60 group-hover:border-[#00e5ff] bg-black shadow-[0_0_16px_rgba(0,229,255,0.28)] transition-all duration-300">
                    <img
                      src={robotPhoto}
                      alt={`Robô IA ${tool.name}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-black border border-[#00e5ff]/70 flex items-center justify-center text-[#00e5ff]">
                    <IconRenderer name={tool.icon} className="w-3 h-3" />
                  </div>
                </div>

                <div className="w-full space-y-1 mb-3">
                  <h3 className="text-xs sm:text-[13px] font-bold text-white group-hover:text-[#00e5ff] transition-colors line-clamp-1">
                    {tool.name}
                  </h3>
                  <div className="text-[10px] text-cyan-300/80 font-medium truncate">
                    {tool.category}
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug min-h-[30px]">
                    {tool.tagline}
                  </p>
                </div>

                <div className="w-full flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      feedback.feedback('launch');
                      onSelectTool(tool, false);
                    }}
                    className="flex-1 py-2 px-2.5 bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold text-[11px] rounded-full flex items-center justify-center gap-1 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] active:scale-95 min-w-0"
                  >
                    <Zap className="w-3.5 h-3.5 fill-black shrink-0" />
                    <span className="truncate">Abrir IA</span>
                    <ArrowUpRight className="w-3 h-3 text-black shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      feedback.feedback('launch');
                      onSelectTool(tool, true);
                    }}
                    className="w-8 h-8 rounded-full bg-cyan-950/80 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 flex items-center justify-center shrink-0 transition-all active:scale-95"
                    title={`Falar por voz com ${tool.name}`}
                    aria-label={`Usar microfone em ${tool.name}`}
                  >
                    <Mic className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
