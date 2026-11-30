import React, { useState, useEffect } from 'react';
import { AssistantTone } from '../types';
import {
  Sparkles,
  Send,
  ShieldCheck,
  Layers,
  ArrowRight,
  Sliders,
  Terminal,
  Globe,
  Gamepad2,
  ScanLine,
  Mic,
  MicOff,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';
import { PWAInstallButton } from './PWAInstallButton';
import { ROBOT_AVATARS, CATEGORY_ROBOT_AVATARS } from '../utils/robotAvatars';

interface HeroSectionProps {
  onSendMessage: (message: string, speakResponse?: boolean) => void;
  onExploreTools: () => void;
  onOpenSecurityScanner?: () => void;
  onOpenSiteBuilder?: () => void;
  onOpenGameBuilder?: () => void;
  onOpenUniversalScanner?: (mode?: 'document' | 'object' | 'qr') => void;
  isSending: boolean;
  currentTone: AssistantTone;
  onOpenSettings?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSendMessage,
  onExploreTools,
  onOpenSecurityScanner,
  onOpenSiteBuilder,
  onOpenGameBuilder,
  onOpenUniversalScanner,
  isSending,
  currentTone,
  onOpenSettings,
}) => {
  const [quickInput, setQuickInput] = useState('');
  const [showMicModal, setShowMicModal] = useState(false);

  const {
    isListening,
    isSupported: isMicSupported,
    errorMessage: micError,
    isPermissionDenied,
    interimTranscript,
    toggleListening,
    clearError: clearMicError,
    requestPermission,
  } = useSpeechRecognition();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim() || isSending) return;
    feedback.feedback('launch');
    onSendMessage(quickInput.trim(), false);
    setQuickInput('');
  };

  const handleHeroVoice = () => {
    feedback.feedback('click');
    clearMicError();
    toggleListening((transcript) => {
      const clean = transcript.trim();
      if (!clean) return;
      setQuickInput(clean);
      feedback.feedback('launch');
      onSendMessage(clean, true);
      setQuickInput('');
    });
  };

  const sampleQuickActions = [
    {
      label: 'Scanner Docs & Objetos',
      action: () => {
        if (onOpenUniversalScanner) {
          feedback.feedback('launch');
          onOpenUniversalScanner('document');
        } else {
          onSendMessage('Quero escanear documentos e objetos com inteligência artificial');
        }
      },
      icon: ScanLine,
      badge: 'Câmera + OCR',
      robot: ROBOT_AVATARS[1],
    },
    {
      label: 'Criador de Jogos HTML5',
      action: () => {
        if (onOpenGameBuilder) {
          feedback.feedback('launch');
          onOpenGameBuilder();
        } else {
          onSendMessage('Quero criar um jogo HTML5 completo com inteligência artificial gratuita');
        }
      },
      icon: Gamepad2,
      badge: 'Jogar Grátis',
      robot: ROBOT_AVATARS[4],
    },
    {
      label: 'Criador de Sites IA',
      action: () => {
        if (onOpenSiteBuilder) {
          feedback.feedback('launch');
          onOpenSiteBuilder();
        } else {
          onSendMessage('Quero criar um site completo em HTML com inteligência artificial gratuita');
        }
      },
      icon: Globe,
      badge: 'HTML Grátis',
      robot: ROBOT_AVATARS[2],
    },
    {
      label: 'Escanear link suspeito',
      action: () => {
        if (onOpenSecurityScanner) {
          feedback.feedback('click');
          onOpenSecurityScanner();
        } else {
          onSendMessage('Gostaria de verificar a segurança de um link suspeito');
        }
      },
      icon: ShieldCheck,
      badge: 'Ferramenta 079',
      robot: ROBOT_AVATARS[3],
    },
    {
      label: 'Explorar 16 categorias',
      action: () => {
        feedback.feedback('click');
        onExploreTools();
      },
      icon: Layers,
      badge: '100 Ferramentas',
      robot: CATEGORY_ROBOT_AVATARS[0],
    },
    {
      label: 'Refatorar código em Clean Arch',
      action: () => {
        feedback.feedback('click');
        onSendMessage('Como refatorar um módulo legado usando princípios de Clean Architecture e SOLID?');
      },
      icon: Terminal,
      badge: 'Ferramenta 081',
      robot: ROBOT_AVATARS[5],
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#000000] border-b border-cyan-950/60 pt-6 pb-12 sm:pb-16 lg:pb-20">
      {/* Neon Cybernetic Background Accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#00e5ff]/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none translate-x-1/3" />
      <div className="absolute inset-0 bg-[radial-gradient(#00e5ff_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.03] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Hero Copy & Actions */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-center lg:text-left">
            
            {/* Status Pill Badge */}
            <div className="inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1 rounded-full bg-black/80 border border-[#00e5ff]/40 shadow-[0_0_15px_rgba(0,229,255,0.25)] text-xs text-white">
              <img
                src="/pwa-192x192.png"
                alt="IA NEXUS"
                className="w-5 h-5 rounded-full object-cover border border-[#00e5ff]/70 bg-black"
              />
              <span className="font-semibold tracking-wide text-[#00e5ff]">IA NEXUS</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-300">100 Ferramentas · 16 Categorias</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
                Ecossistema Neural{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#00e5ff] to-cyan-300 drop-shadow-[0_0_20px_rgba(0,229,255,0.35)]">
                  Especializado
                </span>
              </h1>
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
                Produtividade, segurança digital e raciocínio de alta precisão. 
                Navegue pelas 100 ferramentas estruturadas em 16 categorias de domínio com 
                a assistência humana profissional da Nexus.
              </p>
            </div>

            {/* Quick Interactive Input Box with Nexus Voice Mic */}
            <form onSubmit={handleSend} className="relative max-w-xl mx-auto lg:mx-0 space-y-2">
              <div
                className={`relative group flex items-center bg-[#070b10] border rounded-2xl p-1.5 transition-all duration-200 shadow-[0_4px_25px_rgba(0,0,0,0.8)] ${
                  isListening
                    ? 'border-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.35)]'
                    : 'border-cyan-900/80 group-focus-within:border-[#00e5ff] focus-within:shadow-[0_0_25px_rgba(0,229,255,0.25)]'
                }`}
              >
                <div className="pl-2 shrink-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="IA NEXUS"
                    className="w-7 h-7 rounded-lg object-cover border border-[#00e5ff]/50 bg-black"
                  />
                </div>
                <input
                  type="text"
                  value={isListening && interimTranscript ? interimTranscript : quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder={
                    isListening
                      ? 'Nexus ouvindo você falar...'
                      : 'Digite ou fale no microfone para o Nexus responder...'
                  }
                  disabled={isSending}
                  className="w-full bg-transparent border-0 px-3 py-2.5 text-sm sm:text-base text-white placeholder-slate-500 focus:outline-none focus:ring-0 disabled:opacity-50"
                />
                {isMicSupported && (
                  <button
                    type="button"
                    onClick={handleHeroVoice}
                    disabled={isSending}
                    className={`mr-1.5 w-10 h-10 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                      isListening
                        ? 'bg-rose-600 text-white border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.65)] animate-pulse'
                        : 'bg-cyan-950/70 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/50'
                    }`}
                    title={isListening ? 'Parar microfone' : 'Falar com Nexus por voz'}
                    aria-label={isListening ? 'Parar microfone' : 'Falar com Nexus por voz'}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!quickInput.trim() || isSending}
                  className="px-4 py-2.5 bg-[#00e5ff] hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-600 text-black font-semibold rounded-xl text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(0,229,255,0.4)] disabled:shadow-none active:scale-95 shrink-0"
                >
                  <span>{isSending ? 'Processando' : 'Perguntar'}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              {micError && (
                <MicErrorNotice
                  message={micError}
                  isPermissionDenied={isPermissionDenied}
                  onRetryPermission={requestPermission}
                  onOpenHelp={() => setShowMicModal(true)}
                  onDismiss={clearMicError}
                />
              )}
            </form>

            {/* Prominent Download App CTA right above the fold */}
            <PWAInstallButton variant="hero" />

            {/* Quick Direct Triggers / Suggested Prompts — Rounded Robot Buttons */}
            <div className="space-y-2.5">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-mono text-center lg:text-left">
                Ações Rápidas em Destaque
              </div>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
                {sampleQuickActions.map((action, i) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={action.action}
                      className="group flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 bg-[#06101a] hover:bg-[#0a1d2e] border border-[#00e5ff]/45 hover:border-[#00e5ff] rounded-full text-xs text-slate-100 hover:text-white shadow-[0_0_14px_rgba(0,229,255,0.12)] hover:shadow-[0_0_22px_rgba(0,229,255,0.35)] transition-all active:scale-95"
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden border border-[#00e5ff]/75 bg-black shrink-0">
                        <img
                          src={action.robot}
                          alt={`Robô ${action.label}`}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                      <div className="text-left leading-tight">
                        <div className="font-bold text-white group-hover:text-[#00e5ff] transition-colors flex items-center gap-1">
                          <Icon className="w-3 h-3 text-[#00e5ff] shrink-0" />
                          <span>{action.label}</span>
                        </div>
                        <div className="text-[10px] font-mono text-[#00e5ff]/80">
                          {action.badge}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Metric Strip Highlights — Rounded Robot Action Cards */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-3 max-w-lg mx-auto lg:mx-0 text-left border-t border-slate-900">
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('launch');
                  onExploreTools();
                }}
                className="group p-3 bg-[#06101a] hover:bg-[#0a1d2e] border border-[#00e5ff]/40 hover:border-[#00e5ff] rounded-3xl text-left transition-all active:scale-95 shadow-[0_0_14px_rgba(0,229,255,0.1)] hover:shadow-[0_0_22px_rgba(0,229,255,0.32)] flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-[#00e5ff]/75 bg-black shrink-0">
                    <img
                      src={CATEGORY_ROBOT_AVATARS[1]}
                      alt="Robô 100 Ferramentas"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="text-lg sm:text-2xl font-black font-mono text-[#00e5ff]">100</div>
                </div>
                <div>
                  <div className="text-[11px] text-white font-semibold leading-tight">Ferramentas Ativas</div>
                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#00e5ff]">
                    <span>Abrir</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  onExploreTools();
                }}
                className="group p-3 bg-[#06101a] hover:bg-[#0a1d2e] border border-[#00e5ff]/40 hover:border-[#00e5ff] rounded-3xl text-left transition-all active:scale-95 shadow-[0_0_14px_rgba(0,229,255,0.1)] hover:shadow-[0_0_22px_rgba(0,229,255,0.32)] flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-[#00e5ff]/75 bg-black shrink-0">
                    <img
                      src={CATEGORY_ROBOT_AVATARS[2]}
                      alt="Robô 16 Categorias"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="text-lg sm:text-2xl font-black font-mono text-white group-hover:text-[#00e5ff] transition-colors">16</div>
                </div>
                <div>
                  <div className="text-[11px] text-white font-semibold leading-tight">Categorias</div>
                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#00e5ff]">
                    <span>Explorar</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  feedback.feedback('launch');
                  if (onOpenSecurityScanner) {
                    onOpenSecurityScanner();
                  } else {
                    onExploreTools();
                  }
                }}
                className="group p-3 bg-[#06101a] hover:bg-[#0a1d2e] border border-[#00e5ff]/40 hover:border-[#00e5ff] rounded-3xl text-left transition-all active:scale-95 shadow-[0_0_14px_rgba(0,229,255,0.1)] hover:shadow-[0_0_22px_rgba(0,229,255,0.32)] flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-[#00e5ff]/75 bg-black shrink-0">
                    <img
                      src={CATEGORY_ROBOT_AVATARS[4]}
                      alt="Robô AI Antivírus"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                  <div className="text-lg sm:text-2xl font-black font-mono text-[#00e5ff]">#079</div>
                </div>
                <div>
                  <div className="text-[11px] text-white font-semibold leading-tight">AI Antivírus</div>
                  <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#00e5ff]">
                    <span>Escanear</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>
            </div>

          </div>

          {/* Right Column: Professional Human Assistant Image in Modern Tech Environment (NO ROBOTS) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-sm sm:max-w-md">
              
              {/* Outer Cyber Glow Frame */}
              <div className="absolute -inset-1 bg-gradient-to-b from-[#00e5ff] via-cyan-600/40 to-transparent rounded-3xl blur-lg opacity-40 group-hover:opacity-75 transition duration-500" />
              
              <div className="relative rounded-3xl overflow-hidden bg-[#03070d] border border-[#00e5ff]/30 shadow-[0_0_35px_rgba(0,229,255,0.2)]">
                {/* Real Human Professional Photography */}
                <div className="relative aspect-square overflow-hidden bg-slate-950">
                  <img
                    src="/src/assets/images/nexus_virtual_assistant_1793917816972.jpg"
                    alt="Nexus - Assistente Virtual Profissional"
                    className="w-full h-full object-cover object-top scale-105 hover:scale-100 transition-transform duration-700"
                    loading="eager"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90" />
                </div>

                {/* Overlay Card: Human Professional Identity & Status */}
                <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 bg-gradient-to-t from-black via-black/95 to-transparent space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#00e5ff] animate-ping" />
                        <span className="text-xs font-mono text-[#00e5ff] font-bold uppercase tracking-wider">
                          Nexus Online
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                        Especialista em IA Aplicada
                      </h3>
                    </div>

                    {onOpenSettings && (
                      <button
                        type="button"
                        onClick={onOpenSettings}
                        className="p-2 rounded-xl bg-slate-900/80 hover:bg-[#00e5ff]/10 border border-slate-800 hover:border-[#00e5ff]/50 text-slate-300 hover:text-[#00e5ff] transition-colors"
                        title="Ajustar Tom e Preferências"
                      >
                        <Sliders className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80 text-slate-400">
                    <span className="flex items-center gap-1">
                      <span className="text-[#00e5ff]">Tom:</span> {currentTone}
                    </span>
                    <span className="font-mono text-[11px] text-cyan-400/80">
                      NEXUS IA Gratuita
                    </span>
                  </div>

                  {/* Direct button to explore tools */}
                  <div className="pt-1 space-y-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          feedback.feedback('click');
                          onExploreTools();
                        }}
                        className="flex-1 py-2 px-3 bg-[#00e5ff]/10 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/40 hover:border-[#00e5ff] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-[0_0_15px_rgba(0,229,255,0.2)]"
                      >
                        <span>Ver Catálogo (100)</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>

                      {onOpenSecurityScanner && (
                        <button
                          type="button"
                          onClick={() => {
                            feedback.feedback('click');
                            onOpenSecurityScanner();
                          }}
                          className="py-2 px-3 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-900 hover:border-cyan-500 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-all"
                          title="Abrir Scanner Preditivo de Links"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Scanner #079</span>
                        </button>
                      )}
                    </div>

                    {(onOpenSiteBuilder || onOpenGameBuilder || onOpenUniversalScanner) && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          {onOpenSiteBuilder && (
                            <button
                              type="button"
                              onClick={() => {
                                feedback.feedback('launch');
                                onOpenSiteBuilder();
                              }}
                              className="py-2 px-2.5 bg-[#050b14] hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/50 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-[0_0_12px_rgba(0,229,255,0.2)]"
                            >
                              <Globe className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Criador de Sites</span>
                            </button>
                          )}
                          {onOpenGameBuilder && (
                            <button
                              type="button"
                              onClick={() => {
                                feedback.feedback('launch');
                                onOpenGameBuilder();
                              }}
                              className="py-2 px-2.5 bg-[#050b14] hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/50 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-[0_0_12px_rgba(0,229,255,0.2)]"
                            >
                              <Gamepad2 className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">Criador de Jogos</span>
                            </button>
                          )}
                        </div>

                        {onOpenUniversalScanner && (
                          <button
                            type="button"
                            onClick={() => {
                              feedback.feedback('launch');
                              onOpenUniversalScanner('document');
                            }}
                            className="w-full py-2.5 px-3 bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-[0_0_18px_rgba(0,229,255,0.4)] active:scale-95"
                          >
                            <ScanLine className="w-4 h-4 shrink-0" />
                            <span>Escanear Documentos e Objetos</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>

      <MicrophonePermissionModal
        isOpen={showMicModal}
        onClose={() => {
          setShowMicModal(false);
          clearMicError();
        }}
        onPermissionGranted={() => {
          clearMicError();
          setShowMicModal(false);
        }}
      />
    </section>
  );
};
