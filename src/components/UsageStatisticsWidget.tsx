import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { ToolExecutionHistoryItem, ToolCategory } from '../types';
import { CATEGORIES } from '../data/toolsData';
import { BarChart3, TrendingUp, Sparkles, Filter, Activity, Layers, Calendar } from 'lucide-react';
import { feedback } from '../utils/feedback';

interface UsageStatisticsWidgetProps {
  toolHistory: ToolExecutionHistoryItem[];
  onOpenTimeline?: () => void;
}

interface CategoryUsageData {
  category: ToolCategory;
  shortName: string;
  fullName: string;
  count: number;
}

const SHORT_NAMES: Record<ToolCategory, string> = {
  Conversacional: 'Conversa',
  Imagens: 'Imagens',
  Vídeos: 'Vídeos',
  Voz: 'Voz',
  Música: 'Música',
  Financeira: 'Finanças',
  Educação: 'Educação',
  Saúde: 'Saúde',
  Negócios: 'Negócios',
  Segurança: 'Segurança',
  Programação: 'Dev',
  Produtividade: 'Prod',
  Marketing: 'Mkt',
  Design: 'Design',
  Dados: 'Dados',
  Jurídico: 'Jurídico',
};

export const UsageStatisticsWidget: React.FC<UsageStatisticsWidgetProps> = ({
  toolHistory,
  onOpenTimeline,
}) => {
  const [filterActiveOnly, setFilterActiveOnly] = useState(false);

  // Filter tools used in the last 7 days
  const last7DaysItems = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return toolHistory.filter((item) => {
      if (item.createdAt) {
        return item.createdAt >= sevenDaysAgo;
      }
      // If no createdAt, assume recorded in this session (within 7 days)
      return true;
    });
  }, [toolHistory]);

  // Aggregate counts per category
  const { chartData, totalUses, topCategory, activeCategoriesCount } = useMemo(() => {
    const counts: Record<ToolCategory, number> = {
      Conversacional: 0,
      Imagens: 0,
      Vídeos: 0,
      Voz: 0,
      Música: 0,
      Financeira: 0,
      Educação: 0,
      Saúde: 0,
      Negócios: 0,
      Segurança: 0,
      Programação: 0,
      Produtividade: 0,
      Marketing: 0,
      Design: 0,
      Dados: 0,
      Jurídico: 0,
    };

    last7DaysItems.forEach((item) => {
      if (counts[item.category] !== undefined) {
        counts[item.category] += 1;
      }
    });

    const fullList: CategoryUsageData[] = CATEGORIES.map((cat) => ({
      category: cat,
      shortName: SHORT_NAMES[cat] || cat,
      fullName: cat,
      count: counts[cat],
    }));

    const total = last7DaysItems.length;

    let topCatName = 'Nenhuma';
    let maxCount = 0;
    let activeCount = 0;

    fullList.forEach((item) => {
      if (item.count > maxCount) {
        maxCount = item.count;
        topCatName = item.fullName;
      }
      if (item.count > 0) {
        activeCount += 1;
      }
    });

    const displayedData = filterActiveOnly
      ? fullList.filter((item) => item.count > 0)
      : fullList;

    return {
      chartData: displayedData,
      totalUses: total,
      topCategory: maxCount > 0 ? `${topCatName} (${maxCount})` : 'Nenhum uso',
      activeCategoriesCount: activeCount,
    };
  }, [last7DaysItems, filterActiveOnly]);

  const dailyAverage = (totalUses / 7).toFixed(1);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data: CategoryUsageData = payload[0].payload;
      const percentage = totalUses > 0 ? ((data.count / totalUses) * 100).toFixed(0) : '0';
      return (
        <div className="bg-slate-950/95 border border-cyan-500/60 p-3 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.3)] backdrop-blur-md text-xs z-50">
          <p className="font-bold text-white mb-1 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
            <span>{data.fullName}</span>
          </p>
          <p className="text-cyan-300 font-mono text-[13px] font-bold">
            {data.count} {data.count === 1 ? 'uso' : 'usos'}
          </p>
          <p className="text-[10px] text-slate-400 mt-1">
            {data.count > 0 ? `${percentage}% de todas as ferramentas nos últimos 7 dias` : 'Sem uso registrado neste período'}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-950/90 border border-cyan-950/80 rounded-2xl p-4 sm:p-6 shadow-[0_0_35px_rgba(6,182,212,0.12)] space-y-5">
      {/* Widget Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cyan-950/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>Estatísticas de Uso</span>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/90 border border-cyan-500/30 px-2 py-0.5 rounded flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Últimos 7 dias
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Distribuição de ferramentas executadas por categoria de inteligência artificial
              </p>
            </div>
          </div>
        </div>

        {/* Filter Toggle & Timeline Modal Action */}
        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {onOpenTimeline && (
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                onOpenTimeline();
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 hover:text-white flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(6,182,212,0.25)] active:scale-95"
              title="Visualizar gráfico de evolução temporal por categoria"
            >
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>Evolução Temporal</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              setFilterActiveOnly(!filterActiveOnly);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-all ${
              filterActiveOnly
                ? 'bg-cyan-950 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                : 'bg-black/50 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Filter className="w-3 h-3" />
            <span>{filterActiveOnly ? 'Apenas Usadas' : 'Todas as 12 Categorias'}</span>
          </button>
        </div>
      </div>

      {/* Metric KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-black/60 border border-slate-850 rounded-xl p-3 sm:p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            <span>Total Execuções</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-400">
            {totalUses}
          </div>
          <div className="text-[10px] text-slate-500">Últimos 7 dias</div>
        </div>

        <div className="bg-black/60 border border-slate-850 rounded-xl p-3 sm:p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
            <span>Média Diária</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white">
            {dailyAverage}
          </div>
          <div className="text-[10px] text-slate-500">ferramentas / dia</div>
        </div>

        <div className="bg-black/60 border border-slate-850 rounded-xl p-3 sm:p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Categoria Líder</span>
          </div>
          <div className="text-xs sm:text-sm font-bold text-cyan-300 truncate font-sans" title={topCategory}>
            {topCategory}
          </div>
          <div className="text-[10px] text-slate-500">Maior frequência</div>
        </div>

        <div className="bg-black/60 border border-slate-850 rounded-xl p-3 sm:p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Categorias Ativas</span>
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-white">
            {activeCategoriesCount} <span className="text-xs text-slate-500 font-normal">/ 12</span>
          </div>
          <div className="text-[10px] text-slate-500">Com registros</div>
        </div>
      </div>

      {/* Recharts Bar Chart Container */}
      <div className="bg-black/50 border border-slate-850 rounded-xl p-3 sm:p-4 pt-5">
        {chartData.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center p-4 text-xs text-slate-500">
            <BarChart3 className="w-8 h-8 text-slate-700 mb-2" />
            <p className="text-slate-400 font-medium">Nenhum dado com os filtros selecionados</p>
            <p className="text-[11px] text-slate-600 mt-0.5">Alterne para "Todas as 12 Categorias" para ver o catálogo completo.</p>
          </div>
        ) : (
          <div className="w-full h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
              >
                <defs>
                  <linearGradient id="neonBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={1} />
                    <stop offset="100%" stopColor="#0891b2" stopOpacity={0.7} />
                  </linearGradient>
                  <linearGradient id="neonBarHover" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#67e8f9" stopOpacity={1} />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.9} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  stroke="#64748b"
                  fontSize={10}
                  tickLine={false}
                  axisLine={{ stroke: '#334155' }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                  height={35}
                />
                <YAxis
                  allowDecimals={false}
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#334155' }}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: 'rgba(6, 182, 212, 0.08)' }}
                />
                <Bar
                  dataKey="count"
                  name="Ferramentas Usadas"
                  fill="url(#neonBarGrad)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={40}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`bar-${index}`}
                      fill={entry.count > 0 ? 'url(#neonBarGrad)' : '#1e293b'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-2 text-center text-[10px] text-slate-500 flex items-center justify-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
          <span>Barras em azul neon indicam volume de execuções nas 12 categorias</span>
        </div>
      </div>
    </div>
  );
};
