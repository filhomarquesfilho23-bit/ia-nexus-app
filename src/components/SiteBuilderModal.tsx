import React, { useState, useEffect } from 'react';
import {
  X,
  Globe,
  Sparkles,
  Code2,
  Eye,
  Copy,
  Check,
  Download,
  Wand2,
  RotateCcw,
  Layers,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import { generateWebsiteHtmlWithPollinations } from '../services/pollinationsService';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { speakAsNexus, stopNexusSpeech, isSpeechSynthesisSupported } from '../utils/nexusVoice';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';
import { copyTextSafely } from '../utils/clipboard';

interface SiteBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  speechRate?: number;
  onRecordHistory?: (siteName: string, promptSummary: string, generatedHtml: string) => void;
}

const VISUAL_STYLES = [
  'Futurista Escuro Neon (#000000 e #00e5ff)',
  'Minimalista Moderno',
  'Corporativo Elegante',
  'Criativo & Vibrante',
  'Luxo Sofisticado',
];

const QUICK_TEMPLATES = [
  {
    name: 'Nexus Tech Studio',
    business: 'Agência de Inteligência Artificial',
    desc: 'Agência digital especializada em automação, criação de aplicativos e consultoria de IA para empresas modernas.',
    style: 'Futurista Escuro Neon (#000000 e #00e5ff)',
  },
  {
    name: 'Café Aurora',
    business: 'Cafeteria Artesanal',
    desc: 'Cafeteria de grãos especiais selecionados, cardápio artesanal, ambiente acolhedor e encomendas pelo WhatsApp.',
    style: 'Minimalista Moderno',
  },
  {
    name: 'Clínica Vida Plena',
    business: 'Saúde & Bem-Estar',
    desc: 'Clínica multidisciplinar com agendamento online, equipe especializada e atendimento humanizado.',
    style: 'Corporativo Elegante',
  },
];

export const SiteBuilderModal: React.FC<SiteBuilderModalProps> = ({
  isOpen,
  onClose,
  speechRate = 1.04,
  onRecordHistory,
}) => {
  const [siteName, setSiteName] = useState('Nexus Tech Studio');
  const [businessType, setBusinessType] = useState('Tecnologia & Inteligência Artificial');
  const [description, setDescription] = useState(
    'Plataforma moderna de soluções digitais com atendimento rápido, portfólio de projetos e formulário de contato.'
  );
  const [visualStyle, setVisualStyle] = useState(VISUAL_STYLES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedHtml, setGeneratedHtml] = useState<string | null>(null);
  const [activePreviewTab, setActivePreviewTab] = useState<'preview' | 'code'>('preview');
  const [copied, setCopied] = useState(false);
  const [isSpeakingNexus, setIsSpeakingNexus] = useState(false);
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

  useEffect(() => {
    if (!isOpen) {
      stopNexusSpeech();
      stopListening();
      setIsSpeakingNexus(false);
    }
    return () => {
      stopNexusSpeech();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const speakSummary = (text: string) => {
    if (!isSpeechSynthesisSupported()) return;
    speakAsNexus(text, {
      rate: speechRate,
      onStart: () => setIsSpeakingNexus(true),
      onEnd: () => setIsSpeakingNexus(false),
    });
  };

  const runSiteGeneration = async (
    customDesc?: string,
    speakResult = false
  ) => {
    const finalDesc = (customDesc ?? description).trim();
    const finalName = siteName.trim() || 'Site IA NEXUS';
    if (!finalDesc || isGenerating) return;

    feedback.feedback('launch');
    stopNexusSpeech();
    setIsSpeakingNexus(false);
    setIsGenerating(true);

    try {
      const { html } = await generateWebsiteHtmlWithPollinations({
        siteName: finalName,
        businessType: businessType.trim() || 'Negócio Digital',
        description: finalDesc,
        visualStyle,
      });

      setGeneratedHtml(html);
      setActivePreviewTab('preview');

      if (onRecordHistory) {
        onRecordHistory(
          finalName,
          `Criador de Sites IA — ${finalName} (${businessType.trim()}) · Estilo: ${visualStyle}`,
          html
        );
      }

      if (speakResult) {
        speakSummary(
          `Pronto! O site ${finalName} foi criado com sucesso pelo IA Nexus. A pré-visualização ao vivo e o código HTML completo já estão exibidos na tela para você testar ou baixar.`
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateSite = async (e: React.FormEvent) => {
    e.preventDefault();
    await runSiteGeneration(undefined, true);
  };

  const handleVoiceDictateSite = () => {
    feedback.feedback('click');
    stopNexusSpeech();
    setIsSpeakingNexus(false);
    clearMicError();

    toggleListening((spoken) => {
      const clean = spoken.trim();
      if (!clean) return;
      setDescription(clean);
      void runSiteGeneration(clean, true);
    });
  };

  const handleCopyHtml = () => {
    if (!generatedHtml) return;
    feedback.feedback('click');
    void copyTextSafely(generatedHtml).then((ok) => {
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    });
  };

  const handleDownloadHtml = () => {
    if (!generatedHtml) return;
    feedback.feedback('click');
    const blob = new Blob([generatedHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${siteName.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'site'}_index.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-builder-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#03070d] border border-[#00e5ff]/60 rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(0,229,255,0.25)] flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Luminous Bar */}
        <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#00e5ff] to-transparent shadow-[0_0_14px_#00e5ff]" />

        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-black/70 border-b border-cyan-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-[#00e5ff]/60 flex items-center justify-center text-[#00e5ff] shadow-[0_0_15px_rgba(0,229,255,0.35)]">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950/90 text-[#00e5ff] border border-[#00e5ff]/50">
                  IA GRATUITA · USO IMEDIATO
                </span>
                <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                  HTML5 Completo em Português
                </span>
              </div>
              <h2 id="site-builder-title" className="text-base sm:text-xl font-black text-white tracking-tight">
                Criador de Sites IA
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-900 hover:bg-cyan-950/60 border border-slate-800 hover:border-[#00e5ff]/60 text-slate-400 hover:text-white transition-colors"
            aria-label="Fechar Criador de Sites IA"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Quick Templates */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#00e5ff]" />
              <span>Modelos Rápidos de Exemplo:</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.name}
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    setSiteName(tpl.name);
                    setBusinessType(tpl.business);
                    setDescription(tpl.desc);
                    setVisualStyle(tpl.style);
                  }}
                  className="p-3 rounded-xl bg-[#050b14] hover:bg-cyan-950/30 border border-cyan-950 hover:border-[#00e5ff]/60 text-left transition-all group"
                >
                  <div className="text-xs font-bold text-white group-hover:text-[#00e5ff] transition-colors">
                    {tpl.name}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{tpl.business}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Site Builder Form */}
          <form onSubmit={handleGenerateSite} className="space-y-4 bg-[#050b14] border border-cyan-950/80 rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5">
                  Nome do Site ou Marca *
                </label>
                <input
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder="Ex: Studio Nexus Digital"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-cyan-950 focus:border-[#00e5ff] text-sm text-white placeholder-slate-500 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5">
                  Segmento / Tipo de Negócio
                </label>
                <input
                  type="text"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  placeholder="Ex: Loja Virtual, Portfólio, Restaurante, Clínica"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-cyan-950 focus:border-[#00e5ff] text-sm text-white placeholder-slate-500 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5">
                Estilo Visual
              </label>
              <select
                value={visualStyle}
                onChange={(e) => setVisualStyle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-cyan-950 focus:border-[#00e5ff] text-sm text-white outline-none"
              >
                {VISUAL_STYLES.map((style) => (
                  <option key={style} value={style}>
                    {style}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase">
                  O que o site deve conter? *
                </label>
                {isMicSupported && (
                  <button
                    type="button"
                    onClick={handleVoiceDictateSite}
                    disabled={isGenerating}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 border transition-all ${
                      isListening
                        ? 'bg-rose-600 text-white border-rose-400 shadow-[0_0_14px_rgba(244,63,94,0.6)] animate-pulse'
                        : 'bg-[#00e5ff]/15 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/60'
                    }`}
                  >
                    {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{isListening ? 'Ouvindo Ideia...' : 'Falar Ideia do Site'}</span>
                  </button>
                )}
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

              <textarea
                rows={3}
                value={isListening && interimTranscript ? interimTranscript : description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Digite ou clique no microfone para descrever os serviços, seções e visual do seu site..."
                className={`w-full px-3.5 py-2.5 rounded-xl bg-black border text-sm text-white placeholder-slate-500 outline-none resize-none ${
                  isListening ? 'border-rose-500' : 'border-cyan-950 focus:border-[#00e5ff]'
                }`}
                required
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-[11px] font-mono text-cyan-300/90">
                <span className="w-2 h-2 rounded-full bg-[#00e5ff] animate-ping" />
                <span>IA Gratuita · Microfone + Resposta Nexus</span>
              </div>

              <div className="flex items-center gap-2">
                {isMicSupported && (
                  <button
                    type="button"
                    onClick={handleVoiceDictateSite}
                    disabled={isGenerating}
                    className={`px-4 py-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition-all ${
                      isListening
                        ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                        : 'bg-black hover:bg-cyan-950/60 text-[#00e5ff] border-[#00e5ff]/60'
                    }`}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isListening ? 'Parar' : 'Falar'}</span>
                  </button>
                )}

                <button
                  type="submit"
                  disabled={isGenerating || !siteName.trim() || !description.trim()}
                  className="px-5 py-3 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 disabled:opacity-50 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,229,255,0.45)] active:scale-[0.98] transition-all"
                >
                  {isGenerating ? (
                    <>
                      <RotateCcw className="w-4 h-4 animate-spin" />
                      <span>Gerando Código HTML do Site...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>Gerar Site com IA Grátis Agora</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Generated Website Preview & HTML Code */}
          {generatedHtml && (
            <div className="rounded-2xl bg-[#050b14] border border-[#00e5ff]/50 overflow-hidden shadow-[0_0_30px_rgba(0,229,255,0.18)]">
              <div className="px-4 py-3 bg-black/80 border-b border-cyan-950 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#03070d] border border-cyan-950">
                  <button
                    type="button"
                    onClick={() => {
                      feedback.feedback('click');
                      setActivePreviewTab('preview');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      activePreviewTab === 'preview'
                        ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.35)]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Pré-visualização ao Vivo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      feedback.feedback('click');
                      setActivePreviewTab('code');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      activePreviewTab === 'code'
                        ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.35)]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Código HTML Completo</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isSpeechSynthesisSupported() && (
                    <button
                      type="button"
                      onClick={() => {
                        feedback.feedback('click');
                        if (isSpeakingNexus) {
                          stopNexusSpeech();
                          setIsSpeakingNexus(false);
                        } else {
                          speakSummary(
                            `O site ${siteName} está pronto na tela com pré-visualização ao vivo e código HTML completo para copiar ou baixar.`
                          );
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                        isSpeakingNexus
                          ? 'bg-rose-950/70 border-rose-500/70 text-rose-300'
                          : 'bg-cyan-950/70 hover:bg-[#00e5ff] border-[#00e5ff]/60 text-[#00e5ff] hover:text-black'
                      }`}
                    >
                      {isSpeakingNexus ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{isSpeakingNexus ? 'Parar Voz' : 'Ouvir Nexus'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyHtml}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-950 hover:border-[#00e5ff]/60 text-xs text-slate-200 flex items-center gap-1.5 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#00e5ff]" />}
                    <span>{copied ? 'HTML Copiado!' : 'Copiar HTML'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="px-3 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-[#00e5ff]/50 text-xs text-[#00e5ff] font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar index.html</span>
                  </button>
                </div>
              </div>

              {activePreviewTab === 'preview' ? (
                <div className="w-full h-[460px] bg-black">
                  <iframe
                    title={`Pré-visualização de ${siteName}`}
                    srcDoc={generatedHtml}
                    sandbox="allow-scripts"
                    className="w-full h-full border-0 bg-white"
                  />
                </div>
              ) : (
                <pre className="p-4 bg-black text-[11px] sm:text-xs font-mono text-cyan-200 overflow-x-auto max-h-[460px] leading-relaxed">
                  <code>{generatedHtml}</code>
                </pre>
              )}
            </div>
          )}

          {!generatedHtml && !isGenerating && (
            <div className="p-6 rounded-2xl bg-black/50 border border-dashed border-cyan-950 text-center space-y-2">
              <Layers className="w-7 h-7 text-[#00e5ff]/70 mx-auto" />
              <p className="text-xs text-slate-400">
                Preencha os campos acima e clique em <strong className="text-[#00e5ff]">Gerar Site com IA Grátis Agora</strong> para criar o código HTML completo do seu site em português instantaneamente.
              </p>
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
