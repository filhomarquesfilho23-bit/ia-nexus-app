import React, { useState, useEffect, useRef } from 'react';
import { AssistantTone } from '../types';
import { feedback } from '../utils/feedback';
import {
  speakAsNexus,
  stopNexusSpeech,
  unlockNexusVoice,
  isSpeechSynthesisSupported,
} from '../utils/nexusVoice';
import { useAuth } from '../context/AuthContext';
import {
  X,
  Sliders,
  Sparkles,
  Volume2,
  VolumeX,
  Check,
  Smartphone,
  RotateCcw,
  Bot,
  Flame,
  Briefcase,
  Activity,
  GraduationCap,
  HelpCircle,
  Cloud,
  RefreshCw,
  LogOut,
  ShieldCheck,
  User as UserIcon,
  Vibrate,
  Crown,
} from 'lucide-react';
import nexusSettingsRobotImg from '../assets/images/nexus_settings_robot_1796157947841.jpg';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTone: AssistantTone;
  onSaveTone: (tone: AssistantTone) => void;
  speechRate: number;
  onSaveSpeechRate: (rate: number) => void;
  onOpenQuickGuide?: () => void;
  onManualSync?: () => Promise<void>;
  isVip?: boolean;
  onOpenVipModal?: () => void;
}

interface ToneOptionConfig {
  id: AssistantTone;
  title: string;
  tag: string;
  description: string;
  sampleQuote: string;
  icon: React.ElementType;
}

const TONE_OPTIONS: ToneOptionConfig[] = [
  {
    id: 'Profissional',
    title: 'Profissional & Executivo',
    tag: 'Padrão Corporativo',
    description: 'Comunicação formal, direta, polida e orientada a resultados e negócios.',
    sampleQuote: 'Com base nas diretrizes apresentadas, estruturei a solução priorizando eficiência operacional e clareza técnica.',
    icon: Briefcase,
  },
  {
    id: 'Criativo',
    title: 'Criativo & Inovador',
    tag: 'Ideação & Arte',
    description: 'Expressivo, imaginativo, poético e estimula soluções fora da caixa.',
    sampleQuote: 'Imagine este projeto como um horizonte aberto de possibilidades, onde cada detalhe desperta uma nova ideia original.',
    icon: Flame,
  },
  {
    id: 'Analítico',
    title: 'Analítico & Metódico',
    tag: 'Lógica & Dados',
    description: 'Raciocínio estruturado, premissas explícitas, métricas e rigor técnico.',
    sampleQuote: 'Examinando as variáveis disponíveis, a probabilidade de sucesso aumenta quando mitigamos as inconsistências estruturais.',
    icon: Activity,
  },
  {
    id: 'Didático',
    title: 'Didático & Acolhedor',
    tag: 'Ensino & Tutoria',
    description: 'Paciente, pedagógico, explica conceitos passo a passo com analogias acessíveis.',
    sampleQuote: 'Vamos entender isso juntos, passo a passo! Pense nesse conceito como uma engrenagem que conecta cada etapa do aprendizado.',
    icon: GraduationCap,
  },
  {
    id: 'Futurista',
    title: 'Futurista & Cyber',
    tag: 'Nexus Core',
    description: 'Visionário, de vanguarda tecnológica, focado em alta precisão e IA de ponta.',
    sampleQuote: 'Protocolos neurais sincronizados. O ecossistema NEXUS AI 100 está operando na vanguarda da computação inteligente.',
    icon: Bot,
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentTone,
  onSaveTone,
  speechRate,
  onSaveSpeechRate,
  onOpenQuickGuide,
  onManualSync,
  isVip = false,
  onOpenVipModal,
}) => {
  const {
    user,
    signInWithGoogle,
    signOutUser,
    isSyncing,
    lastSyncTime,
    syncError,
    setSyncError,
  } = useAuth();

  const [selectedTone, setSelectedTone] = useState<AssistantTone>(currentTone);
  const [selectedRate, setSelectedRate] = useState<number>(speechRate);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => feedback.isSoundEnabled());
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(() => feedback.isHapticsEnabled());
  const [speakingToneId, setSpeakingToneId] = useState<AssistantTone | null>(null);
  const [saveToast, setSaveToast] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [syncToast, setSyncToast] = useState<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedTone(currentTone);
      setSelectedRate(speechRate);
      setSoundEnabled(feedback.isSoundEnabled());
      setHapticsEnabled(feedback.isHapticsEnabled());
      setSaveToast(false);
    } else {
      stopNexusSpeech();
      setSpeakingToneId(null);
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    }
    return () => {
      stopNexusSpeech();
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, [isOpen, currentTone, speechRate]);

  if (!isOpen) return null;

  const showTimedSyncToast = (msg: string, ms = 3000) => {
    setSyncToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setSyncToast(null);
      toastTimerRef.current = null;
    }, ms);
  };

  const handleGoogleLogin = async () => {
    try {
      feedback.feedback('launch');
      setIsAuthenticating(true);
      setSyncError(null);
      await signInWithGoogle();
      showTimedSyncToast('Conta vinculada e sincronização ativada!');
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      feedback.feedback('click');
      await signOutUser();
      showTimedSyncToast('Desconectado. Dados permanecem salvos localmente.');
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleTriggerSync = async () => {
    if (onManualSync) {
      feedback.feedback('launch');
      try {
        await onManualSync();
        showTimedSyncToast('Sincronização em nuvem concluída com sucesso!', 2500);
      } catch (err: any) {
        setSyncError('Falha ao sincronizar: ' + (err.message || 'Erro desconhecido'));
      }
    }
  };

  const handleSelectTone = (tone: AssistantTone) => {
    feedback.feedback('click');
    setSelectedTone(tone);
  };

  const handleSelectRate = (rate: number) => {
    feedback.feedback('click');
    setSelectedRate(rate);
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    feedback.setSoundEnabled(next);
    if (next) feedback.playClickSound();
  };

  const handleToggleHaptics = () => {
    const next = !hapticsEnabled;
    setHapticsEnabled(next);
    feedback.setHapticsEnabled(next);
    if (next) feedback.triggerHaptic('medium');
  };

  const handlePreviewSpeech = (toneId: AssistantTone, quote: string) => {
    if (!isSpeechSynthesisSupported()) return;
    unlockNexusVoice();
    feedback.feedback('click');

    if (speakingToneId === toneId) {
      stopNexusSpeech();
      setSpeakingToneId(null);
      return;
    }

    stopNexusSpeech();
    speakAsNexus(quote, {
      rate: selectedRate,
      onStart: () => setSpeakingToneId(toneId),
      onEnd: () => setSpeakingToneId((curr) => (curr === toneId ? null : curr)),
    });
  };

  const handleSave = () => {
    feedback.feedback('launch');
    onSaveTone(selectedTone);
    onSaveSpeechRate(selectedRate);
    feedback.setSoundEnabled(soundEnabled);
    feedback.setHapticsEnabled(hapticsEnabled);
    setSaveToast(true);
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      setSaveToast(false);
      saveTimerRef.current = null;
      onClose();
    }, 900);
  };

  const handleReset = () => {
    feedback.feedback('click');
    setSelectedTone('Profissional');
    setSelectedRate(1.0);
    setSoundEnabled(true);
    setHapticsEnabled(true);
    feedback.setSoundEnabled(true);
    feedback.setHapticsEnabled(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#01040c]/55 backdrop-blur-[2px] overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#01040b]/92 border border-cyan-500/40 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.3)] overflow-hidden flex flex-col max-h-[90vh] my-auto">
        {/* Robô futurista de corpo inteiro do início até embaixo atrás das configurações */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#000208]">
          <img
            src={nexusSettingsRobotImg}
            alt="Robô IA NEXUS de corpo inteiro"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain object-center opacity-75 select-none"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#010510]/60 via-[#020816]/48 to-[#010510]/72" />
        </div>

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between p-4 sm:p-5 border-b border-cyan-950/70 bg-black/40 backdrop-blur-[2px] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
                <span>Configurações da Assistente</span>
                <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/80 border border-cyan-500/30 px-2 py-0.5 rounded">
                  Personalização
                </span>
              </h2>
              <p className="text-xs text-slate-300">
                Ajuste o tom de voz da Nexus e a síntese auditiva no Android
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              feedback.feedback('click');
              onClose();
            }}
            className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors"
            aria-label="Fechar configurações"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="relative z-10 p-4 sm:p-6 overflow-y-auto flex-1 space-y-6">
          {/* Tone Selector Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>Tom de Voz da Assistente Nexus</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Define a personalidade e estilo de resposta da IA em todas as conversas
                </p>
              </div>
              <span className="text-xs font-mono text-cyan-400 font-bold hidden sm:inline">
                {selectedTone}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {TONE_OPTIONS.map((opt) => {
                const isSelected = selectedTone === opt.id;
                const Icon = opt.icon;
                return (
                  <div
                    key={opt.id}
                    onClick={() => handleSelectTone(opt.id)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                        : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-cyan-400 text-black'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4
                              className={`text-xs sm:text-sm font-bold ${
                                isSelected ? 'text-cyan-300' : 'text-slate-200'
                              }`}
                            >
                              {opt.title}
                            </h4>
                            <span className="text-[10px] text-slate-400">·</span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {opt.tag}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">{opt.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePreviewSpeech(opt.id, opt.sampleQuote);
                          }}
                          className={`p-1.5 rounded-lg border transition-colors ${
                            speakingToneId === opt.id
                              ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.45)]'
                              : 'bg-black/60 hover:bg-cyan-950/80 border-slate-800 text-slate-400 hover:text-cyan-300'
                          }`}
                          title={speakingToneId === opt.id ? 'Parar demonstração' : 'Ouvir demonstração de áudio deste tom'}
                          aria-label={`Ouvir tom ${opt.id}`}
                        >
                          {speakingToneId === opt.id ? (
                            <VolumeX className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected
                              ? 'border-cyan-400 bg-cyan-400 text-black'
                              : 'border-slate-700 bg-transparent'
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </div>
                      </div>
                    </div>

                    {/* Sample preview box */}
                    <div className="mt-2.5 pt-2 border-t border-slate-800/60 text-[11px] text-slate-300 italic flex items-center gap-1.5">
                      <span className="text-cyan-400 font-bold not-italic">Exemplo:</span>
                      <span className="line-clamp-1">"{opt.sampleQuote}"</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Voice Reading Speed Section */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-cyan-400" />
                  <span>Velocidade de Leitura por Voz</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Velocidade do sintetizador de fala ao tocar no botão de áudio nas mensagens
                </p>
              </div>
              <span className="text-xs font-mono text-cyan-400 font-bold">{selectedRate}x</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Lenta (0.85x)', value: 0.85 },
                { label: 'Normal (1.0x)', value: 1.0 },
                { label: 'Rápida (1.25x)', value: 1.25 },
              ].map((rateOpt) => (
                <button
                  key={rateOpt.value}
                  type="button"
                  onClick={() => handleSelectRate(rateOpt.value)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    selectedRate === rateOpt.value
                      ? 'bg-cyan-400 text-black border-cyan-400 shadow-sm'
                      : 'bg-black/50 border-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {rateOpt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Sound Effects, Haptics & VIP Status Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleToggleSound}
              className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                soundEnabled
                  ? 'bg-cyan-950/35 border-cyan-500/50 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-cyan-400 shrink-0" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">Efeitos Sonoros</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {soundEnabled ? 'Ativados ao clicar' : 'Desativados'}
                  </div>
                </div>
              </div>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  soundEnabled
                    ? 'bg-cyan-400 text-black'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {soundEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleHaptics}
              className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                hapticsEnabled
                  ? 'bg-cyan-950/35 border-cyan-500/50 text-white'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Vibrate className={`w-4 h-4 shrink-0 ${hapticsEnabled ? 'text-cyan-400' : 'text-slate-500'}`} />
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">Vibração Tátil</div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {hapticsEnabled ? 'Ativa no celular' : 'Desativada'}
                  </div>
                </div>
              </div>
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                  hapticsEnabled
                    ? 'bg-cyan-400 text-black'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {hapticsEnabled ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          {onOpenVipModal && (
            <div className="p-3.5 bg-cyan-950/25 border border-cyan-500/45 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 text-slate-200">
                <Crown className={`w-4 h-4 shrink-0 ${isVip ? 'text-emerald-400' : 'text-cyan-400'}`} />
                <div>
                  <div className="font-bold text-white flex items-center gap-2">
                    <span>IA NEXUS • Acesso VIP</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                        isVip
                          ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                          : 'bg-cyan-950/80 border-cyan-500/40 text-cyan-300'
                      }`}
                    >
                      {isVip ? '100 IAs Liberadas' : '2 Grátis Abertas'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {isVip
                      ? 'Todas as 100 ferramentas e criadores estão desbloqueados nesta sessão.'
                      : 'Ferramentas #001 e #009 abertas grátis. Insira o código VIP para liberar todas as 100.'}
                  </div>
                </div>
              </div>
              {!isVip && (
                <button
                  type="button"
                  onClick={() => {
                    feedback.feedback('launch');
                    onClose();
                    onOpenVipModal();
                  }}
                  className="px-3.5 py-2 bg-cyan-400 hover:bg-cyan-300 text-black font-bold rounded-lg text-xs transition-colors shrink-0"
                >
                  Inserir Código VIP
                </button>
              )}
            </div>
          )}

          {/* Quick Guide Trigger Option */}
          {onOpenQuickGuide && (
            <div className="p-3.5 bg-cyan-950/20 border border-cyan-900/50 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <div className="font-semibold text-white">Guia Rápido do Aplicativo</div>
                  <div className="text-[11px] text-slate-400">Reveja as seções de ferramentas, chat e histórico a qualquer momento</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  onClose();
                  onOpenQuickGuide();
                }}
                className="px-3 py-1.5 bg-slate-900 hover:bg-cyan-950 border border-slate-800 hover:border-cyan-500/40 text-cyan-400 font-semibold rounded-lg text-xs transition-colors shrink-0"
              >
                Rever Guia
              </button>
            </div>
          )}

          {/* Firebase Authentication & Cross-Device Cloud Sync Section */}
          <div className="bg-slate-900/70 border border-cyan-900/60 rounded-xl p-4 sm:p-5 space-y-3.5 relative overflow-hidden">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-950/90 border border-cyan-500/50 flex items-center justify-center text-cyan-400 shrink-0">
                  <Cloud className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-white tracking-tight">
                      Sincronização em Nuvem & Conta Google
                    </h3>
                    <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 border border-cyan-500/30 px-1.5 py-0.5 rounded">
                      Firebase Auth
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Sincronize favoritos e histórico de ferramentas entre múltiplos dispositivos Android e PC
                  </p>
                </div>
              </div>

              {user ? (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-full shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Conectado
                </span>
              ) : (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-400 bg-black/40 border border-slate-800 px-2 py-0.5 rounded-full shrink-0">
                  Offline-First
                </span>
              )}
            </div>

            {/* Sync / Auth Error Alert */}
            {syncError && (
              <div className="p-3 bg-red-950/40 border border-red-800/80 rounded-lg text-xs text-red-200 flex items-center justify-between gap-2">
                <span>{syncError}</span>
                <button
                  type="button"
                  onClick={() => setSyncError(null)}
                  className="text-red-400 hover:text-white text-xs underline shrink-0"
                >
                  Fechar
                </button>
              </div>
            )}

            {/* Sync Feedback Toast */}
            {syncToast && (
              <div className="p-2.5 bg-cyan-950/50 border border-cyan-500/50 rounded-lg text-xs text-cyan-200 flex items-center gap-2 animate-fadeIn">
                <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>{syncToast}</span>
              </div>
            )}

            {user ? (
              /* User Linked Profile Card */
              <div className="p-3.5 bg-black/60 border border-cyan-950/80 rounded-xl space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'Avatar'}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full border-2 border-cyan-400/80 shadow-[0_0_12px_rgba(6,182,212,0.4)] object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center text-cyan-300 font-bold shrink-0">
                        <UserIcon className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white truncate">
                          {user.displayName || 'Usuário Nexus'}
                        </h4>
                        <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      </div>
                      <p className="text-xs text-slate-400 truncate">{user.email}</p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 font-mono">
                        <span>Status: Cloud Firestore Ativo</span>
                        {lastSyncTime && (
                          <>
                            <span>•</span>
                            <span className="text-cyan-400/90">
                              Sincronizado: {new Date(lastSyncTime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleTriggerSync}
                      disabled={isSyncing}
                      className="px-3 py-1.5 bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50"
                      title="Forçar sincronização com a nuvem"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                      <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar Agora'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleGoogleLogout}
                      className="px-2.5 py-1.5 bg-slate-900 hover:bg-red-950/40 text-slate-400 hover:text-red-300 border border-slate-800 hover:border-red-900/50 rounded-lg text-xs transition-colors flex items-center gap-1"
                      title="Desconectar conta Google"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Sair</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Non-linked user view */
              <div className="p-3.5 bg-black/50 border border-slate-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs text-slate-300 font-medium">
                    Conecte sua conta para não perder seus dados ao trocar de aparelho
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Integração oficial via Firebase Authentication & Google Identity.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isAuthenticating}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-cyan-950/80 text-white hover:text-cyan-200 border border-slate-700 hover:border-cyan-400/80 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2.5 shrink-0 active:scale-95 disabled:opacity-50"
                >
                  {isAuthenticating ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                      <span>Conectando...</span>
                    </>
                  ) : (
                    <>
                      {/* Google G SVG */}
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.35 24 12 24z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.35 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                        />
                      </svg>
                      <span>Vincular Conta Google</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Device & Storage Info */}
          <div className="p-3.5 bg-black/40 border border-slate-900 rounded-xl flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-cyan-400" />
              <span>
                {user
                  ? 'Sincronização em nuvem e cache local offline-first ativos'
                  : 'Preferências salvas localmente no seu dispositivo'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs text-slate-400 hover:text-cyan-400 flex items-center gap-1 transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Restaurar padrão</span>
            </button>
          </div>
        </div>

        {/* Footer actions */}
        <div className="relative z-10 p-4 sm:p-5 border-t border-cyan-950/70 bg-black/50 backdrop-blur-[2px] flex items-center justify-between shrink-0">
          <div className="text-xs text-slate-400">
            {saveToast && (
              <span className="text-cyan-400 font-semibold flex items-center gap-1.5 animate-fadeIn">
                <Check className="w-4 h-4 text-cyan-400" />
                Preferências salvas com sucesso!
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                onClose();
              }}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs sm:text-sm rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.4)] active:scale-95 transition-all flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Salvar Preferências</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
