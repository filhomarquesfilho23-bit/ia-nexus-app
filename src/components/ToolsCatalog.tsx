import React, { useState, useMemo, useEffect } from 'react';
import { Tool, ToolCategory } from '../types/nexus';
import { CATEGORIES, CATEGORY_DESCRIPTIONS } from '../data/toolsData';
import { IconRenderer } from './IconRenderer';
import {
  Search,
  Heart,
  ArrowUpRight,
  Filter,
  Zap,
  Sparkles,
  ShieldCheck,
  Mic,
  MicOff,
  X,
  Lock,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import { getToolRobotImage, getCategoryRobotImage } from '../utils/robotAvatars';
import { BlinkingRobotAvatar } from './BlinkingRobotAvatar';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { MicErrorNotice } from './MicErrorNotice';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';

interface ToolsCatalogProps {
  tools: Tool[];
  onSelectTool: (tool: Tool, autoStartVoice?: boolean) => void;
  favorites: string[];
  onToggleFavorite: (toolId: string) => void;
  initialCategory?: ToolCategory | 'all';
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onOpenSecurityScanner?: () => void;
  highlightedToolIds?: string[];
  focusToolId?: string | null;
  focusNonce?: number;
  onClearHighlights?: () => void;
  isVip?: boolean;
  freeToolIds?: readonly string[];
}

const normalizeStr = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const ToolsCatalog: React.FC<ToolsCatalogProps> = ({
  tools,
  onSelectTool,
  favorites,
  onToggleFavorite,
  initialCategory = 'all',
  searchQuery: externalSearch,
  onSearchChange: externalOnSearchChange,
  onOpenSecurityScanner,
  highlightedToolIds = [],
  focusToolId = null,
  focusNonce = 0,
  onClearHighlights,
  isVip = false,
  freeToolIds = ['001', '009'],
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'all'>(initialCategory);
  const [internalSearch, setInternalSearch] = useState('');
  const [showMicModal, setShowMicModal] = useState(false);

  // Quando o assistente aponta ferramentas no catálogo, garante categoria 'all' e rola até o card destacado em #00ffff
  useEffect(() => {
    if (!focusToolId && highlightedToolIds.length === 0) return;
    setSelectedCategory('all');
    const targetId = focusToolId || highlightedToolIds[0];
    if (!targetId) return;
    let timer = 0;
    const rafId = window.requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        const el =
          document.getElementById(`catalog-tool-${targetId}`) ||
          document.getElementById('tools-catalog-section');
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 130);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (timer) window.clearTimeout(timer);
    };
  }, [focusToolId, highlightedToolIds, focusNonce]);
  const {
    isListening: isSearchListening,
    isSupported: isSearchMicSupported,
    errorMessage: searchMicError,
    isPermissionDenied: isSearchMicDenied,
    toggleListening: toggleSearchListening,
    clearError: clearSearchMicError,
    requestPermission: requestSearchMicPermission,
  } = useSpeechRecognition();

  const currentSearch = externalSearch !== undefined ? externalSearch : internalSearch;
  const handleSearchChange = (q: string) => {
    if (externalOnSearchChange) {
      externalOnSearchChange(q);
    } else {
      setInternalSearch(q);
    }
  };

  // Filter tools based on 16 categories and search query
  const filteredTools = useMemo(() => {
    const q = normalizeStr(currentSearch);
    return tools.filter((tool) => {
      const matchesCategory =
        selectedCategory === 'all' || tool.category === selectedCategory;

      if (!matchesCategory) return false;

      if (!q) return true;

      return (
        normalizeStr(tool.name).includes(q) ||
        normalizeStr(tool.category).includes(q) ||
        normalizeStr(tool.tagline).includes(q) ||
        normalizeStr(tool.description).includes(q) ||
        tool.id === q ||
        tool.number.toString() === q ||
        tool.number.toString().padStart(2, '0') === q ||
        tool.number.toString().padStart(3, '0') === q ||
        tool.capabilities.some((cap) => normalizeStr(cap).includes(q))
      );
    });
  }, [tools, selectedCategory, currentSearch]);

  return (
    <section
      id="tools-catalog-section"
      className="py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#00e5ff] uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Catálogo Completo das 100 Ferramentas</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Matriz de Inteligência Artificial NEXUS
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
            100 ferramentas especializadas divididas estritamente em 16 categorias de domínio com motores neurais e parâmetros executáveis.
          </p>
        </div>

        {/* Real-time Search Box with Voice Mic */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00e5ff]" />
          <input
            type="text"
            value={currentSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={isSearchListening ? 'Ouvindo nome da ferramenta...' : 'Buscar por nome, #079, categoria...'}
            className={`w-full bg-[#040c18]/65 backdrop-blur-md border rounded-xl pl-10 pr-24 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none transition-all shadow-inner ${
              isSearchListening
                ? 'border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.28)]'
                : 'border-cyan-500/30 focus:border-[#00e5ff] focus:shadow-[0_0_15px_rgba(0,229,255,0.24)]'
            }`}
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {isSearchMicSupported && (
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  toggleSearchListening((spoken) => {
                    if (spoken.trim()) handleSearchChange(spoken.trim());
                  });
                }}
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all border ${
                  isSearchListening
                    ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                    : 'bg-cyan-950/70 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/40'
                }`}
                title="Buscar ferramenta por voz"
                aria-label="Buscar ferramenta por voz"
              >
                {isSearchListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
            )}
            {currentSearch && (
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  handleSearchChange('');
                }}
                className="text-xs text-slate-400 hover:text-white underline"
              >
                Limpar
              </button>
            )}
            <span className="text-[10px] font-mono text-[#00e5ff] bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-800">
              {filteredTools.length}
            </span>
          </div>
        </div>
      </div>

      {searchMicError && (
        <MicErrorNotice
          message={searchMicError}
          isPermissionDenied={isSearchMicDenied}
          onRetryPermission={requestSearchMicPermission}
          onOpenHelp={() => setShowMicModal(true)}
          onDismiss={clearSearchMicError}
          compact
        />
      )}

      {/* Horizontal Category Filter (16 Categories) */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none text-xs">
          <button
            onClick={() => {
              feedback.feedback('click');
              setSelectedCategory('all');
            }}
            className={`px-3.5 py-2 rounded-full font-medium whitespace-nowrap shrink-0 transition-all backdrop-blur-md ${
              selectedCategory === 'all'
                ? 'bg-[#00e5ff] text-black font-bold shadow-[0_0_15px_rgba(0,229,255,0.45)]'
                : 'bg-[#040c18]/62 hover:bg-[#081c30]/78 text-slate-200 border border-cyan-500/25 hover:border-[#00e5ff]/60'
            }`}
          >
            Todas (100)
          </button>
          {CATEGORIES.map((cat, idx) => {
            const count = tools.filter((t) => t.category === cat).length;
            const isSelected = selectedCategory === cat;
            const catRobot = getCategoryRobotImage(idx, cat);
            return (
              <button
                key={cat}
                onClick={() => {
                  feedback.feedback('click');
                  setSelectedCategory(cat);
                }}
                className={`pl-1.5 pr-3 py-1.5 rounded-full font-medium whitespace-nowrap shrink-0 transition-all backdrop-blur-md flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#00e5ff] text-black font-bold shadow-[0_0_15px_rgba(0,229,255,0.45)]'
                    : 'bg-[#040c18]/62 hover:bg-[#081c30]/78 text-slate-200 border border-cyan-500/25 hover:border-[#00e5ff]/60'
                }`}
              >
                <img
                  src={catRobot}
                  alt={`Robô ${cat}`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className={`w-6 h-6 rounded-full object-cover object-top border ${
                    isSelected ? 'border-black/40' : 'border-[#00e5ff]/50'
                  }`}
                />
                <span>{cat}</span>
                <span
                  className={`text-[10px] font-mono ${
                    isSelected ? 'text-black/80 font-bold' : 'text-slate-500'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Category Contextual Description */}
        {selectedCategory !== 'all' && (
          <div className="p-2.5 rounded-lg bg-cyan-950/20 border border-cyan-900/40 text-xs text-cyan-300 flex items-center justify-between">
            <span className="italic">{CATEGORY_DESCRIPTIONS[selectedCategory]}</span>
            <span className="text-[11px] font-mono text-[#00e5ff] font-semibold shrink-0 ml-3">
              {tools.filter((t) => t.category === selectedCategory).length} Ferramentas
            </span>
          </div>
        )}
      </div>

      {/* Highlighted Tools Cyan (#00ffff) Banner */}
      {highlightedToolIds.length > 0 && (
        <div className="p-3 rounded-2xl bg-[#00ffff]/12 border-2 border-[#00ffff] shadow-[0_0_26px_rgba(0,255,255,0.35)] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#00ffff]">
            <Sparkles className="w-4 h-4 shrink-0 animate-pulse" />
            <span>
              {highlightedToolIds.length} ferramenta{highlightedToolIds.length > 1 ? 's' : ''} recomendada
              {highlightedToolIds.length > 1 ? 's' : ''} destacada{highlightedToolIds.length > 1 ? 's' : ''} em ciano no catálogo
            </span>
          </div>
          {onClearHighlights && (
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                onClearHighlights();
              }}
              className="px-2.5 py-1 rounded-lg bg-black/80 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/70 text-xs font-bold flex items-center gap-1 transition-all"
            >
              <X className="w-3.5 h-3.5" />
              <span>Limpar destaque</span>
            </button>
          )}
        </div>
      )}

      {/* Tools Count Bar */}
      <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-900 pb-2">
        <div>
          Exibindo <span className="text-[#00e5ff] font-bold font-mono">{filteredTools.length}</span>{' '}
          ferramenta{filteredTools.length !== 1 ? 's' : ''}
          {currentSearch && ` para "${currentSearch}"`}
        </div>
        <div className="text-[11px] text-slate-500 font-mono hidden sm:block">
          Clique no card para abrir o console de execução
        </div>
      </div>

      {/* Grid of 100 Tools */}
      {filteredTools.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#060b12] border border-slate-900 space-y-3">
          <Filter className="w-8 h-8 text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-300">Nenhuma ferramenta encontrada</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Não encontramos ferramentas correspondentes ao termo digitado. Tente buscar por número (#079), categoria ou limpe o filtro.
          </p>
          <button
            onClick={() => {
              handleSearchChange('');
              setSelectedCategory('all');
            }}
            className="text-xs text-[#00e5ff] hover:underline pt-2 inline-block font-semibold"
          >
            Redefinir filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-3.5">
          {filteredTools.map((tool) => {
            const isFav = favorites.includes(tool.id) || favorites.includes(`tool-${tool.number}`);
            const isScannerTool = tool.id === '079' || tool.number === 79;
            const isHighlighted = highlightedToolIds.includes(tool.id);
            const isFreeOpen = freeToolIds.includes(tool.id);
            const isLocked = !isVip && !isFreeOpen;
            const robotPhoto = getToolRobotImage(tool.number, tool.category);

            return (
              <div
                key={tool.id}
                id={`catalog-tool-${tool.id}`}
                onClick={() => {
                  feedback.feedback('launch');
                  if (isScannerTool && onOpenSecurityScanner) {
                    onOpenSecurityScanner();
                  } else {
                    onSelectTool(tool);
                  }
                }}
                className={`group relative backdrop-blur-md border rounded-[28px] p-3 sm:p-3.5 flex flex-col items-center text-center justify-between transition-all duration-300 cursor-pointer hover:-translate-y-0.5 ${
                  isHighlighted
                    ? 'bg-[#00ffff]/14 border-2 border-[#00ffff] shadow-[0_0_32px_rgba(0,255,255,0.68)] ring-2 ring-[#00ffff]/80 scale-[1.02] z-10'
                    : isFreeOpen && !isVip
                      ? 'bg-[#04141c]/68 hover:bg-[#082432]/82 border-emerald-400/70 hover:border-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.28)]'
                      : isScannerTool
                        ? 'bg-[#040c18]/56 hover:bg-[#081c30]/74 border-[#00e5ff]/80 hover:border-[#00e5ff] shadow-[0_0_24px_rgba(0,229,255,0.3)]'
                        : 'bg-[#040c18]/56 hover:bg-[#081c30]/74 border-cyan-500/25 hover:border-[#00e5ff]/85 hover:shadow-[0_0_24px_rgba(0,229,255,0.24)]'
                }`}
              >
                {isHighlighted && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#00ffff] text-black text-[9px] font-black uppercase tracking-wider shadow-[0_0_16px_rgba(0,255,255,0.95)] whitespace-nowrap z-20">
                    Destaque IA
                  </span>
                )}
                {/* Top row: Number + Free/VIP Status + Favorite */}
                <div className="w-full flex items-center justify-between gap-1 mb-1.5">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className={`text-[10px] font-mono font-bold ${isHighlighted ? 'text-[#00ffff]' : 'text-[#00e5ff]'}`}>
                      #{tool.id}
                    </span>
                    {!isVip && isFreeOpen && (
                      <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/70 text-[8px] font-black uppercase tracking-wide text-emerald-300">
                        Grátis
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      feedback.feedback('favorite');
                      onToggleFavorite(tool.id);
                    }}
                    className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors ${
                      isFav
                        ? 'bg-rose-950/70 border-rose-500 text-rose-400'
                        : 'bg-black/60 border-slate-800 text-slate-500 hover:text-slate-200 hover:border-[#00e5ff]/50'
                    }`}
                    title={isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                    aria-label="Favoritar"
                  >
                    <Heart className={`w-3 h-3 ${isFav ? 'fill-rose-400' : ''}`} />
                  </button>
                </div>

                {/* Circular Robot Photo with Unique Colored Blinking Eyes */}
                <div className="relative mb-2.5">
                  <BlinkingRobotAvatar
                    src={robotPhoto}
                    alt={`Robô IA ${tool.name}`}
                    colorIndex={tool.number}
                    className="w-16 h-16 sm:w-[72px] sm:h-[72px]"
                    imgClassName="object-cover object-top"
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-black border border-[#00e5ff]/70 flex items-center justify-center text-[#00e5ff] shadow-[0_0_10px_rgba(0,229,255,0.35)]">
                    <IconRenderer name={tool.icon} className="w-3 h-3" />
                  </div>
                </div>

                {/* Tool Name, Category & Short Tagline */}
                <div className="w-full space-y-1 mb-3">
                  <h3 className="text-xs sm:text-[13px] font-bold text-white group-hover:text-[#00e5ff] transition-colors line-clamp-1">
                    {tool.name}
                  </h3>
                  <div className="text-[10px] text-cyan-400/80 font-medium truncate">
                    {tool.category}
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug min-h-[30px]">
                    {tool.tagline}
                  </p>
                </div>

                {/* Compact Rounded Action Row: Abrir IA + Microfone Nexus */}
                <div className="w-full flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      feedback.feedback('launch');
                      if (isScannerTool && onOpenSecurityScanner) {
                        onOpenSecurityScanner();
                      } else {
                        onSelectTool(tool, false);
                      }
                    }}
                    className={`flex-1 py-2 px-2.5 rounded-full text-[11px] font-bold flex items-center justify-center gap-1 transition-all active:scale-95 min-w-0 ${
                      isScannerTool
                        ? 'bg-[#00e5ff] hover:bg-cyan-300 text-black shadow-[0_0_16px_rgba(0,229,255,0.45)]'
                        : 'bg-[#00e5ff]/12 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/50 hover:border-[#00e5ff]'
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="w-3 h-3 shrink-0" />
                    ) : isScannerTool ? (
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="truncate">
                      {isLocked ? 'VIP' : isScannerTool ? 'Escanear' : 'Abrir IA'}
                    </span>
                    <ArrowUpRight className="w-3 h-3 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      feedback.feedback('launch');
                      if (isScannerTool && onOpenSecurityScanner) {
                        onOpenSecurityScanner();
                      } else {
                        onSelectTool(tool, true);
                      }
                    }}
                    className="w-8 h-8 rounded-full bg-cyan-950/80 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 flex items-center justify-center shrink-0 transition-all active:scale-95 shadow-[0_0_10px_rgba(0,229,255,0.25)]"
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
      <MicrophonePermissionModal
        isOpen={showMicModal}
        onClose={() => setShowMicModal(false)}
        onPermissionGranted={() => {
          clearSearchMicError();
          setShowMicModal(false);
        }}
      />
    </section>
  );
};
