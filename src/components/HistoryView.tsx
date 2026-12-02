import React, { useState } from 'react';
import { ToolExecutionHistoryItem, ChatMessage } from '../types';
import { History, Trash2, Copy, Check, MessageSquare, Zap, ExternalLink, TrendingUp, Sparkles, BarChart2 } from 'lucide-react';
import { UsageDashboard } from './UsageDashboard';
import { UsageStatisticsWidget } from './UsageStatisticsWidget';
import { CategoryTimelineAnalytics } from './CategoryTimelineAnalytics';
import { UsageTimelineAnalyticsModal } from './UsageTimelineAnalyticsModal';
import { copyTextSafely } from '../utils/clipboard';

interface HistoryViewProps {
  chatHistory: ChatMessage[];
  toolHistory: ToolExecutionHistoryItem[];
  onClearChatHistory: () => void;
  onClearToolHistory: () => void;
  onOpenChat: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  chatHistory,
  toolHistory,
  onClearChatHistory,
  onClearToolHistory,
  onOpenChat,
}) => {
  const [activeTab, setActiveTab] = useState<'tools' | 'chat' | 'timeline'>('tools');
  const [isTimelineModalOpen, setIsTimelineModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyText = (id: string, text: string) => {
    void copyTextSafely(text).then((ok) => {
      if (ok) {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      }
    });
  };

  return (
    <section className="py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
            <History className="w-3.5 h-3.5" />
            <span>Histórico de Atividades & Métricas</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Painel de Estatísticas e Histórico
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Monitore o consumo das 100 ferramentas de IA por categoria e acompanhe sua evolução ao longo do tempo.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('tools')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'tools'
                ? 'bg-cyan-400 text-black font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Ferramentas ({toolHistory.length})
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'chat'
                ? 'bg-cyan-400 text-black font-semibold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Chat Nexus ({chatHistory.length})
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'timeline'
                ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-semibold shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                : 'text-cyan-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Evolução Temporal</span>
          </button>
        </div>
      </div>

      {/* Visual Usage Dashboard with Recharts Bar Chart & CategoryTimelineAnalytics */}
      <UsageDashboard
        key={activeTab === 'timeline' ? 'timeline-view' : 'bars-view'}
        toolHistory={toolHistory}
        onOpenTimelineModal={() => setIsTimelineModalOpen(true)}
        defaultView={activeTab === 'timeline' ? 'timeline' : 'bars'}
      />

      {/* Tools Execution History */}
      {activeTab === 'tools' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Resultados gravados nesta sessão</span>
            {toolHistory.length > 0 && (
              <button
                onClick={onClearToolHistory}
                className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpar histórico de ferramentas</span>
              </button>
            )}
          </div>

          {toolHistory.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-slate-950/60 border border-slate-900 space-y-2">
              <Zap className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-sm font-semibold text-slate-300">Nenhuma execução registrada</h3>
              <p className="text-xs text-slate-500">
                Execute qualquer ferramenta para que os prompts e respostas fiquem arquivados aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {toolHistory.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm hover:border-cyan-900/60 transition-colors"
                >
                  <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{item.toolName}</span>
                      <span className="text-xs text-slate-500">·</span>
                      <span className="text-[11px] text-cyan-400">{item.category}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-500 font-mono">{item.timestamp}</span>
                      <button
                        onClick={() => copyText(item.id, item.result)}
                        className="px-2 py-1 text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded flex items-center gap-1 transition-colors"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3 h-3 text-cyan-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedId === item.id ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] text-slate-400 font-semibold mb-1">Prompt Enviado:</div>
                    <p className="text-xs text-slate-300 bg-black/60 p-2.5 rounded-lg border border-slate-900 font-sans">
                      {item.prompt}
                    </p>
                  </div>

                  <div>
                    <div className="text-[11px] text-cyan-400 font-semibold mb-1">Resultado:</div>
                    <div className="text-xs text-slate-300 bg-black/90 p-3 rounded-lg border border-slate-900 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                      {item.result}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Chat Messages History */}
      {activeTab === 'chat' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Conversas com Nexus</span>
            <div className="flex items-center gap-3">
              <button
                onClick={onOpenChat}
                className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Abrir chat completo</span>
              </button>
              {chatHistory.length > 0 && (
                <button
                  onClick={onClearChatHistory}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Limpar chat</span>
                </button>
              )}
            </div>
          </div>

          {chatHistory.length === 0 ? (
            <div className="p-10 text-center rounded-2xl bg-slate-950/60 border border-slate-900 space-y-3">
              <MessageSquare className="w-8 h-8 text-slate-600 mx-auto" />
              <h3 className="text-sm font-semibold text-slate-300">Nenhuma conversa recente</h3>
              <p className="text-xs text-slate-500">
                Envie uma mensagem na tela inicial ou abra a janela de chat para conversar com a IA.
              </p>
              <button
                type="button"
                onClick={onOpenChat}
                className="px-4 py-2 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold text-xs inline-flex items-center gap-1.5 transition-all active:scale-95"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Iniciar Conversa Agora</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {chatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-3.5 rounded-xl border text-xs leading-relaxed space-y-2 ${
                    msg.role === 'user'
                      ? 'bg-slate-950 border-cyan-900/60 text-slate-200'
                      : 'bg-black/90 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className={msg.role === 'user' ? 'text-cyan-400' : 'text-white'}>
                      {msg.role === 'user' ? 'Você' : 'IA NEXUS (Assistente Virtual)'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-mono text-[10px]">{msg.timestamp}</span>
                      <button
                        type="button"
                        onClick={() => copyText(msg.id, msg.text)}
                        className="px-2 py-1 text-[10px] bg-slate-900 hover:bg-cyan-950 border border-slate-800 hover:border-[#00e5ff]/50 text-slate-300 hover:text-[#00e5ff] rounded flex items-center gap-1 transition-colors"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3 h-3 text-cyan-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedId === msg.id ? 'Copiado' : 'Copiar'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={onOpenChat}
                        className="px-2 py-1 text-[10px] bg-[#00e5ff]/10 hover:bg-[#00e5ff] border border-[#00e5ff]/40 text-[#00e5ff] hover:text-black rounded font-bold transition-colors"
                      >
                        Responder
                      </button>
                    </div>
                  </div>
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Usage Timeline Analytics Modal (Recharts Over Time) */}
      {isTimelineModalOpen && (
        <UsageTimelineAnalyticsModal
          isOpen={isTimelineModalOpen}
          onClose={() => setIsTimelineModalOpen(false)}
          toolHistory={toolHistory}
        />
      )}
    </section>
  );
};
