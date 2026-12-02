import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChatMessage, AssistantTone } from '../types';
import { feedback } from '../utils/feedback';
import {
  X,
  Send,
  Trash2,
  Download,
  Copy,
  Check,
  Volume2,
  VolumeX,
  User,
  Sparkles,
  Sliders,
  Mic,
  MicOff,
  Zap,
  Search,
  Video,
  HardHat,
  Globe,
  Crosshair,
} from 'lucide-react';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { PromptTipsCarousel } from './PromptTipsCarousel';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';
import nexusAppIconImg from '../assets/images/nexus_app_icon_1796155222266.jpg';
import { VoiceCommandsModal } from './VoiceCommandsModal';
import { detectVoiceCommand, VoiceCommandMatch } from '../utils/voiceCommands';
import { copyTextSafely } from '../utils/clipboard';
import { searchAllNexusAIs } from '../services/supportAIService';
import {
  speakAsNexus,
  stopNexusSpeech,
  unlockNexusVoice,
  isSpeechSynthesisSupported,
} from '../utils/nexusVoice';

const CHAT_QUICK_TASKS = [
  { label: 'Pesquisar', prompt: 'Pesquisar as melhores IAs e informações no catálogo', icon: Search },
  { label: 'Criar Vídeo', prompt: 'Quero Criar Vídeo completo com roteiro, storyboard e legendas', icon: Video },
  { label: 'Projeto de Obra', prompt: 'Quero fazer um Projeto de Obra com planta, orçamento, cronograma e 3D', icon: HardHat },
  { label: 'Criar Site', prompt: 'Quero Criar Site completo em HTML, UX e SEO', icon: Globe },
] as const;

interface ChatModalOrDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onClearHistory: () => void;
  isSending: boolean;
  currentTone: AssistantTone;
  speechRate: number;
  onOpenSettings: () => void;
  onOpenSecurityScanner?: () => void;
  onNavigateToPricing?: () => void;
  onHighlightCatalogTools?: (toolIds: string[], primaryToolId?: string) => void;
}

export const ChatModalOrDrawer: React.FC<ChatModalOrDrawerProps> = ({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  onClearHistory,
  isSending,
  currentTone,
  speechRate,
  onOpenSettings,
  onOpenSecurityScanner,
  onNavigateToPricing,
  onHighlightCatalogTools,
}) => {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isPermModalOpen, setIsPermModalOpen] = useState(false);
  const [isCommandsModalOpen, setIsCommandsModalOpen] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [commandToast, setCommandToast] = useState<{
    label: string;
    message: string;
    type: string;
  } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastCommandTimeRef = useRef<number>(0);

  const {
    isListening,
    isSupported,
    errorMessage,
    isPermissionDenied,
    interimTranscript,
    stopListening,
    toggleListening,
    clearError,
    requestPermission,
  } = useSpeechRecognition();

  useEffect(() => {
    let interval: any = null;
    if (isListening) {
      setRecordingSeconds(0);
      interval = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isListening]);

  // Auto-dismiss command confirmation toast after 4s
  useEffect(() => {
    if (commandToast) {
      const timer = setTimeout(() => {
        setCommandToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [commandToast]);

  const formatDuration = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainingSecs).padStart(2, '0')}`;
  };

  const executeVoiceCommand = (cmd: VoiceCommandMatch) => {
    const now = Date.now();
    if (now - lastCommandTimeRef.current < 1200) return;
    lastCommandTimeRef.current = now;

    stopListening();
    feedback.feedback('launch');

    setCommandToast({
      label: cmd.label,
      message: cmd.feedbackMessage,
      type: cmd.type,
    });

    switch (cmd.type) {
      case 'CLEAR_CHAT':
        onClearHistory();
        setInput('');
        break;
      case 'OPEN_SETTINGS':
        onOpenSettings();
        break;
      case 'SEND_MESSAGE':
        if (input.trim() && !isSending) {
          const msg = input.trim();
          setInput('');
          onSendMessage(msg);
        }
        break;
      case 'CLOSE_CHAT':
        setTimeout(() => {
          onClose();
        }, 600);
        break;
      case 'SHOW_COMMANDS':
        setIsCommandsModalOpen(true);
        break;
      case 'OPEN_SECURITY_SCANNER':
        if (onOpenSecurityScanner) {
          onClose();
          onOpenSecurityScanner();
        }
        break;
      case 'NAV_PRICING':
        onClose();
        if (onNavigateToPricing) {
          onNavigateToPricing();
        } else {
          setTimeout(() => {
            document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' });
          }, 300);
        }
        break;
      default:
        break;
    }
  };

  const handleFinishDictation = () => {
    if (interimTranscript && interimTranscript.trim()) {
      const detected = detectVoiceCommand(interimTranscript, 'chat');
      if (detected) {
        executeVoiceCommand(detected);
        return;
      }
      setInput((prev) => {
        const trimmed = prev.trim();
        const addition = interimTranscript.trim();
        return trimmed ? `${trimmed} ${addition}` : addition;
      });
    }
    stopListening();
  };

  const handleVoiceDictation = () => {
    feedback.feedback('click');
    if (isListening) {
      handleFinishDictation();
      return;
    }
    toggleListening(
      (transcript) => {
        // Detect voice command in finalized transcript
        const detected = detectVoiceCommand(transcript, 'chat');
        if (detected) {
          executeVoiceCommand(detected);
          return;
        }

        setInput((prev) => {
          const trimmed = prev.trim();
          const addition = transcript.trim();
          return trimmed ? `${trimmed} ${addition}` : addition;
        });
      },
      {
        continuous: true,
        interimResults: true,
        onInterimResult: (interim) => {
          // Detect voice command in real-time interim speech for instant response
          const detected = detectVoiceCommand(interim, 'chat');
          if (detected) {
            executeVoiceCommand(detected);
          }
        },
      }
    );
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      stopListening();
      stopNexusSpeech();
      setSpeakingId(null);
    }
  }, [isOpen, stopListening]);

  useEffect(() => {
    return () => {
      stopNexusSpeech();
    };
  }, []);

  const matchedToolsByMessageId = useMemo(() => {
    const map = new Map<string, ReturnType<typeof searchAllNexusAIs>['internalTools']>();
    let lastUserText = '';
    for (const msg of messages) {
      if (msg.role === 'user') {
        lastUserText = msg.text;
      } else if (msg.role === 'assistant' && lastUserText) {
        map.set(msg.id, searchAllNexusAIs(lastUserText).internalTools.slice(0, 4));
      }
    }
    return map;
  }, [messages]);

  if (!isOpen) return null;

  const handleSendDictatedText = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    stopListening();
    setInput('');
    onSendMessage(trimmed);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    const msg = input.trim();
    setInput('');
    onSendMessage(msg);
  };

  const copyMessage = (id: string, text: string) => {
    void copyTextSafely(text).then((ok) => {
      if (ok) {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      }
    });
  };

  const speakMessage = (id: string, text: string) => {
    if (!isSpeechSynthesisSupported()) return;
    unlockNexusVoice();
    feedback.feedback('click');

    if (speakingId === id) {
      stopNexusSpeech();
      setSpeakingId(null);
      return;
    }

    setSpeakingId(id);
    speakAsNexus(text, {
      rate: speechRate || 1.0,
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId((curr) => (curr === id ? null : curr)),
    });
  };

  const exportConversation = () => {
    feedback.feedback('click');
    const text = messages
      .map(
        (m) =>
          `[${m.timestamp}] ${m.role === 'user' ? 'Você' : 'Nexus (Assistente Virtual)'}:\n${m.text}\n`
      )
      .join('\n---\n\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus_conversa_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-3xl h-[92vh] sm:h-[85vh] bg-slate-950 border border-cyan-900/60 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col overflow-hidden">
        {/* Chat Header */}
        <div className="flex items-center justify-between p-3.5 sm:p-4 border-b border-cyan-950/80 bg-black/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={nexusAppIconImg}
                alt="Nexus Avatar"
                className="w-10 h-10 rounded-full object-cover object-center border border-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                referrerPolicy="no-referrer"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-cyan-400 ring-2 ring-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-white">Nexus</span>
                <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/80 border border-cyan-500/30 px-1.5 py-0.2 rounded">
                  Online
                </span>
                <button
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    onOpenSettings();
                  }}
                  className="text-[10px] font-mono text-cyan-300 hover:text-white bg-slate-900 hover:bg-cyan-950/80 border border-slate-800 hover:border-cyan-500/50 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
                  title="Alterar tom de voz da assistente"
                >
                  <Sliders className="w-3 h-3 text-cyan-400" />
                  <span>Tom: {currentTone}</span>
                </button>
              </div>
              <p className="text-[11px] text-slate-400">Assistente Virtual · NEXUS AI 100</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setIsCommandsModalOpen(true);
              }}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-1"
              title="Comandos de voz: fale 'limpar chat', 'abrir configurações', etc."
              aria-label="Ver comandos de voz"
            >
              <Mic className="w-4 h-4 text-cyan-400" />
            </button>
            <button
              onClick={() => {
                feedback.feedback('click');
                onOpenSettings();
              }}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-cyan-400 transition-colors"
              title="Configurações da assistente"
              aria-label="Configurações"
            >
              <Sliders className="w-4 h-4" />
            </button>
            {messages.length > 0 && (
              <>
                <button
                  onClick={exportConversation}
                  className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
                  title="Exportar conversa"
                  aria-label="Exportar conversa"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    feedback.feedback('click');
                    try {
                      localStorage.removeItem('nexus_chat_history');
                    } catch {}
                    onClearHistory();
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/70 border border-slate-800 hover:border-rose-700 text-slate-400 hover:text-rose-300 transition-colors flex items-center gap-1.5 text-xs font-medium"
                  title="Limpar histórico da conversa"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Limpar Conversa</span>
                </button>
              </>
            )}
            <button
              onClick={() => {
                feedback.feedback('click');
                onClose();
              }}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
              aria-label="Fechar chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Voice Command Recognition Toast Banner */}
        {commandToast && (
          <div className="mx-3 sm:mx-4 mt-2.5 px-3.5 py-2.5 bg-gradient-to-r from-cyan-950/95 via-slate-950/95 to-cyan-950/95 border border-cyan-400/80 rounded-xl flex items-center justify-between text-xs text-cyan-200 shadow-[0_0_20px_rgba(6,182,212,0.35)] animate-fadeIn shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 fill-cyan-400 text-cyan-400" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-bold text-white text-xs">
                  <span>Comando de Voz Reconhecido:</span>
                  <span className="text-cyan-300 font-mono">"{commandToast.label}"</span>
                </div>
                <p className="text-[11px] text-cyan-300/80 truncate mt-0.5">{commandToast.message}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCommandToast(null)}
              className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 ml-2 shrink-0"
              title="Fechar aviso de comando"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-black border border-[#00e5ff]/60 flex items-center justify-center shadow-[0_0_22px_rgba(0,229,255,0.3)]">
                <img
                  src="/pwa-192x192.png"
                  alt="IA NEXUS"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-base font-bold text-white">Como posso ajudar hoje?</h3>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
                Eu sou a Nexus. Posso orientar você no uso das 100 ferramentas de inteligência artificial, responder dúvidas técnicas, criar textos ou planejar estratégias.
              </p>
              <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-lg">
                {CHAT_QUICK_TASKS.map((task) => {
                  const Icon = task.icon;
                  return (
                    <button
                      key={task.label}
                      type="button"
                      onClick={() => {
                        unlockNexusVoice();
                        feedback.feedback('launch');
                        void onSendMessage(task.prompt);
                      }}
                      className="px-3 py-2 rounded-xl bg-[#041120] hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/60 font-bold text-xs flex items-center justify-center gap-1.5 shadow-[0_0_14px_rgba(0,255,255,0.18)] active:scale-95 transition-all"
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{task.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const matchedTools = matchedToolsByMessageId.get(msg.id) || [];

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-cyan-500/40">
                      <img
                        src={nexusAppIconImg}
                        alt="Nexus"
                        className="w-full h-full object-cover object-center"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3.5 space-y-2 ${
                      msg.role === 'user'
                        ? 'bg-cyan-500 text-black font-medium shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                        : 'bg-slate-900/90 border border-slate-800 text-slate-100 shadow-sm'
                    }`}
                  >
                    <div className="text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                      {msg.text}
                    </div>

                    {matchedTools.length > 0 && onHighlightCatalogTools && (
                      <div className="pt-2 border-t border-cyan-950/80 space-y-1.5">
                        <div className="text-[10px] font-mono text-[#00ffff]">
                          Atalhos do Catálogo (Destaque #00ffff):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {matchedTools.map((tool) => (
                            <button
                              key={tool.id}
                              type="button"
                              onClick={() => {
                                feedback.feedback('launch');
                                onClose();
                                onHighlightCatalogTools(
                                  matchedTools.map((t) => t.id),
                                  tool.id
                                );
                              }}
                              className="px-2 py-1 rounded-lg bg-[#00ffff]/12 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/70 text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95"
                              title={`Ir e destacar #${tool.id} ${tool.name} em ciano no catálogo`}
                            >
                              <Crosshair className="w-3 h-3 shrink-0" />
                              <span>#{tool.id} {tool.name}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div
                      className={`flex items-center justify-between pt-1 text-[10px] ${
                        msg.role === 'user' ? 'text-black/70' : 'text-slate-500'
                      }`}
                    >
                      <span>{msg.timestamp}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => copyMessage(msg.id, msg.text)}
                          className="hover:opacity-100 opacity-85 transition-opacity flex items-center gap-1"
                          title="Copiar mensagem"
                          aria-label="Copiar mensagem"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-[#00ffff]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === msg.id ? 'Copiado' : 'Copiar'}</span>
                        </button>
                        {msg.role === 'assistant' && 'speechSynthesis' in window && (
                          <button
                            onClick={() => speakMessage(msg.id, msg.text)}
                            className="hover:opacity-100 opacity-85 transition-opacity flex items-center gap-1"
                            title={speakingId === msg.id ? 'Pausar voz' : 'Ouvir resposta'}
                            aria-label="Ouvir resposta com voz"
                          >
                            {speakingId === msg.id ? (
                              <VolumeX className="w-3.5 h-3.5 text-[#00ffff]" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            <span>{speakingId === msg.id ? 'Parar' : 'Voz'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {isSending && (
            <div className="flex gap-3 justify-start items-center animate-pulse">
              <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0 border border-[#00e5ff] shadow-[0_0_14px_rgba(0,229,255,0.6)]">
                <img
                  src={nexusAppIconImg}
                  alt="NEXUS"
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
                <span className="absolute inset-0 bg-[#00e5ff]/20 animate-ping rounded-full pointer-events-none" />
              </div>
              <div className="bg-[#050b14] border border-[#00e5ff]/80 shadow-[0_0_20px_rgba(0,229,255,0.35)] rounded-2xl px-4 py-2.5 text-xs text-[#00e5ff] flex items-center gap-2.5 font-mono">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00e5ff] opacity-80"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00e5ff]"></span>
                </span>
                <span className="font-bold tracking-wide">NEXUS a processar resposta...</span>
                <Sparkles className="w-3.5 h-3.5 text-[#00e5ff] animate-spin" style={{ animationDuration: '3s' }} />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* 4 Botões Rápidos Fixos no Assistente Central */}
        <div className="px-3 sm:px-4 py-2 border-t border-cyan-950/60 bg-[#030914] flex flex-wrap items-center gap-1.5 shrink-0">
          {CHAT_QUICK_TASKS.map((task) => {
            const Icon = task.icon;
            return (
              <button
                key={task.label}
                type="button"
                disabled={isSending}
                onClick={() => {
                  unlockNexusVoice();
                  feedback.feedback('launch');
                  void onSendMessage(task.prompt);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-[#041120] hover:bg-[#00ffff] disabled:opacity-50 text-[#00ffff] hover:text-black border border-[#00ffff]/55 text-[11px] font-bold flex items-center gap-1.5 transition-all active:scale-95"
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span>{task.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Prompt Tips Carousel based on selected tone */}
        <PromptTipsCarousel
          currentTone={currentTone}
          onSelectPrompt={(selectedText) => {
            setInput(selectedText);
          }}
        />

        {/* Chat Input Form */}
        <div className="p-3 sm:p-4 border-t border-slate-900 bg-black/80 shrink-0">
          {/* Active Speech Recognition Visual Recording Indicator */}
          {isListening && (
            <div className="mb-2.5 p-3 sm:p-3.5 bg-gradient-to-r from-cyan-950/95 via-slate-950/95 to-cyan-950/95 border border-cyan-400/60 rounded-2xl shadow-[0_0_25px_rgba(6,182,212,0.3)] animate-fadeIn backdrop-blur-md">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Pulsing Recording Indicator */}
                  <div className="relative flex items-center justify-center w-7 h-7 rounded-xl bg-red-500/20 border border-red-500/40 shrink-0">
                    <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-red-500 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                  </div>

                  {/* Equalizer Sound Wave Animation */}
                  <div className="flex items-center gap-1 h-5 px-1 shrink-0">
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce h-3" style={{ animationDuration: '600ms', animationDelay: '0ms' }}></span>
                    <span className="w-1 bg-cyan-300 rounded-full animate-bounce h-5" style={{ animationDuration: '450ms', animationDelay: '150ms' }}></span>
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce h-4" style={{ animationDuration: '700ms', animationDelay: '300ms' }}></span>
                    <span className="w-1 bg-rose-400 rounded-full animate-bounce h-5" style={{ animationDuration: '500ms', animationDelay: '75ms' }}></span>
                    <span className="w-1 bg-cyan-400 rounded-full animate-bounce h-3" style={{ animationDuration: '650ms', animationDelay: '220ms' }}></span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs tracking-tight">
                        Gravando Ditado...
                      </span>
                      <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/90 border border-cyan-500/30 px-1.5 py-0.5 rounded font-semibold tabular-nums">
                        {formatDuration(recordingSeconds)}
                      </span>
                    </div>
                    <p className="text-[11px] text-cyan-300/80 truncate">
                      {interimTranscript ? (
                        <span className="italic text-white font-medium">"{interimTranscript}"</span>
                      ) : (
                        'Fale agora em português, sua voz é convertida em texto...'
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const textToSend = (interimTranscript || input).trim();
                      if (textToSend) {
                        handleSendDictatedText(textToSend);
                      }
                    }}
                    disabled={!interimTranscript && !input.trim()}
                    className="flex items-center gap-1 text-[11px] font-bold text-black bg-[#00e5ff] hover:bg-cyan-300 disabled:opacity-50 px-2.5 py-1.5 rounded-lg shadow-[0_0_12px_rgba(0,229,255,0.4)] active:scale-95 transition-all"
                    title="Enviar transcrição diretamente para a IA"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Enviar IA</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishDictation}
                    className="flex items-center gap-1 text-[11px] font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 px-2.5 py-1.5 rounded-lg active:scale-95 transition-all"
                    title="Manter texto ditado no campo de mensagem"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span className="hidden sm:inline">Manter</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopListening}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors"
                    title="Cancelar ditado"
                    aria-label="Cancelar gravação"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Quick Voice Command Hints Strip */}
              <div className="mt-2.5 pt-2 border-t border-cyan-500/20 flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5 text-slate-300">
                  <span className="text-cyan-400 font-semibold flex items-center gap-1">
                    <Zap className="w-3 h-3 fill-cyan-400 text-cyan-400" />
                    Comandos de voz:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      executeVoiceCommand({
                        type: 'CLEAR_CHAT',
                        label: 'Limpar Chat',
                        feedbackMessage: 'Histórico da conversa limpo',
                        matchedKeyword: 'limpar chat',
                        originalTranscript: '',
                      })
                    }
                    className="px-2 py-0.5 rounded-md bg-black/60 hover:bg-cyan-950/80 border border-slate-800 hover:border-cyan-500/40 text-cyan-300 font-mono text-[10px] transition-colors"
                    title='Fale "limpar chat" para apagar a conversa'
                  >
                    "limpar chat"
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      executeVoiceCommand({
                        type: 'OPEN_SETTINGS',
                        label: 'Abrir Configurações',
                        feedbackMessage: 'Painel de configurações aberto',
                        matchedKeyword: 'abrir configurações',
                        originalTranscript: '',
                      })
                    }
                    className="px-2 py-0.5 rounded-md bg-black/60 hover:bg-cyan-950/80 border border-slate-800 hover:border-cyan-500/40 text-cyan-300 font-mono text-[10px] transition-colors"
                    title='Fale "abrir configurações" para abrir preferências'
                  >
                    "abrir configurações"
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCommandsModalOpen(true)}
                  className="text-cyan-400 hover:text-cyan-300 underline text-[10px] ml-auto shrink-0 transition-colors"
                >
                  Ver todos os comandos
                </button>
              </div>
            </div>
          )}

          {/* Speech Recognition Error Banner */}
          {errorMessage && (
            <div className="mb-2.5 animate-fadeIn">
              <MicErrorNotice
                message={errorMessage}
                isPermissionDenied={isPermissionDenied}
                onRetryPermission={requestPermission}
                onOpenHelp={() => setIsPermModalOpen(true)}
                onDismiss={clearError}
              />
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex gap-2 items-center">
            <div className="relative flex-1 flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  isListening
                    ? interimTranscript
                      ? `"${interimTranscript}"`
                      : 'Ouvindo sua voz... Continue falando...'
                    : 'Digite ou use o microfone para ditar sua mensagem...'
                }
                className={`w-full bg-slate-950 border rounded-xl pl-4 pr-12 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none transition-all ${
                  isListening
                    ? 'border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.35)] ring-2 ring-cyan-400/50 placeholder-cyan-300/70'
                    : 'border-slate-800 focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                }`}
              />
              <button
                type="button"
                onClick={handleVoiceDictation}
                disabled={isSending}
                className={`absolute right-2 p-2 rounded-lg transition-all active:scale-90 min-h-[36px] min-w-[36px] flex items-center justify-center ${
                  isListening
                    ? 'bg-rose-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.7)] animate-pulse ring-2 ring-rose-400/60'
                    : isSupported
                    ? 'text-slate-400 hover:text-cyan-400 hover:bg-slate-900 border border-transparent hover:border-slate-800'
                    : 'text-slate-600 opacity-40 cursor-not-allowed'
                }`}
                title={
                  !isSupported
                    ? 'Reconhecimento de voz não suportado neste navegador'
                    : isPermissionDenied
                    ? 'Microfone bloqueado. Toque para ver como liberar'
                    : isListening
                    ? 'Gravando... Toque para concluir ditado'
                    : 'Ditar mensagem por voz com microfone (Web Speech API)'
                }
                aria-label={isListening ? 'Parar gravação de voz' : 'Ativar microfone para ditar'}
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
              disabled={!input.trim() || isSending}
              className="px-4 sm:px-5 py-3 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 text-black font-semibold text-xs sm:text-sm rounded-xl flex items-center gap-1.5 shrink-0 shadow-[0_0_15px_rgba(6,182,212,0.4)] active:scale-[0.98] transition-all min-h-[44px]"
            >
              <span className="hidden sm:inline">Enviar</span>
              <Send className="w-4 h-4 text-black" />
            </button>
          </form>
        </div>
      </div>

      {/* Guided Microphone Permission Modal for Android & Desktop */}
      {isPermModalOpen && (
        <MicrophonePermissionModal
          isOpen={isPermModalOpen}
          onClose={() => setIsPermModalOpen(false)}
          onPermissionGranted={() => {
            clearError();
            handleVoiceDictation();
          }}
        />
      )}

      {/* Voice Commands Reference Modal */}
      {isCommandsModalOpen && (
        <VoiceCommandsModal
          isOpen={isCommandsModalOpen}
          onClose={() => setIsCommandsModalOpen(false)}
          onExecuteCommand={(type) => {
            const cmd = detectVoiceCommand(type.toLowerCase().replace('_', ' '), 'chat') || {
              type: type as any,
              label: type === 'CLEAR_CHAT' ? 'Limpar Chat' : type === 'OPEN_SETTINGS' ? 'Abrir Configurações' : type,
              feedbackMessage: type === 'CLEAR_CHAT' ? 'Histórico da conversa limpo' : 'Executando comando...',
              matchedKeyword: type,
              originalTranscript: '',
            };
            executeVoiceCommand(cmd);
          }}
        />
      )}
    </div>
  );
};
