import React, { useState } from 'react';
import { Send, Sparkles, MessageSquare, ArrowRight, Zap, CheckCircle, Sliders, Mic, MicOff, AlertCircle } from 'lucide-react';
import { feedback } from '../utils/feedback';
import { AssistantTone } from '../types';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';
import nexusRobotHandImg from '../assets/images/nexus_robot_hand_1796154775424.jpg';
import nexusOrbImg from '../assets/images/nexus_project_showcase_1796064628901.jpg';

interface AssistantHeroProps {
  onSendMessage: (msg: string) => void;
  onExploreTools: () => void;
  isSending?: boolean;
  currentTone?: AssistantTone;
  onOpenSettings?: () => void;
}

export const AssistantHero: React.FC<AssistantHeroProps> = ({
  onSendMessage,
  onExploreTools,
  isSending = false,
  currentTone = 'Profissional',
  onOpenSettings,
}) => {
  const [quickInput, setQuickInput] = useState('');
  const [isPermModalOpen, setIsPermModalOpen] = useState(false);
  const {
    isListening,
    isSupported,
    errorMessage,
    isPermissionDenied,
    stopListening,
    toggleListening,
    clearError,
    requestPermission,
  } = useSpeechRecognition();

  const quickPrompts = [
    'O que posso criar com as 100 ferramentas?',
    'Quero gerar um roteiro de vídeo para Reels',
    'Como refatorar um código React para Clean Code?',
    'Sugira uma estratégia de marketing para SaaS',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim() || isSending) return;
    feedback.feedback('launch');
    onSendMessage(quickInput.trim());
    setQuickInput('');
  };

  return (
    <section className="relative pt-4 pb-8 sm:py-10 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background ambient lighting effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-600/10 blur-[130px] pointer-events-none rounded-full" />
      <div className="absolute -top-24 right-10 w-72 h-72 bg-blue-600/10 blur-[100px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto">
        {/* Main Grid: Assistant Visual Card & Conversational Pitch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Column: Virtual Human Assistant Showcase Card */}
          <div className="lg:col-span-5 flex justify-center order-1 lg:order-1">
            <div className="relative w-full max-w-sm sm:max-w-md group">
              {/* Neon border glow container */}
              <div className="relative rounded-2xl p-1 bg-gradient-to-b from-cyan-500/40 via-cyan-900/20 to-black/80 shadow-[0_0_35px_rgba(6,182,212,0.25)]">
                <div className="relative rounded-xl overflow-hidden bg-slate-950">
                  <img
                    src={nexusRobotHandImg}
                    alt="Robô IA NEXUS"
                    className="w-full h-44 sm:h-56 object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div
                    className="pointer-events-none absolute left-[72%] top-[41%] w-[36%] aspect-square mix-blend-screen animate-nexus-float"
                    style={{ perspective: '700px' }}
                  >
                    <div className="relative w-full h-full animate-nexus-spin-3d">
                      <img
                        src={nexusOrbImg}
                        alt="Holograma N IA NEXUS girando"
                        className="w-full h-full object-cover scale-[1.55] nexus-orb-mask drop-shadow-[0_0_16px_rgba(0,229,255,0.95)]"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>

                  {/* Gradient contrast scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />

                  {/* Overlay Assistant Badge & Information */}
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold text-lg tracking-wide">Nexus</span>
                        <span className="text-xs text-cyan-300 font-mono flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5 text-cyan-400 inline" />
                          Assistente Virtual
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {onOpenSettings && (
                          <button
                            type="button"
                            onClick={() => {
                              feedback.feedback('click');
                              onOpenSettings();
                            }}
                            className="text-[11px] font-mono text-cyan-300 hover:text-white px-2 py-0.5 rounded bg-cyan-950/90 border border-cyan-500/40 hover:border-cyan-400 flex items-center gap-1 transition-all active:scale-95"
                            title="Clique para alterar o tom de voz da Nexus"
                          >
                            <Sliders className="w-2.5 h-2.5" />
                            <span>Tom: {currentTone}</span>
                          </button>
                        )}
                        <span className="text-[11px] font-mono text-cyan-400 px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/30">
                          IA Ativa
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 line-clamp-2">
                      Conectada a 100 ferramentas de inteligência artificial especializadas para você.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Title, Quick Chat & Platform Presentation */}
          <div className="lg:col-span-7 order-2 lg:order-2 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 mb-2 tracking-widest uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Central de Inteligência Artificial</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
                NEXUS <span className="text-cyan-400 neon-text-glow">AI 100</span>
              </h1>
              <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Um ecossistema definitivo reunindo 100 ferramentas de ponta em 12 categorias com assistente virtual em tempo real e arquitetura pronta para conexões de API.
              </p>
            </div>

            {/* Direct Conversational AI Input Field */}
            <div className="bg-slate-950/90 border border-cyan-950 rounded-xl p-3 sm:p-4 shadow-[0_0_25px_rgba(6,182,212,0.1)] focus-within:border-cyan-500/60 focus-within:shadow-[0_0_25px_rgba(6,182,212,0.25)] transition-all">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                  <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Conversar agora com Nexus:</span>
                </div>
                {isListening && (
                  <span className="text-[11px] font-mono text-cyan-300 flex items-center gap-1.5 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                    Ouvindo voz...
                  </span>
                )}
              </div>

              {/* Speech Recognition Error Alert */}
              {errorMessage && (
                <div className="mb-2 animate-fadeIn">
                  <MicErrorNotice
                    message={errorMessage}
                    isPermissionDenied={isPermissionDenied}
                    onRetryPermission={requestPermission}
                    onOpenHelp={() => setIsPermModalOpen(true)}
                    onDismiss={clearError}
                    compact
                  />
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex gap-2 items-center">
                <div className="relative flex-1 flex items-center">
                  <input
                    type="text"
                    value={quickInput}
                    onChange={(e) => setQuickInput(e.target.value)}
                    placeholder={
                      isListening
                        ? 'Ouvindo sua voz... Fale agora...'
                        : 'Pergunte qualquer coisa ou use o microfone...'
                    }
                    className={`w-full bg-black/60 border rounded-lg pl-3.5 pr-10 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none transition-colors ${
                      isListening
                        ? 'border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.3)] ring-1 ring-cyan-400/50'
                        : 'border-slate-800 focus:border-cyan-400'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      toggleListening((transcript) => {
                        setQuickInput((prev) =>
                          prev.trim() ? `${prev.trim()} ${transcript}` : transcript
                        );
                      });
                    }}
                    disabled={isSending}
                    className={`absolute right-1.5 p-1.5 rounded-md transition-all active:scale-90 ${
                      isListening
                        ? 'bg-rose-500 text-white shadow-[0_0_12px_rgba(244,63,94,0.7)] animate-pulse'
                        : isSupported
                        ? 'text-slate-400 hover:text-cyan-400 hover:bg-slate-900'
                        : 'text-slate-600 opacity-40 cursor-not-allowed'
                    }`}
                    title={
                      !isSupported
                        ? 'Reconhecimento de voz não suportado neste navegador'
                        : isPermissionDenied
                        ? 'Microfone bloqueado. Toque para ver como liberar'
                        : isListening
                        ? 'Ouvindo... Clique para concluir'
                        : 'Falar por voz com microfone (Speech Recognition)'
                    }
                    aria-label={isListening ? 'Parar gravação' : 'Falar por voz'}
                  >
                    {isListening ? (
                      <MicOff className="w-4 h-4 text-white" />
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!quickInput.trim() || isSending}
                  className="px-4 py-2.5 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 disabled:hover:bg-cyan-400 text-black font-semibold text-xs sm:text-sm rounded-lg flex items-center gap-1.5 shrink-0 shadow-[0_0_12px_rgba(6,182,212,0.4)] active:scale-[0.98] transition-all min-h-[40px]"
                >
                  <span className="hidden sm:inline">{isSending ? 'Enviando...' : 'Enviar'}</span>
                  <Send className="w-3.5 h-3.5 text-black" />
                </button>
              </form>

              {/* Quick Prompt Suggestions */}
              <div className="mt-3 flex flex-wrap gap-1.5 items-center">
                <span className="text-[11px] text-slate-500 mr-1">Exemplos rápidos:</span>
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      feedback.feedback('click');
                      onSendMessage(prompt);
                    }}
                    className="text-[11px] bg-slate-900/90 hover:bg-cyan-950/60 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-700/50 rounded-md px-2.5 py-1 text-left transition-colors whitespace-nowrap active:scale-95"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3">
                <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-400 tabular-nums">100</div>
                <div className="text-xs text-slate-400 mt-0.5">Ferramentas de IA</div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3">
                <div className="text-xl sm:text-2xl font-bold font-mono text-white tabular-nums">12</div>
                <div className="text-xs text-slate-400 mt-0.5">Categorias Chave</div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3">
                <div className="text-xl sm:text-2xl font-bold font-mono text-cyan-400 flex items-center gap-1">
                  <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400" />
                  <span>Ativo</span>
                </div>
                <div className="text-xs text-slate-400 mt-0.5">IA Gratuita Ativa</div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-3 flex flex-col justify-between">
                <button
                  onClick={() => {
                    feedback.feedback('click');
                    onExploreTools();
                  }}
                  className="w-full text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center justify-between group pt-1 active:scale-95 transition-transform"
                >
                  <span>Ver todas</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <div className="text-[11px] text-slate-500 mt-1">Navegação Completa</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Guided Microphone Permission Modal for Android & Desktop */}
      {isPermModalOpen && (
        <MicrophonePermissionModal
          isOpen={isPermModalOpen}
          onClose={() => setIsPermModalOpen(false)}
          onPermissionGranted={() => {
            clearError();
            toggleListening((transcript) => {
              setQuickInput((prev) =>
                prev.trim() ? `${prev.trim()} ${transcript}` : transcript
              );
            });
          }}
        />
      )}
    </section>
  );
};
