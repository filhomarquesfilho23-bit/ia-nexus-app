import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Wrench,
  BookOpen,
  MessageSquare,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Volume2,
  VolumeX,
  Send,
  ArrowRight,
  ScanLine,
  Globe,
  Gamepad2,
  Grid,
  Download,
  Trash2,
  CalendarCheck,
  Bug,
  Mic,
  MicOff,
} from 'lucide-react';
import agenteTelaAvatar from '../assets/images/agente_tela_avatar_1796049213790.jpg';
import {
  MaintenanceReport,
  CapturedAppError,
  getMaintenanceHistory,
  getCapturedErrors,
  subscribeTelaErrors,
  isAutoDailyMaintenanceEnabled,
  setAutoDailyMaintenanceEnabled,
  runDailyMaintenance,
  askTelaAssistant,
} from '../services/telaMaintenanceService';
import { feedback } from '../utils/feedback';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { speakAsNexus, stopNexusSpeech } from '../utils/nexusVoice';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';

export type TelaTab = 'guide' | 'maintenance' | 'chat';

interface AgenteTelaModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: TelaTab;
  onNavigateTab: (tab: 'home' | 'tools' | 'library' | 'favorites' | 'history') => void;
  onOpenScanner: (mode?: 'document' | 'object' | 'qr') => void;
  onOpenSiteBuilder: () => void;
  onOpenGameBuilder: () => void;
  onOpenSecurityScanner: () => void;
  onMaintenanceCompleted?: (report: MaintenanceReport) => void;
}

interface GuideLesson {
  id: string;
  step: string;
  title: string;
  summary: string;
  narration: string;
  actionLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  onAction: () => void;
}

export const AgenteTelaModal: React.FC<AgenteTelaModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'guide',
  onNavigateTab,
  onOpenScanner,
  onOpenSiteBuilder,
  onOpenGameBuilder,
  onOpenSecurityScanner,
  onMaintenanceCompleted,
}) => {
  const [activeTab, setActiveTab] = useState<TelaTab>(initialTab);
  const [autoDailyEnabled, setAutoDailyEnabled] = useState<boolean>(() => isAutoDailyMaintenanceEnabled());
  const [history, setHistory] = useState<MaintenanceReport[]>(() => getMaintenanceHistory());
  const [capturedErrors, setCapturedErrors] = useState<CapturedAppError[]>(() => getCapturedErrors());
  const [isRunningMaint, setIsRunningMaint] = useState(false);
  const [lastActionNotice, setLastActionNotice] = useState<string | null>(null);

  // Voice narration & mic state
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [showMicModal, setShowMicModal] = useState(false);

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

  // Chat with Tela state
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [messages, setMessages] = useState<Array<{ id: string; role: 'tela' | 'user'; text: string }>>([
    {
      id: 'tela-welcome',
      role: 'tela',
      text: 'Olá! Eu sou a **Tela**, sua agente guia e de manutenção diária do **IA NEXUS**.\n\nPosso ensinar passo a passo como usar qualquer ferramenta do aplicativo, além de verificar e corrigir erros todos os dias. Como posso ajudar você agora?',
    },
  ]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setHistory(getMaintenanceHistory());
      setCapturedErrors(getCapturedErrors());
    } else {
      stopNexusSpeech();
      stopListening();
      setSpeakingId(null);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    const unsub = subscribeTelaErrors(() => {
      setCapturedErrors(getCapturedErrors());
    });
    return unsub;
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSendingChat]);

  const speakPortuguese = (id: string, text: string) => {
    feedback.feedback('click');
    if (speakingId === id) {
      stopNexusSpeech();
      setSpeakingId(null);
      return;
    }
    speakAsNexus(text, {
      rate: 1.03,
      onStart: () => setSpeakingId(id),
      onEnd: () => setSpeakingId(null),
    });
  };

  const handleToggleAutoDaily = () => {
    feedback.feedback('click');
    const next = !autoDailyEnabled;
    setAutoDailyEnabled(next);
    setAutoDailyMaintenanceEnabled(next);
  };

  const handleExecuteMaintenance = async (mode: 'manual' | 'repair') => {
    if (isRunningMaint) return;
    feedback.feedback('launch');
    setIsRunningMaint(true);
    setLastActionNotice(null);

    try {
      const report = await runDailyMaintenance(mode, {
        clearCaches: mode === 'repair',
      });
      setHistory(getMaintenanceHistory());
      setCapturedErrors(getCapturedErrors());
      onMaintenanceCompleted?.(report);
      feedback.feedback('execute');

      if (mode === 'repair') {
        setLastActionNotice(
          report.fixesApplied > 0
            ? `Reparo concluído! ${report.fixesApplied} otimização(ões) e correção(ões) aplicadas com sucesso.`
            : 'Diagnóstico e limpeza concluídos! O aplicativo está íntegro e sem erros ativos.'
        );
      } else {
        setLastActionNotice(
          `Manutenção diária concluída às ${report.executedAt.split(', ')[1] || report.executedAt}. Tudo verificado!`
        );
      }
    } finally {
      setIsRunningMaint(false);
    }
  };

  const handleSendTelaQuestion = async (customText?: string, speakReply = false) => {
    const q = (customText ?? chatInput).trim();
    if (!q || isSendingChat) return;
    feedback.feedback('launch');
    setChatInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setIsSendingChat(true);

    try {
      const reply = await askTelaAssistant(q, capturedErrors, history[0] || null);
      const replyId = `t-${Date.now()}`;
      setMessages((prev) => [...prev, { id: replyId, role: 'tela', text: reply }]);
      if (speakReply) {
        speakAsNexus(reply, {
          rate: 1.03,
          onStart: () => setSpeakingId(replyId),
          onEnd: () => setSpeakingId(null),
        });
      }
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleTelaVoiceMic = () => {
    feedback.feedback('click');
    stopNexusSpeech();
    setSpeakingId(null);
    clearMicError();
    toggleListening((spoken) => {
      const clean = spoken.trim();
      if (!clean) return;
      setActiveTab('chat');
      void handleSendTelaQuestion(clean, true);
    });
  };

  const latestReport = history[0] || null;

  const lessons: GuideLesson[] = [
    {
      id: 'lesson-1',
      step: '01',
      title: 'Usar as 100 Ferramentas de IA e 16 Categorias',
      summary:
        'Escolha uma das 16 categorias com robôs na tela inicial ou abra o Catálogo. Clique em qualquer cartão redondo de robô para digitar seu pedido e executar grátis.',
      narration:
        'Passo 1: Na tela inicial, escolha qualquer uma das 16 categorias ou toque em 100 Ferramentas. Depois clique em qualquer robô, digite o que você precisa e aperte Executar para receber o resultado na hora.',
      actionLabel: 'Abrir 100 Ferramentas',
      icon: Grid,
      onAction: () => {
        onClose();
        onNavigateTab('tools');
      },
    },
    {
      id: 'lesson-2',
      step: '02',
      title: 'Escanear Documentos, Objetos e QR Codes',
      summary:
        'Use o Scanner Universal para fotografar ou enviar documentos (extrai o texto em português e melhora a nitidez), identificar objetos pela câmera ou ler QR Codes.',
      narration:
        'Passo 2: Abra o Scanner Universal. Escolha entre Documentos para ler textos de papéis e comprovantes, Objetos para identificar qualquer coisa pela foto, ou QR Code para leitura automática pela câmera.',
      actionLabel: 'Abrir Scanner Agora',
      icon: ScanLine,
      onAction: () => {
        onClose();
        onOpenScanner('document');
      },
    },
    {
      id: 'lesson-3',
      step: '03',
      title: 'Explorar a Biblioteca com 100 IAs do Mercado',
      summary:
        'Acesse a aba Biblioteca de IAs para pesquisar, filtrar por categoria ou preço, ver detalhes e abrir links oficiais das 100 principais inteligências artificiais do mundo.',
      narration:
        'Passo 3: Na aba Biblioteca de IAs você encontra 100 inteligências artificiais famosas divididas em 10 categorias, com filtros de preço gratuito ou pago, pesquisa rápida e links oficiais.',
      actionLabel: 'Ir para Biblioteca',
      icon: BookOpen,
      onAction: () => {
        onClose();
        onNavigateTab('library');
      },
    },
    {
      id: 'lesson-4',
      step: '04',
      title: 'Criar Sites HTML e Jogos HTML5 Grátis',
      summary:
        'Descreva o nome e a ideia do seu site ou jogo no Criador de Sites IA ou no Criador de Jogos HTML5. O app gera o código pronto para visualizar, jogar e baixar.',
      narration:
        'Passo 4: Com o Criador de Sites e o Criador de Jogos, basta escrever sua ideia em português e clicar em gerar. Você pode testar ao vivo na tela e baixar o arquivo pronto.',
      actionLabel: 'Abrir Criador de Sites',
      icon: Globe,
      onAction: () => {
        onClose();
        onOpenSiteBuilder();
      },
    },
    {
      id: 'lesson-5',
      step: '05',
      title: 'Criar Jogos HTML5 Jogáveis na Hora',
      summary:
        'Escolha um gênero e dificuldade no Criador de Jogos HTML5 para gerar jogos completos jogáveis no celular e computador sem instalar nada.',
      narration:
        'Passo 5: No Criador de Jogos HTML5, escolha o gênero do jogo, escreva sua ideia e jogue imediatamente no navegador ou baixe o arquivo HTML.',
      actionLabel: 'Abrir Criador de Jogos',
      icon: Gamepad2,
      onAction: () => {
        onClose();
        onOpenGameBuilder();
      },
    },
    {
      id: 'lesson-6',
      step: '06',
      title: 'Proteger Links com o AI Antivírus (#079)',
      summary:
        'Recebeu um link suspeito? Cole no AI Antivírus (#079) para verificar golpes, phishing, domínio e nível de risco antes de clicar.',
      narration:
        'Passo 6: Sempre que tiver dúvida sobre um link recebido por mensagem, abra o AI Antivírus 079, cole o endereço e faça a análise de segurança antes de acessar.',
      actionLabel: 'Abrir AI Antivírus',
      icon: ShieldCheck,
      onAction: () => {
        onClose();
        onOpenSecurityScanner();
      },
    },
  ];

  const quickQuestions = [
    'Como escaneio um documento e copio o texto?',
    'Como instalar o IA NEXUS como aplicativo no celular?',
    'Como funciona a manutenção diária automática?',
    'O que fazer se alguma página travar ou der erro?',
  ];

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agente-tela-title"
    >
      <div className="relative w-full max-w-4xl max-h-[93vh] bg-[#03070d] border border-[#00e5ff]/70 rounded-3xl shadow-[0_0_55px_rgba(0,229,255,0.3)] flex flex-col overflow-hidden">
        {/* Header with Agente Tela Avatar */}
        <div className="px-4 sm:px-6 py-4 bg-black/90 border-b border-cyan-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.5)] bg-black">
                <img
                  src={agenteTelaAvatar}
                  alt="Agente Tela — Guia e Manutenção do IA NEXUS"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="agente-tela-title"
                  className="text-base sm:text-xl font-black text-white tracking-tight truncate"
                >
                  Agente Tela
                </h2>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#00e5ff] text-black shrink-0">
                  Guia &amp; Manutenção
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate mt-0.5">
                Ensina você a usar todo o IA NEXUS · Manutenção diária e correção automática de erros
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              onClose();
            }}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-slate-900 hover:bg-cyan-950/70 border border-slate-800 hover:border-[#00e5ff]/60 text-slate-400 hover:text-white transition-colors shrink-0"
            aria-label="Fechar Agente Tela"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 sm:px-6 py-3 bg-[#050b14] border-b border-cyan-950/70 shrink-0">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setActiveTab('guide');
              }}
              className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all border ${
                activeTab === 'guide'
                  ? 'bg-[#00e5ff] text-black border-[#00e5ff] shadow-[0_0_18px_rgba(0,229,255,0.4)]'
                  : 'bg-black/70 text-slate-300 border-cyan-950 hover:border-[#00e5ff]/60 hover:text-white'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span className="truncate">Ensinar App</span>
            </button>

            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setActiveTab('maintenance');
              }}
              className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all border relative ${
                activeTab === 'maintenance'
                  ? 'bg-[#00e5ff] text-black border-[#00e5ff] shadow-[0_0_18px_rgba(0,229,255,0.4)]'
                  : 'bg-black/70 text-slate-300 border-cyan-950 hover:border-[#00e5ff]/60 hover:text-white'
              }`}
            >
              <Wrench className="w-4 h-4 shrink-0" />
              <span className="truncate">Manutenção</span>
              {capturedErrors.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold">
                  {capturedErrors.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setActiveTab('chat');
              }}
              className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all border ${
                activeTab === 'chat'
                  ? 'bg-[#00e5ff] text-black border-[#00e5ff] shadow-[0_0_18px_rgba(0,229,255,0.4)]'
                  : 'bg-black/70 text-slate-300 border-cyan-950 hover:border-[#00e5ff]/60 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span className="truncate">Falar com Tela</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* TAB 1: INTERACTIVE GUIDE */}
          {activeTab === 'guide' && (
            <div className="space-y-5">
              {/* Welcome Audio Banner */}
              <div className="p-4 rounded-2xl bg-black/80 border border-[#00e5ff]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Bem-vindo ao Guia Interativo da Agente Tela
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Toque em <strong>Ouvir</strong> para a Tela explicar em voz alta ou clique no botão de cada aula para ir direto à ferramenta.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakPortuguese(
                      'intro',
                      'Olá! Eu sou a Agente Tela. Vou te ensinar a usar o IA NEXUS de forma simples. Você tem 100 ferramentas de inteligência artificial, um scanner de documentos e objetos, biblioteca de IAs, criador de sites, criador de jogos e manutenção automática todos os dias.'
                    )
                  }
                  className={`min-h-[42px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shrink-0 transition-all border ${
                    speakingId === 'intro'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/60'
                      : 'bg-[#00e5ff] hover:bg-cyan-300 text-black border-[#00e5ff]'
                  }`}
                >
                  {speakingId === 'intro' ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>{speakingId === 'intro' ? 'Parar Áudio' : 'Ouvir Boas-Vindas'}</span>
                </button>
              </div>

              {/* 6 Interactive Lessons Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {lessons.map((lesson) => {
                  const Icon = lesson.icon;
                  const isSpeaking = speakingId === lesson.id;
                  return (
                    <div
                      key={lesson.id}
                      className="p-4 rounded-2xl bg-[#050b14] border border-cyan-950 hover:border-[#00e5ff]/60 flex flex-col justify-between gap-3 transition-all"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-full bg-cyan-950/80 border border-[#00e5ff]/50 flex items-center justify-center text-[#00e5ff]">
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <span className="text-xs font-mono font-bold text-[#00e5ff]">
                              Aula {lesson.step}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => speakPortuguese(lesson.id, lesson.narration)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 border transition-colors ${
                              isSpeaking
                                ? 'bg-rose-950/70 text-rose-300 border-rose-500/60'
                                : 'bg-black text-cyan-300 border-cyan-900 hover:border-[#00e5ff]'
                            }`}
                          >
                            {isSpeaking ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                            <span>{isSpeaking ? 'Parar' : 'Ouvir'}</span>
                          </button>
                        </div>

                        <h4 className="text-sm font-bold text-white">{lesson.title}</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">{lesson.summary}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          feedback.feedback('launch');
                          lesson.onAction();
                        }}
                        className="w-full min-h-[40px] px-3 rounded-xl bg-[#00e5ff]/12 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/50 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                      >
                        <span>{lesson.actionLabel}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Install PWA Tip */}
              <div className="p-4 rounded-2xl bg-black/60 border border-slate-800 flex items-center gap-3 text-xs text-slate-300">
                <Download className="w-5 h-5 text-[#00e5ff] shrink-0" />
                <p className="leading-relaxed">
                  <strong>Dica da Tela:</strong> Você pode instalar o <strong>IA NEXUS</strong> no celular ou computador clicando no botão <strong>Instalar App</strong> no topo da tela para abrir direto da sua tela inicial.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: DAILY MAINTENANCE & ERROR FIXER */}
          {activeTab === 'maintenance' && (
            <div className="space-y-5">
              {/* Auto-Daily Status & Primary Controls */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#050b14] border border-[#00e5ff]/50 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#00e5ff]">
                      <CalendarCheck className="w-4 h-4" />
                      <span>Rotina Automática Todos os Dias</span>
                    </div>
                    <h3 className="text-base font-black text-white">
                      Manutenção Diária &amp; Autocorreção de Erros
                    </h3>
                    <p className="text-xs text-slate-400">
                      {latestReport
                        ? `Última verificação: ${latestReport.executedAt} · ${history.length} registro(s) salvo(s)`
                        : 'Pronta para executar a primeira verificação completa de hoje.'}
                    </p>
                  </div>

                  {/* Auto-daily toggle */}
                  <button
                    type="button"
                    onClick={handleToggleAutoDaily}
                    className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 shrink-0 transition-all ${
                      autoDailyEnabled
                        ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/60'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{autoDailyEnabled ? 'Diária Automática: Ativa' : 'Diária Automática: Pausada'}</span>
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={isRunningMaint}
                    onClick={() => handleExecuteMaintenance('manual')}
                    className="min-h-[46px] px-4 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 disabled:opacity-50 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_22px_rgba(0,229,255,0.4)] active:scale-95 transition-all"
                  >
                    <RefreshCw className={`w-4 h-4 ${isRunningMaint ? 'animate-spin' : ''}`} />
                    <span>{isRunningMaint ? 'Verificando Sistema...' : 'Executar Manutenção Agora'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isRunningMaint}
                    onClick={() => handleExecuteMaintenance('repair')}
                    className="min-h-[46px] px-4 rounded-xl bg-black hover:bg-cyan-950/60 disabled:opacity-50 text-[#00e5ff] border border-[#00e5ff]/70 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition-all"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>Corrigir Erros e Limpar Cache</span>
                  </button>
                </div>

                {lastActionNotice && (
                  <div className="p-3 rounded-xl bg-cyan-950/50 border border-[#00e5ff]/50 text-xs text-cyan-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00e5ff] shrink-0" />
                    <span>{lastActionNotice}</span>
                  </div>
                )}
              </div>

              {/* Latest Checks Breakdown */}
              {latestReport && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">Resultado das Verificações Reais</span>
                    <span className="font-mono text-[#00e5ff]">
                      {latestReport.overallStatus === 'saudavel'
                        ? 'Sistema Saudável'
                        : latestReport.overallStatus === 'otimizado'
                          ? `Otimizado (${latestReport.fixesApplied} correções)`
                          : 'Requer Atenção'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {latestReport.checks.map((chk) => (
                      <div
                        key={chk.id}
                        className="p-3.5 rounded-xl bg-black border border-slate-800 flex items-start gap-3"
                      >
                        {chk.status === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        ) : (
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              chk.status === 'fixed' ? 'text-[#00e5ff]' : 'text-emerald-400'
                            }`}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-white">{chk.name}</span>
                            <span
                              className={`text-[10px] font-mono font-bold ${
                                chk.status === 'warning'
                                  ? 'text-amber-400'
                                  : chk.status === 'fixed'
                                    ? 'text-[#00e5ff]'
                                    : 'text-emerald-400'
                              }`}
                            >
                              {chk.status === 'fixed'
                                ? 'Corrigido'
                                : chk.status === 'warning'
                                  ? 'Alerta'
                                  : 'OK'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{chk.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Error Monitor */}
              <div className="p-4 rounded-2xl bg-[#050b14] border border-cyan-950 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Bug className="w-4 h-4 text-[#00e5ff]" />
                    <span>Monitor de Erros em Tempo Real ({capturedErrors.length})</span>
                  </div>
                  {capturedErrors.length > 0 && (
                    <button
                      type="button"
                      onClick={() => handleExecuteMaintenance('repair')}
                      className="text-[11px] font-bold text-[#00e5ff] hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Corrigir e Limpar</span>
                    </button>
                  )}
                </div>

                {capturedErrors.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Nenhum erro de execução foi detectado nesta sessão. A Agente Tela continua monitorando automaticamente.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {capturedErrors.slice(0, 6).map((err) => (
                      <div
                        key={err.id}
                        className="p-2.5 rounded-xl bg-rose-950/30 border border-rose-500/40 text-xs text-rose-200 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-mono text-[11px] break-all">{err.message}</div>
                          <div className="text-[10px] text-rose-300/70 mt-0.5">
                            Origem: {err.source} · {err.timestamp}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Daily Log History */}
              {history.length > 1 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-300">Histórico de Manutenções Diárias</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {history.slice(0, 6).map((item) => (
                      <div
                        key={item.id}
                        className="px-3 py-2.5 rounded-xl bg-black border border-slate-900 flex items-center justify-between text-[11px]"
                      >
                        <span className="text-slate-300 font-mono">{item.executedAt}</span>
                        <span className="text-[#00e5ff] font-semibold">
                          {item.trigger === 'auto-daily'
                            ? 'Diária Automática'
                            : item.trigger === 'repair'
                              ? 'Reparo & Limpeza'
                              : 'Manual'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ASK TELA (CHAT) */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[460px] space-y-3">
              {/* Quick Prompts */}
              <div className="flex flex-wrap gap-1.5 shrink-0">
                {quickQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSendTelaQuestion(q)}
                    className="px-3 py-1.5 rounded-full bg-[#050b14] hover:bg-[#00e5ff] text-cyan-300 hover:text-black border border-cyan-900 hover:border-[#00e5ff] text-[11px] font-semibold transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Messages List */}
              <div className="flex-1 overflow-y-auto space-y-3 p-3 rounded-2xl bg-black border border-cyan-950">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'tela' && (
                      <img
                        src={agenteTelaAvatar}
                        alt="Agente Tela"
                        className="w-7 h-7 rounded-full border border-[#00e5ff]/70 object-cover object-top shrink-0 mt-0.5"
                      />
                    )}
                    <div
                      className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-[#00e5ff] text-black font-semibold'
                          : 'bg-[#07111f] text-slate-100 border border-cyan-950'
                      }`}
                    >
                      <div>{msg.text}</div>
                      {msg.role === 'tela' && (
                        <button
                          type="button"
                          onClick={() => speakPortuguese(msg.id, msg.text)}
                          className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-[#00e5ff] hover:text-cyan-200"
                        >
                          {speakingId === msg.id ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                          <span>{speakingId === msg.id ? 'Parar Voz' : 'Ouvir Resposta'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                {isSendingChat && (
                  <div className="flex items-center gap-2 text-xs text-[#00e5ff] pl-2">
                    <Sparkles className="w-3.5 h-3.5 animate-spin" />
                    <span>Agente Tela está respondendo...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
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

              {/* Chat Input with Voice Mic */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSendTelaQuestion();
                }}
                className="flex items-center gap-2 shrink-0"
              >
                <input
                  type="text"
                  value={isListening && interimTranscript ? interimTranscript : chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    isListening
                      ? 'Agente Tela ouvindo você falar...'
                      : 'Digite ou fale no microfone com a Agente Tela...'
                  }
                  className={`flex-1 min-h-[44px] px-4 rounded-xl bg-black border text-xs sm:text-sm text-white placeholder-slate-500 outline-none ${
                    isListening ? 'border-rose-500' : 'border-cyan-950 focus:border-[#00e5ff]'
                  }`}
                />
                {isMicSupported && (
                  <button
                    type="button"
                    onClick={handleTelaVoiceMic}
                    disabled={isSendingChat}
                    className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center border transition-all shrink-0 ${
                      isListening
                        ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                        : 'bg-cyan-950/70 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/60'
                    }`}
                    title="Falar com a Agente Tela no microfone"
                    aria-label="Falar com a Agente Tela"
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isSendingChat}
                  className="min-h-[44px] px-4 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 disabled:opacity-40 text-black font-bold text-xs flex items-center gap-1.5 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Enviar</span>
                </button>
              </form>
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
