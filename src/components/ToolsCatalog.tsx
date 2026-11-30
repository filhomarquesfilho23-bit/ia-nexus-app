import React, { useState, useMemo } from 'react';
import { Tool, ToolCategory, ToolStatus } from '../types/nexus';
import { CATEGORIES, CATEGORY_DESCRIPTIONS } from '../data/toolsData';
import { IconRenderer } from './IconRenderer';
import {
  Search,
  Heart,
  ArrowUpRight,
  Filter,
  Zap,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Clock,
  FlaskConical,
  Mic,
  MicOff,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import { getToolRobotImage, getCategoryRobotImage } from '../utils/robotAvatars';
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
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'all'>(initialCategory);
  const [internalSearch, setInternalSearch] = useState('');
  const [showMicModal, setShowMicModal] = useState(false);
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

  const renderStatusBadge = (status: ToolStatus) => {
    switch (status) {
      case 'ready':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
            <CheckCircle2 className="w-2.5 h-2.5" />
            <span>Pronto</span>
          </span>
        );
      case 'beta':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-amber-950/80 text-amber-300 border border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.2)]">
            <FlaskConical className="w-2.5 h-2.5" />
            <span>Beta</span>
          </span>
        );
      case 'coming_soon':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-cyan-950/40 text-cyan-400/80 border border-cyan-800/40">
            <Clock className="w-2.5 h-2.5" />
            <span>Em Breve</span>
          </span>
        );
    }
  };

  return (
    <section className="py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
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
            className={`w-full bg-[#050a10] border rounded-xl pl-10 pr-24 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none transition-all shadow-inner ${
              isSearchListening
                ? 'border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.28)]'
                : 'border-cyan-900/60 focus:border-[#00e5ff] focus:shadow-[0_0_15px_rgba(0,229,255,0.2)]'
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
            className={`px-3.5 py-2 rounded-full font-medium whitespace-nowrap shrink-0 transition-all ${
              selectedCategory === 'all'
                ? 'bg-[#00e5ff] text-black font-bold shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                : 'bg-[#080e16] hover:bg-[#0d1724] text-slate-300 border border-slate-800'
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
                className={`pl-1.5 pr-3 py-1.5 rounded-full font-medium whitespace-nowrap shrink-0 transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#00e5ff] text-black font-bold shadow-[0_0_15px_rgba(0,229,255,0.4)]'
                    : 'bg-[#080e16] hover:bg-[#0d1724] text-slate-300 border border-slate-800 hover:border-[#00e5ff]/60'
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
            const robotPhoto = getToolRobotImage(tool.number, tool.category);

            return (
              <div
                key={tool.id}
                onClick={() => {
                  feedback.feedback('launch');
                  if (isScannerTool && onOpenSecurityScanner) {
                    onOpenSecurityScanner();
                  } else {
                    onSelectTool(tool);
                  }
                }}
                className={`group relative bg-[#050a11] hover:bg-[#081320] border rounded-[28px] p-3 sm:p-3.5 flex flex-col items-center text-center justify-between transition-all duration-200 cursor-pointer hover:-translate-y-0.5 ${
                  isScannerTool
                    ? 'border-[#00e5ff]/80 hover:border-[#00e5ff] shadow-[0_0_22px_rgba(0,229,255,0.28)]'
                    : 'border-cyan-950/90 hover:border-[#00e5ff]/80 hover:shadow-[0_0_22px_rgba(0,229,255,0.2)]'
                }`}
              >
                {/* Top row: Number + Favorite */}
                <div className="w-full flex items-center justify-between gap-1 mb-1.5">
                  <span className="text-[10px] font-mono text-[#00e5ff] font-bold">
                    #{tool.id}
                  </span>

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

                {/* Circular Robot Photo */}
                <div className="relative mb-2.5">
                  <div
                    className={`w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full overflow-hidden border-2 bg-black transition-all duration-300 ${
                      isScannerTool
                        ? 'border-[#00e5ff] shadow-[0_0_18px_rgba(0,229,255,0.55)]'
                        : 'border-[#00e5ff]/55 group-hover:border-[#00e5ff] shadow-[0_0_14px_rgba(0,229,255,0.22)] group-hover:shadow-[0_0_20px_rgba(0,229,255,0.45)]'
                    }`}
                  >
                    <img
                      src={robotPhoto}
                      alt={`Robô IA ${tool.name}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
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
                    {isScannerTool ? (
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Zap className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span className="truncate">{isScannerTool ? 'Escanear' : 'Abrir IA'}</span>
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
