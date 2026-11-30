import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { ToolExecutionHistoryItem, ToolCategory } from '../types';
import { CATEGORIES } from '../data/toolsData';
import { CategoryTimelineAnalytics } from './CategoryTimelineAnalytics';
import {
  BarChart3,
  TrendingUp,
  Sparkles,
  Layers,
  Award,
  Activity,
  Filter,
  Calendar,
  Zap,
  ArrowUpRight,
  Flame,
  Crown,
  Trophy,
} from 'lucide-react';
import { feedback } from '../utils/feedback';

export interface UsageDashboardProps {
  toolHistory: ToolExecutionHistoryItem[];
  onOpenTimelineModal?: () => void;
  defaultView?: 'bars' | 'timeline';
}

const CATEGORY_SHORT_NAMES: Record<string, string> = {
  Conversacional: 'Conversa',
  Imagens: 'Imagens',
  Vídeos: 'Vídeos',
  Voz: 'Voz',
  Música: 'Música',
  Financeira: 'Finanças',
  Educação: 'Educação',
  Saúde: 'Saúde',
  Negócios: 'Negócios',
  Marketing: 'Marketing',
  Design: 'Design',
  Dados: 'Dados',
  Segurança: 'Segurança',
  Programação: 'Dev',
  Produtividade: 'Produtiv.',
  Jurídico: 'Jurídico',
};

const CATEGORY_COLORS: Record<string, string> = {
  Conversacional: '#00e5ff', // Ciano neon
  Imagens: '#f43f5e',        // Rosa
  Vídeos: '#f59e0b',         // Âmbar
  Voz: '#10b981',            // Esmeralda
  Música: '#8b5cf6',         // Violeta
  Financeira: '#06b6d4',     // Ciano escuro
  Educação: '#3b82f6',       // Azul
  Saúde: '#14b8a6',          // Verde azulado
  Negócios: '#6366f1',       // Índigo
  Marketing: '#ec4899',      // Pink
  Design: '#a855f7',         // Roxo
  Dados: '#0284c7',          // Azul elétrico
  Segurança: '#ef4444',      // Vermelho
  Programação: '#38bdf8',    // Azul claro
  Produtividade: '#84cc16',  // Lima
  Jurídico: '#eab308',       // Dourado
};

type TimeFilter = '7d' | '14d' | '30d' | 'all';

export const UsageDashboard: React.FC<UsageDashboardProps> = ({
  toolHistory,
  onOpenTimelineModal,
  defaultView = 'bars',
}) => {
  const [viewMode, setViewMode] = useState<'bars' | 'timeline'>(defaultView);
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('7d');
  const [filterActiveOnly, setFilterActiveOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'count' | 'alphabetical'>('count');

  // Filtro temporal dos registros de histórico
  const filteredHistory = useMemo(() => {
    const now = Date.now();
    let cutoff = 0;
    if (timeFilter === '7d') cutoff = now - 7 * 24 * 60 * 60 * 1000;
    else if (timeFilter === '14d') cutoff = now - 14 * 24 * 60 * 60 * 1000;
    else if (timeFilter === '30d') cutoff = now - 30 * 24 * 60 * 60 * 1000;

    return toolHistory.filter((item) => {
      if (timeFilter === 'all') return true;
      const itemTime = item.createdAt || now;
      return itemTime >= cutoff;
    });
  }, [toolHistory, timeFilter]);

  // Agregação dos dados por categoria para o gráfico de barras
  const { chartData, totalExecutions, topCategory, activeCategoriesCount, dailyAverage, top3List } = useMemo(() => {
    const counts: Record<string, number> = {};
    CATEGORIES.forEach((cat) => {
      counts[cat] = 0;
    });

    filteredHistory.forEach((item) => {
      if (counts[item.category] !== undefined) {
        counts[item.category] += 1;
      } else {
        counts[item.category] = 1;
      }
    });

    const total = filteredHistory.length;

    let items = CATEGORIES.map((cat) => {
      const count = counts[cat] || 0;
      const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : '0';
      return {
        category: cat,
        shortName: CATEGORY_SHORT_NAMES[cat] || cat,
        count,
        percentage: Number(percentage),
        color: CATEGORY_COLORS[cat] || '#00e5ff',
      };
    });

    // Ordenação
    if (sortBy === 'count') {
      items.sort((a, b) => b.count - a.count);
    } else {
      items.sort((a, b) => a.category.localeCompare(b.category));
    }

    let topCatName = 'Nenhuma';
    let maxCount = 0;
    let activeCount = 0;

    items.forEach((item) => {
      if (item.count > maxCount) {
        maxCount = item.count;
        topCatName = item.category;
      }
      if (item.count > 0) {
        activeCount += 1;
      }
    });

    const displayedData = filterActiveOnly ? items.filter((item) => item.count > 0) : items;

    const numDays = timeFilter === '7d' ? 7 : timeFilter === '14d' ? 14 : timeFilter === '30d' ? 30 : 14;
    const avg = (total / numDays).toFixed(1);

    const rankedTop3 = [...items]
      .filter((item) => item.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3)
      .map((item) => ({
        ...item,
        dailyFrequency: (item.count / numDays).toFixed(1),
      }));

    return {
      chartData: displayedData,
      totalExecutions: total,
      topCategory: maxCount > 0 ? `${topCatName} (${maxCount}x)` : 'Sem dados',
      activeCategoriesCount: activeCount,
      dailyAverage: avg,
      top3List: rankedTop3,
    };
  }, [filteredHistory, filterActiveOnly, sortBy, timeFilter]);

  // Tooltip customizado em estética Cyber Neon
  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#03070d]/95 border border-[#00e5ff]/80 p-3.5 rounded-xl shadow-[0_0_25px_rgba(0,229,255,0.3)] backdrop-blur-md text-xs z-50 min-w-[200px]">
          <div className="flex items-center justify-between border-b border-cyan-950/80 pb-2 mb-2 font-bold text-white">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
              <span>{data.category}</span>
            </span>
            <span className="font-mono text-[#00e5ff] text-[11px] bg-cyan-950/80 px-2 py-0.5 rounded border border-[#00e5ff]/40">
              {data.count} {data.count === 1 ? 'uso' : 'usos'}
            </span>
          </div>
          <div className="space-y-1 text-slate-300 text-[11px]">
            <p className="flex justify-between">
              <span className="text-slate-400">Proporção no período:</span>
              <span className="font-mono font-bold text-[#00e5ff]">{data.percentage}%</span>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-400">Total executado:</span>
              <span className="font-mono font-bold text-white">{data.count} execuções</span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#03070d] border border-cyan-900/60 rounded-3xl p-4 sm:p-6 shadow-[0_0_40px_rgba(0,229,255,0.1)] space-y-6">
      {/* Header and View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cyan-950 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-[#00e5ff]/40 text-[#00e5ff] text-xs font-mono font-semibold mb-2 shadow-[0_0_15px_rgba(0,229,255,0.2)]">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>USAGE DASHBOARD · NEXUS ANALYTICS</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <span>Uso das Ferramentas por Categoria</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5 leading-relaxed">
            Painel visual com gráfico de barras e evolução temporal das suas categorias de IA mais acessadas.
          </p>
        </div>

        {/* View Switcher: Barras vs Timeline */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <div className="flex items-center p-1 bg-black border border-cyan-950 rounded-xl shadow-inner">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setViewMode('bars');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'bars'
                  ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Gráfico de Barras</span>
            </button>

            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setViewMode('timeline');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'timeline'
                  ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Evolução Temporal</span>
            </button>
          </div>

          {onOpenTimelineModal && (
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                onOpenTimelineModal();
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-950/60 hover:bg-cyan-900 border border-[#00e5ff]/40 text-[#00e5ff] hover:text-white transition-all active:scale-95 flex items-center gap-1"
              title="Expandir modal de análise temporal"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Modo Expandido</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#050b14] border border-cyan-950/80 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#00e5ff]" />
            <span>Volume de Execuções</span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-[#00e5ff]">
            {totalExecutions}
          </div>
          <div className="text-[10px] text-slate-500">
            {timeFilter === '7d' ? 'Últimos 7 dias' : timeFilter === '14d' ? 'Últimos 14 dias' : 'Período ativo'}
          </div>
        </div>

        <div className="bg-[#050b14] border border-cyan-950/80 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#00e5ff]" />
            <span>Mais Acessada</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-white truncate" title={topCategory}>
            {topCategory}
          </div>
          <div className="text-[10px] text-cyan-300 font-mono">Maior engajamento</div>
        </div>

        <div className="bg-[#050b14] border border-cyan-950/80 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#00e5ff]" />
            <span>Média Diária</span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-white">
            {dailyAverage}
          </div>
          <div className="text-[10px] text-slate-500">chamadas / dia</div>
        </div>

        <div className="bg-[#050b14] border border-cyan-950/80 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#00e5ff]" />
            <span>Categorias Ativas</span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-white">
            {activeCategoriesCount} <span className="text-xs text-slate-500 font-normal">/ 16</span>
          </div>
          <div className="text-[10px] text-slate-500">com uso no período</div>
        </div>
      </div>

      {/* Main Content: Bar Chart View OR Integrated CategoryTimelineAnalytics */}
      {viewMode === 'bars' ? (
        <div className="space-y-6 animate-fadeIn">
          {/* Controls Bar for the Bar Chart: Time Range & Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-black/60 border border-cyan-950/80 rounded-2xl">
            {/* Time Filter Pills */}
            <div className="flex items-center gap-1 p-1 bg-[#050b14] border border-slate-900 rounded-xl">
              {(['7d', '14d', '30d', 'all'] as TimeFilter[]).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    setTimeFilter(period);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                    timeFilter === period
                      ? 'bg-[#00e5ff] text-black shadow-sm font-bold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {period === '7d' ? '7 Dias' : period === '14d' ? '14 Dias' : period === '30d' ? '30 Dias' : 'Tudo'}
                </button>
              ))}
            </div>

            {/* Filter Toggle and Sort */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setSortBy(sortBy === 'count' ? 'alphabetical' : 'count');
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-medium bg-[#050b14] border border-slate-800 text-slate-300 hover:text-white transition-colors"
              >
                <span>Ordenar: {sortBy === 'count' ? 'Mais Usadas' : 'A-Z'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setFilterActiveOnly(!filterActiveOnly);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                  filterActiveOnly
                    ? 'bg-cyan-950 border-[#00e5ff] text-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                    : 'bg-[#050b14] border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Filter className="w-3 h-3" />
                <span>{filterActiveOnly ? 'Apenas com Uso' : 'Todas as 16 Categorias'}</span>
              </button>
            </div>
          </div>

          {/* Top 3 Categories Summary Section - Small Neon-Bordered Cards placed above the Bar Chart */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-md bg-cyan-950/90 border border-[#00e5ff]/60 flex items-center justify-center text-[#00e5ff] shadow-[0_0_10px_rgba(0,229,255,0.35)]">
                  <Activity className="w-3 h-3 text-[#00e5ff]" />
                </div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                  <span>Top 3 Categorias · Frequência de Uso</span>
                  <span className="text-[10px] text-[#00e5ff] font-semibold px-2 py-0.5 rounded-full bg-cyan-950/80 border border-[#00e5ff]/40 shadow-[0_0_8px_rgba(0,229,255,0.25)]">
                    Neon Pulse
                  </span>
                </h4>
              </div>
              <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                Frequência relativa: {totalExecutions} {totalExecutions === 1 ? 'execução' : 'execuções'} no período
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {top3List.length === 0 ? (
                <div className="sm:col-span-3 p-3.5 bg-[#050b14] border border-dashed border-[#00e5ff]/40 rounded-xl text-center text-xs text-slate-400">
                  <Sparkles className="w-4 h-4 text-[#00e5ff] mx-auto mb-1 animate-pulse" />
                  <span>Execute ferramentas no catálogo para ativar o sumário de frequência das 3 categorias líderes.</span>
                </div>
              ) : (
                top3List.map((cat, idx) => {
                  const rankConfig = [
                    {
                      label: '#1 TOP FREQUÊNCIA',
                      badgeStyle: 'bg-cyan-950/90 border-[#00e5ff] text-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.35)]',
                      cardStyle: 'border border-[#00e5ff] shadow-[0_0_18px_rgba(0,229,255,0.28)] hover:shadow-[0_0_26px_rgba(0,229,255,0.45)] hover:border-[#00e5ff]',
                      icon: <Crown className="w-3.5 h-3.5 text-[#00e5ff]" />,
                      barColor: 'bg-gradient-to-r from-cyan-400 to-[#00e5ff] shadow-[0_0_10px_rgba(0,229,255,0.8)]',
                      tag: 'Líder Absoluto',
                    },
                    {
                      label: '#2 ALTA FREQUÊNCIA',
                      badgeStyle: 'bg-cyan-950/70 border-[#00e5ff]/80 text-cyan-300 shadow-[0_0_10px_rgba(0,229,255,0.25)]',
                      cardStyle: 'border border-[#00e5ff]/80 shadow-[0_0_14px_rgba(0,229,255,0.22)] hover:shadow-[0_0_22px_rgba(0,229,255,0.35)] hover:border-[#00e5ff]',
                      icon: <Flame className="w-3.5 h-3.5 text-[#00e5ff]" />,
                      barColor: 'bg-gradient-to-r from-sky-400 to-[#00e5ff] shadow-[0_0_8px_rgba(0,229,255,0.6)]',
                      tag: 'Alta Demanda',
                    },
                    {
                      label: '#3 FREQUÊNCIA ATIVA',
                      badgeStyle: 'bg-cyan-950/50 border-[#00e5ff]/60 text-slate-200 shadow-[0_0_8px_rgba(0,229,255,0.18)]',
                      cardStyle: 'border border-[#00e5ff]/60 shadow-[0_0_12px_rgba(0,229,255,0.18)] hover:shadow-[0_0_18px_rgba(0,229,255,0.3)] hover:border-[#00e5ff]',
                      icon: <Zap className="w-3.5 h-3.5 text-cyan-300" />,
                      barColor: 'bg-gradient-to-r from-teal-400 to-[#00e5ff] shadow-[0_0_6px_rgba(0,229,255,0.5)]',
                      tag: 'Uso Frequente',
                    },
                  ][idx] || {
                    label: `#${idx + 1} FREQUÊNCIA`,
                    badgeStyle: 'bg-slate-900 border-[#00e5ff]/50 text-slate-300',
                    cardStyle: 'border border-[#00e5ff]/50 shadow-[0_0_10px_rgba(0,229,255,0.15)]',
                    icon: <Zap className="w-3.5 h-3.5 text-[#00e5ff]" />,
                    barColor: 'bg-[#00e5ff]',
                    tag: 'Ativo',
                  };

                  return (
                    <div
                      key={cat.category}
                      className={`relative bg-[#050b14]/95 ${rankConfig.cardStyle} rounded-xl p-3 sm:p-3.5 flex flex-col justify-between transition-all duration-300 group`}
                    >
                      <div>
                        {/* Top Row: Rank Badge & Mini Icon */}
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${rankConfig.badgeStyle}`}>
                            {rankConfig.label}
                          </span>
                          <div className="w-6 h-6 rounded-md bg-black/80 border border-[#00e5ff]/40 flex items-center justify-center">
                            {rankConfig.icon}
                          </div>
                        </div>

                        {/* Category Name & Indicator */}
                        <div className="flex items-center gap-1.5 mt-1">
                          <span
                            className="w-2 h-2 rounded-full flex-shrink-0 shadow-[0_0_6px_currentColor]"
                            style={{ backgroundColor: cat.color, color: cat.color }}
                          />
                          <h5 className="text-sm font-bold text-white tracking-tight group-hover:text-[#00e5ff] transition-colors truncate">
                            {cat.category}
                          </h5>
                        </div>

                        {/* Frequency Metrics */}
                        <div className="flex items-center justify-between mt-1 text-[11px] font-mono">
                          <span className="text-slate-400">Taxa de frequência:</span>
                          <span className="text-[#00e5ff] font-bold">~{cat.dailyFrequency}/dia</span>
                        </div>
                      </div>

                      {/* Usage Volume and Neon Progress Bar */}
                      <div className="mt-2.5 pt-2 border-t border-cyan-950/80">
                        <div className="flex items-baseline justify-between mb-1">
                          <span className="text-[10px] uppercase font-mono text-slate-400">Volume Total:</span>
                          <span className="text-sm font-black font-mono text-white">
                            {cat.count} <span className="text-[10px] font-normal text-slate-400">({cat.percentage}%)</span>
                          </span>
                        </div>

                        {/* Small Neon Progress Bar */}
                        <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden p-px border border-cyan-950">
                          <div
                            className={`h-full ${rankConfig.barColor} rounded-full transition-all duration-700`}
                            style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recharts Bar Chart Container */}
          <div className="bg-[#050b14] border border-cyan-950/80 rounded-2xl p-4 sm:p-5 pt-6 shadow-inner">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-white flex items-center gap-2 font-mono">
                <BarChart3 className="w-4 h-4 text-[#00e5ff]" />
                <span>VOLUME DE ACESSOS POR CATEGORIA DE IA</span>
              </span>
              <span className="text-[11px] font-mono text-[#00e5ff]">
                Total: {totalExecutions} execuções
              </span>
            </div>

            {chartData.length === 0 ? (
              <div className="h-56 flex flex-col items-center justify-center text-center p-6 text-xs text-slate-500">
                <BarChart3 className="w-10 h-10 text-slate-700 mb-2" />
                <p className="text-slate-300 font-bold">Nenhum uso registrado neste filtro</p>
                <p className="text-[11px] text-slate-500 mt-1">Alterne o filtro temporal ou desative 'Apenas com Uso' para visualizar a grade.</p>
              </div>
            ) : (
              <div className="w-full h-64 sm:h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 35 }}
                  >
                    <defs>
                      <linearGradient id="neonCyanBar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00e5ff" stopOpacity={1} />
                        <stop offset="100%" stopColor="#0891b2" stopOpacity={0.6} />
                      </linearGradient>
                      <linearGradient id="neonActiveBar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity={1} />
                        <stop offset="100%" stopColor="#0284c7" stopOpacity={0.7} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#0f172a" vertical={false} />
                    <XAxis
                      dataKey="shortName"
                      stroke="#64748b"
                      fontSize={10}
                      tickLine={false}
                      axisLine={{ stroke: '#1e293b' }}
                      angle={-30}
                      textAnchor="end"
                      interval={0}
                      height={40}
                    />
                    <YAxis
                      allowDecimals={false}
                      stroke="#64748b"
                      fontSize={11}
                      tickLine={false}
                      axisLine={{ stroke: '#1e293b' }}
                    />
                    <Tooltip
                      content={<CustomBarTooltip />}
                      cursor={{ fill: 'rgba(0, 229, 255, 0.08)' }}
                    />
                    <Bar
                      dataKey="count"
                      name="Execuções"
                      fill="url(#neonCyanBar)"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`bar-${index}`}
                          fill={entry.count > 0 ? (entry.count >= 3 ? '#00e5ff' : 'url(#neonCyanBar)') : '#1e293b'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-900 pt-3">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#00e5ff]"></span>
                <span>Barras néon destacam o volume de utilização no período</span>
              </span>
              <span className="font-mono text-cyan-400">16 Categorias Mapeadas</span>
            </div>
          </div>

          {/* Ranking Cards of Top Categories */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#00e5ff]" />
                <span>Ranking de Categorias Mais Acessadas</span>
              </h4>
              <span className="text-[11px] text-slate-400">
                {chartData.filter((c) => c.count > 0).length} categorias com atividade
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {chartData
                .filter((c) => c.count > 0)
                .slice(0, 8)
                .map((cat, idx) => (
                  <div
                    key={cat.category}
                    className="p-3.5 bg-[#050b14] border border-cyan-950/80 hover:border-[#00e5ff]/50 rounded-2xl flex flex-col justify-between transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-mono text-xs font-bold text-[#00e5ff]">
                          #{idx + 1}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-white bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                          {cat.count} {cat.count === 1 ? 'uso' : 'usos'}
                        </span>
                      </div>
                      <h5 className="text-sm font-bold text-white truncate">{cat.category}</h5>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-900/80">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                        <span>Participação</span>
                        <span className="font-mono font-bold text-[#00e5ff]">{cat.percentage}%</span>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-[#00e5ff] rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(cat.percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        /* Integrated Timeline Analytics View */
        <div className="animate-fadeIn">
          <CategoryTimelineAnalytics toolHistory={toolHistory} />
        </div>
      )}
    </div>
  );
};
