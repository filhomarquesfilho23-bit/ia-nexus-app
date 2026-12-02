import React, { useState, useMemo, useEffect } from 'react';
import {
  LibraryAITool,
  LIBRARY_CATEGORIES,
  LIBRARY_CATEGORY_DESCRIPTIONS,
  LibraryCategory,
  LibraryPricingType,
  INITIAL_LIBRARY_TOOLS,
} from '../../data/aiLibraryData';
import {
  getStoredLibraryTools,
  saveStoredLibraryTools,
  resetLibraryToolsToDefault,
} from '../../services/aiLibraryStorage';
import { AILibraryDetailModal } from './AILibraryDetailModal';
import { AILibraryManageModal } from './AILibraryManageModal';
import {
  Search,
  Filter,
  Sparkles,
  ExternalLink,
  CreditCard,
  Plus,
  RotateCcw,
  Layers,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  CheckCircle2,
  Info,
  Edit3,
  Trash2,
  Eye,
  Grid3X3,
  ListFilter,
  BookOpen,
} from 'lucide-react';
import { feedback } from '../../utils/feedback';

interface AILibrarySectionProps {
  onOpenAssistantChat?: () => void;
}

export const AILibrarySection: React.FC<AILibrarySectionProps> = ({ onOpenAssistantChat }) => {
  const [tools, setTools] = useState<LibraryAITool[]>(() => getStoredLibraryTools());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [selectedPricing, setSelectedPricing] = useState<'todos' | LibraryPricingType>('todos');
  const [viewMode, setViewMode] = useState<'sections' | 'grid'>('sections');
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  // Modals state
  const [detailModalTool, setDetailModalTool] = useState<LibraryAITool | null>(null);
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [toolToEdit, setToolToEdit] = useState<LibraryAITool | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Sync to localStorage whenever tools state changes
  useEffect(() => {
    saveStoredLibraryTools(tools);
  }, [tools]);

  useEffect(() => {
    if (!confirmingReset) return;
    const timer = window.setTimeout(() => setConfirmingReset(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmingReset]);

  const handleResetToDefault = () => {
    feedback.feedback('click');
    if (confirmingReset) {
      const resetTools = resetLibraryToolsToDefault();
      setTools(resetTools);
      setConfirmingReset(false);
      feedback.feedback('launch');
    } else {
      setConfirmingReset(true);
    }
  };

  const handleSaveTool = (savedTool: LibraryAITool) => {
    setTools((prev) => {
      const existsIndex = prev.findIndex((t) => t.id === savedTool.id);
      if (existsIndex >= 0) {
        const next = [...prev];
        next[existsIndex] = savedTool;
        return next;
      }
      return [savedTool, ...prev];
    });
  };

  const handleDeleteTool = (toolId: string) => {
    setTools((prev) => prev.filter((t) => t.id !== toolId));
    feedback.feedback('click');
  };

  const handleOpenEdit = (tool: LibraryAITool) => {
    feedback.feedback('click');
    setToolToEdit(tool);
    setIsManageModalOpen(true);
  };

  const handleOpenCreate = () => {
    feedback.feedback('click');
    setToolToEdit(null);
    setIsManageModalOpen(true);
  };

  const toggleSectionCollapse = (cat: string) => {
    feedback.feedback('click');
    setCollapsedSections((prev) => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  // Filter logic
  const filteredTools = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return tools.filter((tool) => {
      const matchesCategory = selectedCategory === 'Todas' || tool.category === selectedCategory;
      const matchesPricing = selectedPricing === 'todos' || tool.pricingType === selectedPricing;

      if (!matchesCategory || !matchesPricing) return false;

      if (!q) return true;

      const inName = tool.name.toLowerCase().includes(q);
      const inTagline = tool.tagline.toLowerCase().includes(q);
      const inDesc = tool.description.toLowerCase().includes(q);
      const inCat = tool.category.toLowerCase().includes(q);
      const inFeat = tool.features.some((f) => f.toLowerCase().includes(q));
      const inNumber = tool.number.toString() === q;

      return inName || inTagline || inDesc || inCat || inFeat || inNumber;
    });
  }, [tools, searchQuery, selectedCategory, selectedPricing]);

  // Group by category for section view (10 tools per section)
  const categorizedSections = useMemo(() => {
    const groups: { category: string; description: string; index: number; tools: LibraryAITool[] }[] = [];

    LIBRARY_CATEGORIES.forEach((cat, idx) => {
      const items = filteredTools.filter((t) => t.category === cat);
      if (items.length > 0 || (searchQuery === '' && selectedCategory === 'Todas' && selectedPricing === 'todos')) {
        groups.push({
          category: cat,
          description: LIBRARY_CATEGORY_DESCRIPTIONS[cat] || '',
          index: idx + 1,
          tools: items,
        });
      }
    });

    return groups;
  }, [filteredTools, searchQuery, selectedCategory, selectedPricing]);

  const pricingStats = useMemo(() => {
    return {
      total: tools.length,
      gratuito: tools.filter((t) => t.pricingType === 'gratuito').length,
      freemium: tools.filter((t) => t.pricingType === 'freemium').length,
      pago: tools.filter((t) => t.pricingType === 'pago').length,
    };
  }, [tools]);

  return (
    <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-6 sm:py-10 space-y-8 animate-in fade-in duration-300">
      {/* Hero Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#050b14] via-[#03070d] to-black border border-[#00e5ff]/50 p-6 sm:p-10 shadow-[0_0_50px_rgba(0,229,255,0.15)]">
        {/* Glow Accent Circles */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#00e5ff]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-64 h-64 bg-cyan-900/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-[#00e5ff]/60 text-[#00e5ff] text-xs font-mono font-bold shadow-[0_0_12px_rgba(0,229,255,0.25)]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>BIBLIOTECA DE INTELIGÊNCIAS ARTIFICIAIS · NEXUS AI 100</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
              100 Ferramentas de IA Globais
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Catálogo definitivo com <strong className="text-white font-bold">100 inteligências artificiais</strong> organizadas rigorosamente em <strong className="text-[#00e5ff] font-bold">10 categorias especializadas</strong> (10 ferramentas por seção), com links oficiais verificados, descrições em português e valores transparentes.
            </p>

            {/* Quick Metrics Interactive Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 pt-2 text-xs font-mono">
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setSelectedPricing('todos');
                }}
                className={`px-3 py-1.5 rounded-lg border transition-all active:scale-95 ${
                  selectedPricing === 'todos'
                    ? 'bg-[#00e5ff] text-black border-[#00e5ff] font-bold shadow-[0_0_12px_rgba(0,229,255,0.4)]'
                    : 'bg-black/80 border-cyan-900 text-cyan-300 hover:border-[#00e5ff]'
                }`}
              >
                Total: <strong>{pricingStats.total} IAs</strong>
              </button>
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setSelectedPricing('gratuito');
                }}
                className={`px-3 py-1.5 rounded-lg border transition-all active:scale-95 ${
                  selectedPricing === 'gratuito'
                    ? 'bg-emerald-400 text-black border-emerald-400 font-bold'
                    : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400 hover:border-emerald-400'
                }`}
              >
                Gratuitas: <strong>{pricingStats.gratuito}</strong>
              </button>
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setSelectedPricing('freemium');
                }}
                className={`px-3 py-1.5 rounded-lg border transition-all active:scale-95 ${
                  selectedPricing === 'freemium'
                    ? 'bg-[#00e5ff] text-black border-[#00e5ff] font-bold'
                    : 'bg-cyan-950/60 border-[#00e5ff]/40 text-[#00e5ff] hover:border-[#00e5ff]'
                }`}
              >
                Freemium: <strong>{pricingStats.freemium}</strong>
              </button>
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setSelectedPricing('pago');
                }}
                className={`px-3 py-1.5 rounded-lg border transition-all active:scale-95 ${
                  selectedPricing === 'pago'
                    ? 'bg-purple-400 text-black border-purple-400 font-bold'
                    : 'bg-purple-950/60 border-purple-500/40 text-purple-300 hover:border-purple-400'
                }`}
              >
                Pagas: <strong>{pricingStats.pago}</strong>
              </button>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleOpenCreate}
              className="px-5 py-3 rounded-xl bg-[#00e5ff] hover:bg-[#38bdf8] text-black font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Nova IA</span>
            </button>

            <button
              type="button"
              onClick={handleResetToDefault}
              className={`px-4 py-2.5 rounded-xl border font-medium text-xs flex items-center justify-center gap-1.5 transition-colors ${
                confirmingReset
                  ? 'bg-amber-500 text-black border-amber-300 font-bold'
                  : 'bg-black/70 hover:bg-slate-900 border-cyan-950 hover:border-[#00e5ff]/60 text-slate-300 hover:text-white'
              }`}
              title="Restaurar a lista original de 100 ferramentas verificadas"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${confirmingReset ? 'text-black' : 'text-cyan-400'}`} />
              <span>{confirmingReset ? 'Confirmar restauração?' : 'Restaurar 100 Padrões'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Control Panel: Search Bar, Category Filters, Pricing Filters & View Mode */}
      <div className="bg-[#03070d] border border-cyan-950/80 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        {/* Search Bar + View Mode Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#00e5ff] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar por nome da IA, funcionalidade, categoria ou palavra-chave..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#050b14] border border-cyan-950 focus:border-[#00e5ff] focus:ring-1 focus:ring-[#00e5ff] text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
              >
                Limpar
              </button>
            )}
          </div>

          {/* View Mode Toggle: 10 Seções vs Grade Completa */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black border border-cyan-950 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setViewMode('sections');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'sections'
                  ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>10 Seções (10 por seção)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setViewMode('grid');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'grid'
                  ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
              <span>Grade Geral ({filteredTools.length})</span>
            </button>
          </div>
        </div>

        {/* Pricing Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs font-mono text-slate-400 mr-1 flex items-center gap-1">
            <CreditCard className="w-3 h-3 text-[#00e5ff]" />
            <span>Preço:</span>
          </span>

          {[
            { id: 'todos', label: 'Todos os Planos' },
            { id: 'gratuito', label: 'Gratuito' },
            { id: 'freemium', label: 'Plano Gratuito Limitado (Freemium)' },
            { id: 'pago', label: 'Pago' },
          ].map((pf) => (
            <button
              key={pf.id}
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setSelectedPricing(pf.id as any);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                selectedPricing === pf.id
                  ? 'bg-cyan-950 border-[#00e5ff] text-[#00e5ff] shadow-[0_0_10px_rgba(0,229,255,0.25)] font-bold'
                  : 'bg-[#050b14] border-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {pf.label}
            </button>
          ))}
        </div>

        {/* Category Pills Slider / Filter */}
        <div className="pt-2 border-t border-cyan-950/80">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-cyan-900">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setSelectedCategory('Todas');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap shrink-0 border transition-all ${
                selectedCategory === 'Todas'
                  ? 'bg-[#00e5ff] text-black border-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                  : 'bg-black/60 border-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              Todas ({tools.length})
            </button>

            {LIBRARY_CATEGORIES.map((cat, idx) => {
              const count = tools.filter((t) => t.category === cat).length;
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    setSelectedCategory(cat);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono whitespace-nowrap shrink-0 border transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-cyan-950 border-[#00e5ff] text-[#00e5ff] font-bold shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                      : 'bg-black/60 border-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="text-[10px] text-cyan-400/80 font-bold">#{(idx + 1).toString().padStart(2, '0')}</span>
                  <span>{cat}</span>
                  <span className="text-[10px] opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {filteredTools.length === 0 ? (
        <div className="p-12 text-center bg-[#03070d] border border-dashed border-cyan-900/60 rounded-3xl space-y-3">
          <Sparkles className="w-8 h-8 text-[#00e5ff] mx-auto animate-pulse" />
          <h3 className="text-base font-bold text-white">Nenhuma ferramenta encontrada</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Nenhum resultado corresponde à sua pesquisa atual. Tente limpar os filtros de categoria ou termo de busca.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('Todas');
              setSelectedPricing('todos');
            }}
            className="px-4 py-2 rounded-xl bg-cyan-950 border border-[#00e5ff] text-[#00e5ff] text-xs font-bold"
          >
            Limpar todos os filtros
          </button>
        </div>
      ) : viewMode === 'sections' && selectedCategory === 'Todas' && !searchQuery ? (
        /* 10 Sections View: 10 categories, each showing its 10 tools */
        <div className="space-y-12">
          {categorizedSections.map((sec) => {
            const isCollapsed = !!collapsedSections[sec.category];

            return (
              <div
                key={sec.category}
                className="space-y-4 bg-gradient-to-b from-[#03070d] via-black to-black border border-cyan-950/80 rounded-3xl p-5 sm:p-7 shadow-lg"
              >
                {/* Section Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cyan-950/80 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-cyan-950/90 border border-[#00e5ff]/60 flex items-center justify-center text-[#00e5ff] font-mono font-bold text-xs shadow-[0_0_12px_rgba(0,229,255,0.3)]">
                      {sec.index.toString().padStart(2, '0')}
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
                        <span>{sec.category}</span>
                        <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-cyan-950 border border-[#00e5ff]/40 text-[#00e5ff]">
                          {sec.tools.length} Ferramentas
                        </span>
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {sec.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSectionCollapse(sec.category)}
                    className="self-start sm:self-auto text-xs text-slate-400 hover:text-cyan-300 font-mono flex items-center gap-1 px-3 py-1.5 rounded-lg bg-black/60 border border-slate-900"
                  >
                    <span>{isCollapsed ? 'Expandir Seção' : 'Recolher Seção'}</span>
                    {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {/* 10 Tools Grid for this Category */}
                {!isCollapsed && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
                    {sec.tools.map((tool) => (
                      <LibraryToolCard
                        key={tool.id}
                        tool={tool}
                        onOpenDetails={() => setDetailModalTool(tool)}
                        onEdit={() => handleOpenEdit(tool)}
                        onDelete={() => handleDeleteTool(tool.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Unified Grid View (or search result view) */
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
            <span>
              Exibindo <strong className="text-[#00e5ff]">{filteredTools.length}</strong> de {tools.length} ferramentas
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTools.map((tool) => (
              <LibraryToolCard
                key={tool.id}
                tool={tool}
                onOpenDetails={() => setDetailModalTool(tool)}
                onEdit={() => handleOpenEdit(tool)}
                onDelete={() => handleDeleteTool(tool.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailModalTool && (
        <AILibraryDetailModal
          tool={detailModalTool}
          onClose={() => setDetailModalTool(null)}
          onEdit={(t) => {
            setDetailModalTool(null);
            handleOpenEdit(t);
          }}
          onDelete={(id) => {
            setDetailModalTool(null);
            handleDeleteTool(id);
          }}
        />
      )}

      {/* Manage (Add/Edit) Modal */}
      {isManageModalOpen && (
        <AILibraryManageModal
          toolToEdit={toolToEdit}
          isOpen={isManageModalOpen}
          onClose={() => {
            setIsManageModalOpen(false);
            setToolToEdit(null);
          }}
          onSave={handleSaveTool}
          totalToolsCount={tools.length}
        />
      )}
    </section>
  );
};

// ==========================================
// Modern Neon-Bordered Tool Card Component
// ==========================================
interface LibraryToolCardProps {
  tool: LibraryAITool;
  onOpenDetails: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const LibraryToolCard: React.FC<LibraryToolCardProps> = ({
  tool,
  onOpenDetails,
  onEdit,
  onDelete,
}) => {
  const [imgError, setImgError] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!confirmingDelete) return;
    const timer = window.setTimeout(() => setConfirmingDelete(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmingDelete]);

  const pricingBadgeColor =
    tool.pricingType === 'gratuito'
      ? 'bg-emerald-950/80 text-emerald-400 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.25)]'
      : tool.pricingType === 'freemium'
      ? 'bg-cyan-950/80 text-[#00e5ff] border-[#00e5ff]/50 shadow-[0_0_10px_rgba(0,229,255,0.25)]'
      : 'bg-purple-950/80 text-purple-300 border-purple-500/50 shadow-[0_0_10px_rgba(168,85,247,0.25)]';

  return (
    <div className="relative bg-[#050b14] border border-[#00e5ff]/40 hover:border-[#00e5ff] ring-1 ring-transparent hover:ring-[#00e5ff]/60 rounded-2xl overflow-hidden shadow-[0_0_15px_rgba(0,229,255,0.12)] hover:shadow-[0_12px_36px_-6px_rgba(0,229,255,0.42),0_0_20px_rgba(0,229,255,0.28)] hover:scale-[1.02] hover:-translate-y-1.5 transition-all duration-300 ease-out will-change-transform flex flex-col justify-between group">
      {/* Top Luminous Neon Border Accent on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] z-20 bg-gradient-to-r from-transparent via-[#00e5ff] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_0_12px_#00e5ff]"
      />

      {/* Subtle Ambient Neon Glow Overlay on Hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-br from-[#00e5ff]/[0.08] via-transparent to-cyan-500/[0.06] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      />

      {/* Top Media / Thumbnail */}
      <div className="relative h-40 w-full bg-black overflow-hidden border-b border-cyan-950 group-hover:border-[#00e5ff]/50 transition-colors duration-300">
        {!imgError ? (
          <img
            src={tool.imageUrl}
            alt={tool.name}
            className="w-full h-full object-cover object-center filter brightness-90 contrast-105 group-hover:scale-110 group-hover:brightness-105 transition-all duration-500 ease-out"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#050b14] via-[#03070d] to-black text-cyan-400 group-hover:scale-105 transition-transform duration-500">
            <Layers className="w-10 h-10 mb-1 opacity-50 group-hover:opacity-80 transition-opacity" />
            <span className="text-xs font-mono text-slate-400">{tool.name}</span>
          </div>
        )}

        {/* Gradient dark scrim overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050b14] via-[#050b14]/50 to-transparent" />

        {/* Number & Verified Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <span className="px-2 py-0.5 rounded-full bg-black/85 backdrop-blur-md border border-[#00e5ff]/50 group-hover:border-[#00e5ff] text-[#00e5ff] text-[10px] font-mono font-bold shadow-[0_0_8px_rgba(0,229,255,0.3)] group-hover:shadow-[0_0_14px_rgba(0,229,255,0.65)] transition-all duration-300">
            #{tool.number.toString().padStart(3, '0')}
          </span>
          {tool.isVerified && (
            <span
              className="p-1 rounded-full bg-black/80 backdrop-blur-md border border-[#00e5ff]/50 group-hover:border-[#00e5ff] text-[#00e5ff] group-hover:shadow-[0_0_10px_rgba(0,229,255,0.5)] transition-all duration-300"
              title="Link oficial e seguro verificado"
            >
              <ShieldCheck className="w-3 h-3 text-[#00e5ff]" />
            </span>
          )}
        </div>

        {/* Pricing Badge */}
        <div className="absolute top-3 right-3 z-10">
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border backdrop-blur-md transition-shadow duration-300 ${pricingBadgeColor}`}>
            {tool.pricingType === 'freemium' ? 'Freemium' : tool.pricingType === 'gratuito' ? 'Gratuito' : 'Pago'}
          </span>
        </div>

        {/* Title over image bottom */}
        <div className="absolute bottom-2.5 left-3 right-3 z-10">
          <h3 className="text-base font-bold text-white tracking-tight group-hover:text-[#00e5ff] group-hover:drop-shadow-[0_0_10px_rgba(0,229,255,0.6)] transition-all duration-300 truncate drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            {tool.name}
          </h3>
          <p className="text-[11px] text-cyan-200/90 font-mono truncate">
            {tool.tagline}
          </p>
        </div>
      </div>

      {/* Card Content */}
      <div className="relative z-10 p-4 space-y-3.5 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          {/* Category Tag */}
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-400 truncate max-w-[190px]">
              {tool.category}
            </span>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                onOpenDetails();
              }}
              className="text-[#00e5ff] hover:underline flex items-center gap-1 text-[11px] font-bold"
            >
              <Eye className="w-3 h-3" />
              <span>Detalhes</span>
            </button>
          </div>

          {/* Description */}
          <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
            {tool.description}
          </p>

          {/* Core Features Preview (2 bullets) */}
          {tool.features && tool.features.length > 0 && (
            <div className="space-y-1 pt-1">
              {tool.features.slice(0, 2).map((feat, i) => (
                <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-400">
                  <CheckCircle2 className="w-3 h-3 text-[#00e5ff] shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{feat}</span>
                </div>
              ))}
            </div>
          )}

          {/* Real Pricing Info Snippet */}
          <div className="p-2 rounded-xl bg-black/60 border border-cyan-950 text-[11px] text-slate-300 flex items-start gap-1.5">
            <CreditCard className="w-3 h-3 text-[#00e5ff] shrink-0 mt-0.5" />
            <span className="line-clamp-1 font-mono text-slate-400">{tool.pricingDetails}</span>
          </div>
        </div>

        {/* Two Mandatory Buttons: ACESSAR IA & PLANOS E ASSINATURAS */}
        <div className="pt-2 border-t border-cyan-950 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {/* Botão ACESSAR IA */}
            <a
              href={tool.accessUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => feedback.feedback('launch')}
              className="py-2 px-2.5 rounded-xl bg-[#00e5ff] hover:bg-[#38bdf8] text-black font-extrabold text-[11px] flex items-center justify-center gap-1 shadow-[0_0_12px_rgba(0,229,255,0.3)] transition-all active:scale-95 text-center truncate"
              title={`Acessar ${tool.name} oficialmente`}
            >
              <span className="truncate">ACESSAR IA</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>

            {/* Botão PLANOS E ASSINATURAS */}
            <a
              href={tool.pricingUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => feedback.feedback('click')}
              className="py-2 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-[#00e5ff]/50 hover:border-[#00e5ff] text-[#00e5ff] hover:text-white font-bold text-[11px] flex items-center justify-center gap-1 shadow-[0_0_10px_rgba(0,229,255,0.15)] transition-all active:scale-95 text-center truncate"
              title={`Ver planos e assinaturas de ${tool.name}`}
            >
              <CreditCard className="w-3 h-3 shrink-0 text-[#00e5ff]" />
              <span className="truncate">PLANOS</span>
            </a>
          </div>

          {/* Bottom Card Controls (Detalhes, Editar, Excluir) */}
          <div className="grid grid-cols-3 gap-1.5 pt-1 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                onOpenDetails();
              }}
              className="py-1.5 px-2 rounded-lg bg-black/80 hover:bg-cyan-950/70 border border-cyan-950 hover:border-[#00e5ff]/60 text-cyan-300 flex items-center justify-center gap-1 transition-all active:scale-95"
              title="Abrir página de detalhes"
            >
              <Eye className="w-3 h-3 shrink-0" />
              <span>Detalhes</span>
            </button>
            <button
              type="button"
              onClick={onEdit}
              className="py-1.5 px-2 rounded-lg bg-black/80 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 flex items-center justify-center gap-1 transition-all active:scale-95"
              title="Editar ferramenta"
            >
              <Edit3 className="w-3 h-3 shrink-0" />
              <span>Editar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                if (confirmingDelete) {
                  onDelete();
                } else {
                  setConfirmingDelete(true);
                }
              }}
              className={`py-1.5 px-2 rounded-lg border flex items-center justify-center gap-1 transition-all active:scale-95 ${
                confirmingDelete
                  ? 'bg-rose-600 border-rose-400 text-white'
                  : 'bg-black/80 hover:bg-rose-950/60 border-slate-800 hover:border-rose-500/60 text-slate-400 hover:text-rose-300'
              }`}
              title={confirmingDelete ? 'Toque novamente para confirmar exclusão' : 'Excluir ferramenta'}
            >
              <Trash2 className="w-3 h-3 shrink-0" />
              <span>{confirmingDelete ? 'Confirmar?' : 'Excluir'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
