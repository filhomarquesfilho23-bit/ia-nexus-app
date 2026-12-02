import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Search,
  Sparkles,
  ArrowRight,
  ExternalLink,
  BookOpen,
  Cpu,
  Compass,
  RefreshCw,
  Image as ImageIcon,
  Video,
  Globe,
  Gamepad2,
  Music,
  GraduationCap,
  Copy,
  Check,
  HardHat,
  Crosshair,
} from 'lucide-react';
import { AITool } from '../types';
import { LibraryAITool } from '../data/aiLibraryData';
import {
  searchAllNexusAIs,
  fetchSupportAITeaching,
  SupportSearchResult,
  BuiltinModuleId,
} from '../services/supportAIService';
import { getToolRobotImage, ROBOT_AVATARS } from '../utils/robotAvatars';
import { BlinkingRobotAvatar } from './BlinkingRobotAvatar';
import { feedback } from '../utils/feedback';
import { copyTextSafely } from '../utils/clipboard';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import {
  speakAsNexus,
  stopNexusSpeech,
  isSpeechSynthesisSupported,
  unlockNexusVoice,
} from '../utils/nexusVoice';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';

export interface SupportAIConnectors {
  onSelectTool: (tool: AITool, autoStartVoice?: boolean) => void;
  onSelectLibraryTool: (tool: LibraryAITool) => void;
  onHighlightCatalogTools?: (toolIds: string[], primaryToolId?: string) => void;
  onOpenLibrary: () => void;
  onOpenToolsCatalog: (searchQuery?: string) => void;
  onOpenSiteBuilder: () => void;
  onOpenGameBuilder: () => void;
  onOpenSecurityScanner: () => void;
  onOpenChat: () => void;
  onOpenAgenteTela: () => void;
  onOpenSettings: () => void;
}

interface SupportAIModalProps extends SupportAIConnectors {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  autoSpeakInitial?: boolean;
  speechRate?: number;
}

const QUICK_TOPICS = [
  { label: 'Pesquisar', query: 'Pesquisar qualquer IA ou assunto no catálogo', icon: Search },
  { label: 'Criar Vídeo', query: 'Criar Vídeo completo com roteiro, storyboard e legendas', icon: Video },
  { label: 'Projeto de Obra', query: 'Projeto de Obra com planta, orçamento, cronograma e 3D', icon: HardHat },
  { label: 'Criar Site', query: 'Criar Site profissional completo em HTML, UX e SEO', icon: Globe },
  { label: 'Robô que cria foto', query: 'quero encontrar robo que cria foto e imagem', icon: ImageIcon },
  { label: 'Criar jogo HTML5', query: 'quero criar um jogo html5', icon: Gamepad2 },
  { label: 'Criar música e voz', query: 'quero ia para criar musica e voz', icon: Music },
  { label: 'Ensinar usar tudo', query: 'ensinar como usar tudo no aplicativo', icon: GraduationCap },
];

export const SupportAIModal: React.FC<SupportAIModalProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
  autoSpeakInitial = true,
  speechRate = 1.04,
  onSelectTool,
  onSelectLibraryTool,
  onHighlightCatalogTools,
  onOpenLibrary,
  onOpenToolsCatalog,
  onOpenSiteBuilder,
  onOpenGameBuilder,
  onOpenSecurityScanner,
  onOpenChat,
  onOpenAgenteTela,
  onOpenSettings,
}) => {
  const [inputValue, setInputValue] = useState(initialQuery);
  const [result, setResult] = useState<SupportSearchResult>(() => searchAllNexusAIs(initialQuery || 'ensinar tudo'));
  const [aiTeachingText, setAiTeachingText] = useState('');
  const [isEnrichingAI, setIsEnrichingAI] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copiedAnswer, setCopiedAnswer] = useState(false);
  const [showMicModal, setShowMicModal] = useState(false);

  const requestIdRef = useRef(0);
  const autoSpeakRef = useRef(autoSpeak);
  const speechRateRef = useRef(speechRate);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    autoSpeakRef.current = autoSpeak;
  }, [autoSpeak]);

  useEffect(() => {
    speechRateRef.current = speechRate;
  }, [speechRate]);

  const {
    isListening,
    isSupported: isMicSupported,
    errorMessage: micError,
    isPermissionDenied,
    interimTranscript,
    toggleListening,
    stopListening,
    clearError: clearMicError,
    requestPermission,
  } = useSpeechRecognition();

  const speakText = useCallback((text: string, force = false) => {
    const clean = text.replace(/[*#`]/g, '').trim();
    if (!clean || !isSpeechSynthesisSupported()) return;
    if (!autoSpeakRef.current && !force) return;
    speakAsNexus(clean, {
      rate: speechRateRef.current,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  }, []);

  const runSupportQuery = useCallback(
    async (rawQuery: string, shouldSpeak = true) => {
      const q = rawQuery.trim();
      const jobId = ++requestIdRef.current;

      setInputValue(q);
      const searchRes = searchAllNexusAIs(q || 'ensinar tudo');
      setResult(searchRes);
      setAiTeachingText('');
      bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });

      if (shouldSpeak) {
        speakText(searchRes.spokenAnswer);
      }

      if (!q) return;

      setIsEnrichingAI(true);
      try {
        const detailed = await fetchSupportAITeaching(searchRes);
        if (requestIdRef.current === jobId && detailed.trim()) {
          setAiTeachingText(detailed.trim());
        }
      } catch {
        // Mantém o guia instantâneo já exibido e falado sem erro ao usuário
      } finally {
        if (requestIdRef.current === jobId) {
          setIsEnrichingAI(false);
        }
      }
    },
    [speakText]
  );

  useEffect(() => {
    if (isOpen) {
      void runSupportQuery(initialQuery, autoSpeakInitial && Boolean(initialQuery.trim()));
    } else {
      requestIdRef.current += 1;
      stopNexusSpeech();
      stopListening();
      setIsSpeaking(false);
      setIsEnrichingAI(false);
    }
    return () => {
      stopNexusSpeech();
    };
  }, [isOpen, initialQuery, autoSpeakInitial, runSupportQuery, stopListening]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    unlockNexusVoice();
    feedback.feedback('launch');
    void runSupportQuery(inputValue || 'ensinar tudo', true);
  };

  const handleVoiceAsk = () => {
    unlockNexusVoice();
    feedback.feedback('click');
    stopNexusSpeech();
    setIsSpeaking(false);
    clearMicError();
    toggleListening((spoken) => {
      const clean = spoken.trim();
      if (!clean) return;
      feedback.feedback('launch');
      void runSupportQuery(clean, true);
    });
  };

  const handleToggleSpeak = () => {
    if (!isSpeechSynthesisSupported()) return;
    unlockNexusVoice();
    feedback.feedback('click');
    if (isSpeaking) {
      stopNexusSpeech();
      setIsSpeaking(false);
      return;
    }
    const textToRead = aiTeachingText || result.spokenAnswer;
    speakText(textToRead, true);
  };

  const handleOpenModule = (moduleId: BuiltinModuleId) => {
    feedback.feedback('launch');
    stopNexusSpeech();
    onClose();
    switch (moduleId) {
      case 'site-builder':
        onOpenSiteBuilder();
        break;
      case 'game-builder':
        onOpenGameBuilder();
        break;
      case 'security-scanner':
        onOpenSecurityScanner();
        break;
      case 'tools-catalog':
        onOpenToolsCatalog(result.query);
        break;
      case 'ai-library':
        onOpenLibrary();
        break;
      case 'chat':
        onOpenChat();
        break;
      case 'agente-tela':
        onOpenAgenteTela();
        break;
      case 'settings':
        onOpenSettings();
        break;
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="support-ai-modal-title"
    >
      <div className="relative w-full max-w-5xl max-h-[94vh] bg-[#03070d] border border-[#00e5ff]/60 rounded-3xl shadow-[0_0_55px_rgba(0,229,255,0.3)] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-black/90 border-b border-cyan-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <BlinkingRobotAvatar
              src={ROBOT_AVATARS[0]}
              alt="IA de Suporte IA NEXUS"
              colorIndex={0}
              className="w-11 h-11 shrink-0"
              loading="eager"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="support-ai-modal-title"
                  className="text-base sm:text-xl font-black text-white tracking-tight truncate"
                >
                  IA de Suporte Universal
                </h2>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cyan-950/90 border border-[#00e5ff]/50 text-[10px] font-mono font-bold text-[#00e5ff]">
                  {result.totalConnectedCount} IAs Conectadas
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Ensina a fazer tudo, pesquisa em todas as IAs e responde por voz
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {isSpeechSynthesisSupported() && (
              <button
                type="button"
                onClick={() => {
                  unlockNexusVoice();
                  feedback.feedback('click');
                  if (autoSpeak) {
                    stopNexusSpeech();
                    setIsSpeaking(false);
                    setAutoSpeak(false);
                  } else {
                    setAutoSpeak(true);
                  }
                }}
                className={`min-h-[40px] px-2.5 sm:px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                  autoSpeak
                    ? 'bg-cyan-950/90 text-[#00e5ff] border-[#00e5ff]/70 shadow-[0_0_12px_rgba(0,229,255,0.25)]'
                    : 'bg-slate-900/90 text-slate-400 border-slate-800 hover:text-white'
                }`}
                title={autoSpeak ? 'Resposta automática por voz ativada' : 'Ativar resposta por voz'}
              >
                {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span className="hidden sm:inline">{autoSpeak ? 'Voz Ativa' : 'Voz Muda'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                stopNexusSpeech();
                onClose();
              }}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-slate-900 hover:bg-cyan-950/70 border border-slate-800 hover:border-[#00e5ff]/60 text-slate-400 hover:text-white transition-colors"
              aria-label="Fechar IA de Suporte"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search + Voice Bar */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#050b14] border-b border-cyan-950/70 space-y-2.5 shrink-0">
          <form onSubmit={handleSubmit} className="space-y-1.5">
            <div
              className={`flex items-center gap-1.5 p-1.5 rounded-2xl bg-black border transition-all ${
                isListening
                  ? 'border-rose-500 shadow-[0_0_24px_rgba(244,63,94,0.35)]'
                  : 'border-[#00e5ff]/55 focus-within:border-[#00e5ff] focus-within:shadow-[0_0_24px_rgba(0,229,255,0.28)]'
              }`}
            >
              <Search className="w-4 h-4 text-[#00e5ff] ml-2 shrink-0" />
              <input
                type="text"
                value={isListening && interimTranscript ? interimTranscript : inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={
                  isListening
                    ? 'Ouvindo você falar... ex: quero robô que cria foto'
                    : 'Pergunte ou pesquise qualquer IA... Ex: quero robô que cria foto'
                }
                className="flex-1 min-w-0 bg-transparent px-2 py-2 text-xs sm:text-sm text-white placeholder-slate-400 outline-none"
              />
              {isMicSupported && (
                <button
                  type="button"
                  onClick={handleVoiceAsk}
                  className={`min-h-[40px] px-3 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-all shrink-0 ${
                    isListening
                      ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                      : 'bg-cyan-950/80 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/60'
                  }`}
                  title={isListening ? 'Parar microfone' : 'Falar pedido por voz'}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  <span className="hidden sm:inline">{isListening ? 'Ouvindo...' : 'Falar'}</span>
                </button>
              )}
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-xs sm:text-sm flex items-center gap-1.5 shadow-[0_0_18px_rgba(0,229,255,0.4)] active:scale-95 transition-all shrink-0"
              >
                <span>Pesquisar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {micError && (
              <MicErrorNotice
                message={micError}
                isPermissionDenied={isPermissionDenied}
                onRetryPermission={requestPermission}
                onOpenHelp={() => setShowMicModal(true)}
                onDismiss={clearMicError}
                compact
              />
            )}
          </form>

          {/* Quick Teaching & Search Shortcuts */}
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TOPICS.map((topic) => {
              const Icon = topic.icon;
              return (
                <button
                  key={topic.label}
                  type="button"
                  onClick={() => {
                    unlockNexusVoice();
                    feedback.feedback('launch');
                    void runSupportQuery(topic.query, true);
                  }}
                  className="group px-2.5 py-1.5 rounded-xl bg-black/80 hover:bg-[#00e5ff] text-slate-200 hover:text-black border border-cyan-950 hover:border-[#00e5ff] text-[11px] font-semibold flex items-center gap-1.5 transition-all active:scale-95"
                >
                  <Icon className="w-3.5 h-3.5 text-[#00e5ff] group-hover:text-black shrink-0" />
                  <span>{topic.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Results & Teaching Content */}
        <div ref={bodyRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Voice & Step-by-Step Answer Banner */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#041829] via-[#040e19] to-black border-2 border-[#00e5ff]/75 shadow-[0_0_32px_rgba(0,229,255,0.22)] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    isSpeaking ? 'bg-[#00e5ff] animate-ping' : 'bg-emerald-400'
                  }`}
                />
                <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-[#00e5ff] truncate">
                  {isSpeaking ? 'Falando Resposta...' : result.intentLabel}
                </span>
                {isEnrichingAI && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-cyan-300">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Detalhando tutorial...</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const txt = aiTeachingText || result.spokenAnswer;
                    void copyTextSafely(txt).then((ok) => {
                      if (ok) {
                        feedback.feedback('execute');
                        setCopiedAnswer(true);
                        window.setTimeout(() => setCopiedAnswer(false), 2000);
                      }
                    });
                  }}
                  className="min-h-[38px] px-3 rounded-xl bg-slate-900 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/60 text-xs font-extrabold flex items-center gap-1.5 transition-all"
                >
                  {copiedAnswer ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedAnswer ? 'Copiado!' : 'Copiar'}</span>
                </button>

                {isSpeechSynthesisSupported() && (
                  <button
                    type="button"
                    onClick={handleToggleSpeak}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                      isSpeaking
                        ? 'bg-rose-600 hover:bg-rose-500 text-white'
                        : 'bg-[#00ffff] hover:bg-cyan-200 text-black shadow-[0_0_16px_rgba(0,255,255,0.45)]'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>Parar Voz</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Ouvir Explicação</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="text-xs sm:text-sm text-slate-100 leading-relaxed whitespace-pre-wrap">
              {aiTeachingText || result.spokenAnswer}
            </div>

            {!aiTeachingText && (
              <div className="pt-2 border-t border-cyan-950/70 text-[11px] sm:text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                {result.instantGuide.replace(/\*\*/g, '')}
              </div>
            )}
          </div>

          {/* 1. Built-in App Modules Connected */}
          {result.modules.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-bold text-[#00e5ff] uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="w-4 h-4" />
                  <span>Módulos Diretos do Aplicativo ({result.modules.length})</span>
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.modules.map((mod) => (
                  <div
                    key={mod.id}
                    className="p-3.5 rounded-2xl bg-[#050b14] border border-[#00e5ff]/40 hover:border-[#00e5ff] flex flex-col justify-between gap-3 transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white">{mod.title}</span>
                        <span className="text-[10px] font-mono font-bold text-[#00e5ff] bg-cyan-950/80 px-2 py-0.5 rounded-md border border-[#00e5ff]/35 shrink-0">
                          {mod.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-snug">{mod.subtitle}</p>
                      <p className="text-[11px] text-slate-400 leading-snug pt-0.5">{mod.howToUse}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenModule(mod.id)}
                      className="w-full min-h-[40px] px-3 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                    >
                      <span>{mod.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Connected Internal Robot Tools (100 Ferramentas) */}
          {result.internalTools.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[#00ffff]" />
                  <span>Robôs Conectados · 100 Ferramentas ({result.internalTools.length})</span>
                </h3>
                <div className="flex items-center gap-2">
                  {onHighlightCatalogTools && (
                    <button
                      type="button"
                      onClick={() => {
                        feedback.feedback('launch');
                        stopNexusSpeech();
                        onClose();
                        onHighlightCatalogTools(
                          result.internalTools.map((t) => t.id),
                          result.internalTools[0]?.id
                        );
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#00ffff] hover:bg-cyan-200 text-black font-extrabold text-[11px] flex items-center gap-1 shadow-[0_0_14px_rgba(0,255,255,0.45)] transition-all"
                    >
                      <Crosshair className="w-3.5 h-3.5" />
                      <span>Destacar no Catálogo</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenModule('tools-catalog')}
                    className="text-xs text-[#00e5ff] hover:text-cyan-300 font-semibold flex items-center gap-1"
                  >
                    <span>Ver todos</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.internalTools.map((tool) => {
                  const robotPhoto = getToolRobotImage(tool.number, tool.category);
                  return (
                    <div
                      key={tool.id}
                      className="p-3.5 rounded-2xl bg-[#050b14] border border-cyan-950 hover:border-[#00ffff] flex flex-col justify-between gap-3 transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <BlinkingRobotAvatar
                          src={robotPhoto}
                          alt={`Robô ${tool.name}`}
                          colorIndex={tool.number}
                          className="w-12 h-12 shrink-0"
                          imgClassName="object-cover object-top"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1 text-[10px]">
                            <span className="font-mono font-bold text-[#00ffff]">
                              #{String(tool.number).padStart(2, '0')}
                            </span>
                            <span className="text-slate-400 truncate">{tool.category}</span>
                          </div>
                          <h4 className="text-sm font-bold text-white truncate mt-0.5">{tool.name}</h4>
                          <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug mt-0.5">
                            {tool.tagline}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {onHighlightCatalogTools && (
                          <button
                            type="button"
                            onClick={() => {
                              feedback.feedback('launch');
                              stopNexusSpeech();
                              onClose();
                              onHighlightCatalogTools(
                                result.internalTools.map((t) => t.id),
                                tool.id
                              );
                            }}
                            className="min-h-[38px] px-2.5 rounded-xl bg-[#00ffff]/15 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/70 font-bold text-[11px] flex items-center justify-center gap-1 transition-all active:scale-95 shrink-0"
                            title={`Ir e destacar #${tool.id} em ciano no catálogo`}
                          >
                            <Crosshair className="w-3.5 h-3.5" />
                            <span>Catálogo</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            feedback.feedback('launch');
                            stopNexusSpeech();
                            onClose();
                            onSelectTool(tool, false);
                          }}
                          className="flex-1 min-h-[38px] px-3 rounded-xl bg-[#00e5ff]/15 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
                        >
                          <span>Abrir Robô</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            unlockNexusVoice();
                            feedback.feedback('launch');
                            stopNexusSpeech();
                            onClose();
                            onSelectTool(tool, true);
                          }}
                          className="min-h-[38px] min-w-[38px] rounded-xl bg-cyan-950/80 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 flex items-center justify-center transition-all active:scale-95"
                          title={`Abrir ${tool.name} falando por voz`}
                          aria-label={`Abrir ${tool.name} por voz`}
                        >
                          <Mic className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Connected External AIs from Official Library (100 IAs) */}
          {result.libraryTools.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#00e5ff]" />
                  <span>Biblioteca Oficial · 100 IAs Conectadas ({result.libraryTools.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => handleOpenModule('ai-library')}
                  className="text-xs text-[#00e5ff] hover:text-cyan-300 font-semibold flex items-center gap-1"
                >
                  <span>Explorar Biblioteca (100 IAs)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.libraryTools.map((lib) => (
                  <div
                    key={lib.id}
                    className="p-3.5 rounded-2xl bg-[#050b14] border border-cyan-950 hover:border-[#00e5ff] flex flex-col justify-between gap-3 transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[10px]">
                        <span className="font-mono font-bold text-[#00e5ff]">
                          IA #{String(lib.number).padStart(2, '0')}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-black border border-cyan-900 text-cyan-300 font-semibold truncate">
                          {lib.pricingLabel}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white truncate">{lib.name}</h4>
                      <div className="text-[10px] text-cyan-400/90 truncate">{lib.category}</div>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-snug">{lib.tagline}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          feedback.feedback('click');
                          stopNexusSpeech();
                          onClose();
                          onSelectLibraryTool(lib);
                        }}
                        className="flex-1 min-h-[38px] px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-cyan-900 hover:border-[#00e5ff] font-bold text-xs flex items-center justify-center gap-1 transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#00e5ff]" />
                        <span>Detalhes</span>
                      </button>
                      <a
                        href={lib.accessUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => feedback.feedback('launch')}
                        className="flex-1 min-h-[38px] px-2.5 rounded-xl bg-[#00e5ff]/15 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 font-bold text-xs flex items-center justify-center gap-1 transition-all"
                      >
                        <span>Abrir IA</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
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
    </div>
  );
};
