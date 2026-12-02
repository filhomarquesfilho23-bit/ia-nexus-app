import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { ToolExecutionHistoryItem, ToolCategory } from '../types';
import { CATEGORIES } from '../data/toolsData';
import {
  TrendingUp,
  Calendar,
  PieChart as PieIcon,
  BarChart3,
  Sparkles,
  Layers,
  Activity,
  Award,
  Clock,
  ArrowUpRight,
  Maximize2,
  X,
} from 'lucide-react';
import { feedback } from '../utils/feedback';

interface CategoryTimelineAnalyticsProps {
  toolHistory: ToolExecutionHistoryItem[];
  isModal?: boolean;
  onCloseModal?: () => void;
}

type TimeRange = '7d' | '14d' | '30d' | 'all';

// Cores temáticas neon para cada categoria de IA
const CATEGORY_COLORS: Record<string, string> = {
  Conversacional: '#06b6d4', // Ciano neon
  Imagens: '#ec4899',       // Rosa neon
  Vídeos: '#f59e0b',        // Âmbar neon
  Voz: '#10b981',           // Esmeralda neon
  Música: '#8b5cf6',        // Roxo neon
  Financeira: '#14b8a6',    // Teal neon
  Educação: '#3b82f6',      // Azul neon
  Saúde: '#0ea5e9',         // Sky neon
  Negócios: '#6366f1',      // Índigo neon
  Marketing: '#f97316',     // Laranja neon
  Design: '#d946ef',        // Fúcsia neon
  Dados: '#22d3ee',         // Turquesa neon
  Jurídico: '#a855f7',      // Violeta neon
  Segurança: '#ef4444',     // Vermelho neon
  Programação: '#0284c7',   // Azul elétrico
  Produtividade: '#84cc16', // Lima neon
  Outros: '#64748b',
};

export const CategoryTimelineAnalytics: React.FC<CategoryTimelineAnalyticsProps> = ({
  toolHistory,
  isModal = false,
  onCloseModal,
}) => {
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Filtra itens com base no período temporal selecionado
  const filteredHistory = useMemo(() => {
    const now = Date.now();
    let cutoff = 0;
    if (timeRange === '7d') cutoff = now - 7 * 24 * 60 * 60 * 1000;
    else if (timeRange === '14d') cutoff = now - 14 * 24 * 60 * 60 * 1000;
    else if (timeRange === '30d') cutoff = now - 30 * 24 * 60 * 60 * 1000;

    return toolHistory.filter((item) => {
      if (timeRange === 'all') return true;
      const itemTime = item.createdAt || now;
      return itemTime >= cutoff;
    });
  }, [toolHistory, timeRange]);

  // Agregação dos dados ao longo do tempo (por dia)
  const { timelineData, topCategoriesList, categoryTotals, totalExecutions, peakDay } = useMemo(() => {
    const daysMap: Record<string, { date: string; fullDate: string; timestamp: number; [cat: string]: any }> = {};
    const catTotals: Record<string, number> = {};

    CATEGORIES.forEach((cat) => {
      catTotals[cat] = 0;
    });

    // Determina o intervalo de dias a exibir
    const numDays = timeRange === '7d' ? 7 : timeRange === '14d' ? 14 : timeRange === '30d' ? 30 : 14;
    const now = new Date();

    // Inicializa todos os dias do período para garantir continuidade visual
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateKey = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
      const dayName = d.toLocaleDateString('pt-BR', { weekday: 'short' });
      
      const entry: any = {
        date: numDays <= 7 ? `${dayName} ${dateKey}` : dateKey,
        fullDate: d.toLocaleDateString('pt-BR'),
        timestamp: d.getTime(),
        total: 0,
      };

      CATEGORIES.forEach((cat) => {
        entry[cat] = 0;
      });

      daysMap[dateKey] = entry;
    }

    // Preenche com os dados reais do histórico
    filteredHistory.forEach((item) => {
      const d = new Date(item.createdAt || Date.now());
      const dateKey = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

      if (catTotals[item.category] !== undefined) {
        catTotals[item.category] += 1;
      } else {
        catTotals[item.category] = 1;
      }

      if (daysMap[dateKey]) {
        daysMap[dateKey][item.category] = (daysMap[dateKey][item.category] || 0) + 1;
        daysMap[dateKey].total = (daysMap[dateKey].total || 0) + 1;
      }
    });

    const timelineArray = Object.values(daysMap).sort((a, b) => a.timestamp - b.timestamp);

    // Identifica o dia com maior pico de uso
    let maxDayUsage = 0;
    let peakDayName = 'Nenhum';
    timelineArray.forEach((d) => {
      if (d.total > maxDayUsage) {
        maxDayUsage = d.total;
        peakDayName = `${d.date} (${d.total} execuções)`;
      }
    });

    // Categorias ordenadas pelas mais utilizadas
    const sortedCats = Object.entries(catTotals)
      .map(([name, count]) => ({
        name,
        count,
        color: CATEGORY_COLORS[name] || '#64748b',
        percentage: filteredHistory.length > 0 ? ((count / filteredHistory.length) * 100).toFixed(1) : '0',
      }))
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count);

    return {
      timelineData: timelineArray,
      topCategoriesList: sortedCats,
      categoryTotals: catTotals,
      totalExecutions: filteredHistory.length,
      peakDay: maxDayUsage > 0 ? peakDayName : 'Nenhum pico',
    };
  }, [filteredHistory, timeRange]);

  // As 5 principais categorias para plotar as áreas no gráfico
  const displayedActiveCategories = useMemo(() => {
    if (selectedCategory) {
      return [selectedCategory];
    }
    const top5 = topCategoriesList.slice(0, 5).map((c) => c.name);
    return top5.length > 0 ? top5 : ['Conversacional', 'Imagens', 'Programação'];
  }, [topCategoriesList, selectedCategory]);

  // Tooltip customizado futurista neon para o gráfico temporal
  const CustomTimelineTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const totalDay = payload.reduce((acc: number, p: any) => acc + (Number(p.value) || 0), 0);
      return (
        <div className="bg-slate-950/95 border border-cyan-500/70 p-3.5 rounded-xl shadow-[0_0_25px_rgba(6,182,212,0.35)] backdrop-blur-md text-xs z-50 min-w-[200px]">
          <div className="flex items-center justify-between border-b border-cyan-950/80 pb-2 mb-2 font-bold text-white">
            <span>{label}</span>
            <span className="font-mono text-cyan-300 text-[11px] bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-500/30">
              {totalDay} {totalDay === 1 ? 'execução' : 'execuções'}
            </span>
          </div>
          <div className="space-y-1.5">
            {payload.map((entry: any, index: number) => {
              if (Number(entry.value) <= 0) return null;
              return (
                <div key={index} className="flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span>{entry.name}:</span>
                  </div>
                  <span className="font-mono font-bold text-white ml-2">{entry.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return null;
  };

  // Tooltip para o Donut Chart de distribuição
  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-950/95 border border-cyan-500/60 p-3 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] backdrop-blur-md text-xs z-50">
          <p className="font-bold text-white flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: data.color }} />
            <span>{data.name}</span>
          </p>
          <p className="text-cyan-300 font-mono text-sm font-bold mt-1">
            {data.count} {data.count === 1 ? 'uso' : 'usos'} ({data.percentage}%)
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">do total no período selecionado</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      className={`relative w-full ${
        isModal
          ? 'bg-slate-950 border border-cyan-500/40 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.25)] p-4 sm:p-6 max-h-[92vh] overflow-y-auto'
          : 'bg-slate-950/90 border border-cyan-950/80 rounded-2xl p-4 sm:p-6 shadow-[0_0_35px_rgba(6,182,212,0.12)]'
      } space-y-6 animate-fadeIn`}
    >
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cyan-950/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Métricas Temporais Recharts</span>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <span>Categorias Mais Utilizadas ao Longo do Tempo</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Evolução temporal e distribuição do seu consumo de ferramentas de Inteligência Artificial.
          </p>
        </div>

        {/* Time Filter Tabs & Actions */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {/* Time Range Selector */}
          <div className="flex items-center gap-1 p-1 bg-black/60 border border-slate-800 rounded-xl">
            {(['7d', '14d', '30d', 'all'] as TimeRange[]).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setTimeRange(range);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  timeRange === range
                    ? 'bg-cyan-400 text-black font-bold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {range === '7d' ? '7 Dias' : range === '14d' ? '14 Dias' : range === '30d' ? '30 Dias' : 'Tudo'}
              </button>
            ))}
          </div>

          {/* Chart Type Toggle */}
          <div className="flex items-center gap-1 p-1 bg-black/60 border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setChartType('area');
              }}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                chartType === 'area' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white'
              }`}
              title="Visualização em Área Suave"
            >
              <TrendingUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setChartType('bar');
              }}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                chartType === 'bar' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white'
              }`}
              title="Visualização em Barras Empilhadas"
            >
              <BarChart3 className="w-3.5 h-3.5" />
            </button>
          </div>

          {isModal && onCloseModal && (
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                onCloseModal();
              }}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors ml-2"
              aria-label="Fechar modal"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* KPI Highlights Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-black/60 border border-slate-800/80 rounded-xl p-3 sm:p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>Volume no Período</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-400">
            {totalExecutions}
          </div>
          <div className="text-[10px] text-slate-500">
            {timeRange === '7d' ? 'Últimos 7 dias' : timeRange === '14d' ? 'Últimos 14 dias' : 'Período selecionado'}
          </div>
        </div>

        <div className="bg-black/60 border border-slate-800/80 rounded-xl p-3 sm:p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-cyan-400" />
            <span>Categoria Dominante</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-white truncate" title={topCategoriesList[0]?.name || 'Nenhuma'}>
            {topCategoriesList[0]?.name || 'Nenhum uso'}
          </div>
          <div className="text-[10px] text-cyan-300 font-mono">
            {topCategoriesList[0] ? `${topCategoriesList[0].percentage}% de todas as chamadas` : 'Sem registros'}
          </div>
        </div>

        <div className="bg-black/60 border border-slate-800/80 rounded-xl p-3 sm:p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Pico de Produtividade</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-cyan-300 truncate font-mono" title={peakDay}>
            {peakDay}
          </div>
          <div className="text-[10px] text-slate-500">Dia de maior execução</div>
        </div>

        <div className="bg-black/60 border border-slate-800/80 rounded-xl p-3 sm:p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Diversidade de IA</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white">
            {topCategoriesList.length} <span className="text-xs text-slate-500 font-normal">/ {CATEGORIES.length}</span>
          </div>
          <div className="text-[10px] text-slate-500">Categorias ativas</div>
        </div>
      </div>

      {/* Main Charts Grid: 1) Over Time Timeline AreaChart, 2) Category Distribution Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Timeline Chart (7 cols on Desktop) */}
        <div className="lg:col-span-7 bg-black/50 border border-slate-800/80 rounded-xl p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="font-bold text-white text-xs">
                Frequência de Uso por Categoria ao Longo dos Dias
              </span>
            </div>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1"
              >
                <span>Mostrar todas</span>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="w-full h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'area' ? (
                <AreaChart
                  data={timelineData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 15 }}
                >
                  <defs>
                    {displayedActiveCategories.map((cat, idx) => (
                      <linearGradient key={cat} id={`nexus-cat-grad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={CATEGORY_COLORS[cat] || '#06b6d4'} stopOpacity={0.65} />
                        <stop offset="95%" stopColor={CATEGORY_COLORS[cat] || '#06b6d4'} stopOpacity={0.02} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={{ stroke: '#334155' }}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={{ stroke: '#334155' }}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomTimelineTooltip />} />
                  {displayedActiveCategories.map((cat, idx) => (
                    <Area
                      key={cat}
                      type="monotone"
                      dataKey={cat}
                      name={cat}
                      stroke={CATEGORY_COLORS[cat] || '#06b6d4'}
                      strokeWidth={2}
                      fillOpacity={1}
                      fill={`url(#nexus-cat-grad-${idx})`}
                      stackId="1"
                    />
                  ))}
                </AreaChart>
              ) : (
                <BarChart
                  data={timelineData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 15 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={{ stroke: '#334155' }}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={10}
                    tickLine={false}
                    axisLine={{ stroke: '#334155' }}
                    allowDecimals={false}
                  />
                  <Tooltip content={<CustomTimelineTooltip />} />
                  {displayedActiveCategories.map((cat) => (
                    <Bar
                      key={cat}
                      dataKey={cat}
                      name={cat}
                      fill={CATEGORY_COLORS[cat] || '#06b6d4'}
                      stackId="a"
                      radius={[3, 3, 0, 0]}
                    />
                  ))}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-[10px] text-slate-400 border-t border-slate-900 mt-2">
            {displayedActiveCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setSelectedCategory(selectedCategory === cat ? null : cat);
                }}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border transition-all ${
                  selectedCategory === cat
                    ? 'border-cyan-400 bg-cyan-950/80 text-white shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                    : 'border-slate-800 bg-black/40 text-slate-400 hover:text-white'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: CATEGORY_COLORS[cat] || '#06b6d4' }}
                />
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Category Distribution Donut Chart (5 cols on Desktop) */}
        <div className="lg:col-span-5 bg-black/50 border border-slate-800/80 rounded-xl p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-bold text-white text-xs flex items-center gap-1.5">
              <PieIcon className="w-3.5 h-3.5 text-cyan-400" />
              Proporção por Categoria
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              Total: {totalExecutions}
            </span>
          </div>

          {topCategoriesList.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center p-4 text-xs text-slate-500">
              <PieIcon className="w-8 h-8 text-slate-700 mb-2" />
              <p className="text-slate-400 font-medium">Nenhum uso registrado neste período</p>
              <p className="text-[11px] text-slate-600 mt-0.5">Execute ferramentas de IA para visualizar seu gráfico.</p>
            </div>
          ) : (
            <div className="w-full h-52 sm:h-56 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={topCategoriesList}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {topCategoriesList.map((entry) => (
                      <Cell
                        key={`cell-${entry.name}`}
                        fill={entry.color}
                        stroke="#030712"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Centered Donut Stat */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold font-mono text-white leading-none">
                  {totalExecutions}
                </span>
                <span className="text-[9px] text-cyan-400 uppercase tracking-widest mt-1 font-semibold">
                  Execuções
                </span>
              </div>
            </div>
          )}

          {/* Quick Category Ranking List with Progress Bars */}
          <div className="space-y-1.5 pt-2 border-t border-slate-900 mt-2 max-h-36 overflow-y-auto pr-1">
            {topCategoriesList.slice(0, 4).map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-[11px] gap-2">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="text-slate-300 truncate">{cat.name}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 font-mono">
                  <span className="text-slate-400 text-[10px]">{cat.count}x</span>
                  <span className="font-bold text-white text-[11px]">{cat.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
