import React, { useState, useEffect, useRef } from 'react';
import { AITool } from '../types';
import { IconRenderer } from './IconRenderer';
import {
  X,
  Heart,
  Play,
  Copy,
  Check,
  Code2,
  BookOpen,
  Zap,
  Sliders,
  Download,
  AlertCircle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import { executeToolWithPollinations } from '../services/pollinationsService';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { speakAsNexus, stopNexusSpeech, isSpeechSynthesisSupported } from '../utils/nexusVoice';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';
import { copyTextSafely } from '../utils/clipboard';

interface ToolDetailModalProps {
  tool: AITool | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (toolId: string) => void;
  onRecordHistory: (tool: AITool, prompt: string, result: string) => void;
  speechRate?: number;
  autoStartVoice?: boolean;
}

export const ToolDetailModal: React.FC<ToolDetailModalProps> = ({
  tool,
  onClose,
  isFavorite,
  onToggleFavorite,
  onRecordHistory,
  speechRate = 1.04,
  autoStartVoice = false,
}) => {
  const [activeTab, setActiveTab] = useState<'execute' | 'about' | 'api'>('execute');
  const [prompt, setPrompt] = useState<string>(() => tool?.samplePrompts[0] || '');
  const [parameters, setParameters] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    tool?.parameters.forEach((param) => {
      initial[param.id] = param.defaultValue;
    });
    return initial;
  });
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedApi, setCopiedApi] = useState(false);
  const [autoSpeakNexus, setAutoSpeakNexus] = useState(true);
  const [isSpeakingNexus, setIsSpeakingNexus] = useState(false);
  const [showMicModal, setShowMicModal] = useState(false);
  const [voiceReadyHint, setVoiceReadyHint] = useState(Boolean(autoStartVoice));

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

  // Sync state when selected tool changes
  useEffect(() => {
    stopNexusSpeech();
    stopListening();
    setIsSpeakingNexus(false);
    setVoiceReadyHint(Boolean(autoStartVoice));

    if (tool) {
      setPrompt(tool.samplePrompts[0] || '');
      const initial: Record<string, string> = {};
      tool.parameters.forEach((param) => {
        initial[param.id] = param.defaultValue;
      });
      setParameters(initial);
      setResult(null);
      setError(null);
      setActiveTab('execute');
    }

    return () => {
      stopNexusSpeech();
    };
  }, [tool?.id, autoStartVoice]);

  const handleCloseModal = () => {
    stopNexusSpeech();
    stopListening();
    setIsSpeakingNexus(false);
    onClose();
  };

  const handleParameterChange = (paramId: string, val: string) => {
    setParameters((prev) => ({ ...prev, [paramId]: val }));
  };

  const speakResultAloud = (textToSpeak: string) => {
    if (!isSpeechSynthesisSupported() || !textToSpeak.trim()) return;
    speakAsNexus(textToSpeak, {
      rate: speechRate,
      onStart: () => setIsSpeakingNexus(true),
      onEnd: () => setIsSpeakingNexus(false),
    });
  };

  const handleToggleSpeakResult = () => {
    feedback.feedback('click');
    if (isSpeakingNexus) {
      stopNexusSpeech();
      setIsSpeakingNexus(false);
      return;
    }
    if (result) {
      speakResultAloud(result);
    }
  };

  const handleExecute = async (overridePrompt?: string, forceSpeak = false) => {
    const activePrompt = (overridePrompt ?? prompt).trim();
    if (!tool || !activePrompt || isLoading) return;

    feedback.feedback('execute');
    stopNexusSpeech();
    setIsSpeakingNexus(false);
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const generatedResult = await executeToolWithPollinations({
        toolId: tool.id,
        toolName: tool.name,
        category: tool.category,
        prompt: activePrompt,
        parameters,
      });

      setResult(generatedResult);
      onRecordHistory(tool, activePrompt, generatedResult);

      if (forceSpeak || autoSpeakNexus) {
        speakResultAloud(`Resultado de ${tool.name}. ${generatedResult}`);
      }
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || 'Falha ao processar solicitação.';
      setError(errMsg);
      if (forceSpeak) {
        speakResultAloud(`Não foi possível concluir no momento. ${errMsg}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVoiceMicClick = () => {
    feedback.feedback('click');
    stopNexusSpeech();
    setIsSpeakingNexus(false);
    setVoiceReadyHint(false);
    clearMicError();

    toggleListening((spokenText) => {
      const clean = spokenText.trim();
      if (!clean) return;
      setActiveTab('execute');
      setPrompt(clean);
      void handleExecute(clean, true);
    });
  };

  if (!tool) return null;

  const copyToClipboard = (text: string) => {
    feedback.feedback('click');
    void copyTextSafely(text).then((ok) => {
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    });
  };

  const downloadResult = () => {
    if (!result) return;
    feedback.feedback('click');
    const blob = new Blob([result], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tool.name.toLowerCase().replace(/\s+/g, '_')}_resultado.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const apiCurlSample = `curl -X POST https://nexus-ai-100.internal/api/tool-execute \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(
    {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      prompt: "Seu prompt detalhado aqui",
      parameters: parameters,
    },
    null,
    2
  )}'`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-slate-950 border border-cyan-900/60 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.2)] overflow-hidden flex flex-col max-h-[92vh] my-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-cyan-950/80 bg-black/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
              <IconRenderer name={tool.icon} className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-cyan-400 font-semibold">
                  #{tool.number.toString().padStart(2, '0')}
                </span>
                <span className="text-xs text-slate-400">·</span>
                <span className="text-xs text-slate-300 font-medium">{tool.category}</span>
                <span className="text-xs text-slate-400">·</span>
                <span className="text-[11px] font-mono text-cyan-400 px-1.5 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/20">
                  {tool.statusLabel}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">{tool.name}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                feedback.feedback('favorite');
                onToggleFavorite(tool.id);
              }}
              className={`p-2.5 rounded-lg border transition-all ${
                isFavorite
                  ? 'bg-rose-950/60 border-rose-500 text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.3)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              aria-label="Favoritar ferramenta"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-400 text-rose-400' : ''}`} />
            </button>
            <button
              onClick={() => {
                feedback.feedback('click');
                handleCloseModal();
              }}
              className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
              aria-label="Fechar janela"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs inside individual tool screen */}
        <div className="flex items-center gap-2 px-4 sm:px-6 pt-3 border-b border-slate-900 bg-slate-950">
          <button
            onClick={() => {
              feedback.feedback('click');
              setActiveTab('execute');
            }}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'execute'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Execução Interativa</span>
          </button>
          <button
            onClick={() => {
              feedback.feedback('click');
              setActiveTab('about');
            }}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'about'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Capacidades & Casos</span>
          </button>
          <button
            onClick={() => {
              feedback.feedback('click');
              setActiveTab('api');
            }}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'api'
                ? 'border-cyan-400 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Estrutura de API</span>
          </button>
        </div>

        {/* Body content based on active tab */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === 'execute' && (
            <div className="space-y-5">
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{tool.description}</p>

              {/* Parameters selectors if any */}
              {tool.parameters.length > 0 && (
                <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Parâmetros de Calibração</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {tool.parameters.map((param) => (
                      <div key={param.id} className="space-y-1">
                        <label className="text-xs text-slate-300 font-medium block">
                          {param.label}
                        </label>
                        <select
                          value={parameters[param.id] || param.defaultValue}
                          onChange={(e) => {
                            feedback.feedback('click');
                            handleParameterChange(param.id, e.target.value);
                          }}
                          className="w-full bg-black/80 border border-slate-800 focus:border-cyan-400 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none"
                        >
                          {param.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sample Prompts Chips */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-400 font-medium">Exemplos para testar agora:</span>
                <div className="flex flex-wrap gap-2">
                  {tool.samplePrompts.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        feedback.feedback('click');
                        setPrompt(sample);
                      }}
                      className="text-xs bg-slate-900 hover:bg-cyan-950/70 border border-slate-800 hover:border-cyan-600/50 text-slate-300 hover:text-cyan-300 px-3 py-1.5 rounded-lg text-left transition-colors"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompt Textarea + Microfone Nexus */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs text-slate-300 font-semibold">
                    Instrução / Prompt para {tool.name}:
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        feedback.feedback('click');
                        setAutoSpeakNexus((v) => {
                          if (v) {
                            stopNexusSpeech();
                            setIsSpeakingNexus(false);
                          }
                          return !v;
                        });
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 border transition-all ${
                        autoSpeakNexus
                          ? 'bg-cyan-950/70 text-[#00e5ff] border-[#00e5ff]/60'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                      title="Ativar ou desativar resposta por voz automática do Nexus"
                    >
                      {autoSpeakNexus ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                      <span>{autoSpeakNexus ? 'Voz Nexus: Ativa' : 'Voz Nexus: Mudo'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleVoiceMicClick}
                      disabled={isLoading || !isMicSupported}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 border transition-all active:scale-95 ${
                        isListening
                          ? 'bg-rose-600 text-white border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.65)] animate-pulse'
                          : 'bg-[#00e5ff]/15 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/60'
                      }`}
                      title="Fale seu pedido no microfone que o Nexus responde e mostra o resultado"
                    >
                      {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      <span>{isListening ? 'Parar Microfone' : 'Falar no Microfone'}</span>
                    </button>
                  </div>
                </div>

                {isListening && (
                  <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/60 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                      <div className="text-xs text-rose-100 truncate">
                        <strong className="text-rose-300">Nexus ouvindo você: </strong>
                        <span>{interimTranscript || 'Pode falar seu pedido agora...'}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleVoiceMicClick}
                      className="text-[11px] font-bold text-rose-200 hover:text-white underline shrink-0"
                    >
                      Concluir
                    </button>
                  </div>
                )}

                {voiceReadyHint && !isListening && isMicSupported && (
                  <button
                    type="button"
                    onClick={handleVoiceMicClick}
                    className="w-full p-3 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/70 border border-[#00e5ff]/70 flex items-center justify-between gap-3 text-left transition-all shadow-[0_0_20px_rgba(0,229,255,0.2)] active:scale-[0.99]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-[#00e5ff] text-black flex items-center justify-center shrink-0">
                        <Mic className="w-4 h-4" />
                      </span>
                      <div className="text-xs text-cyan-100">
                        <strong className="text-[#00e5ff] block">Microfone Pronto!</strong>
                        <span>Toque aqui para falar seu pedido e ouvir a Nexus responder</span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#00e5ff] text-black font-bold text-[11px] shrink-0">
                      Falar Agora
                    </span>
                  </button>
                )}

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
                  value={isListening && interimTranscript ? interimTranscript : prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={4}
                  placeholder={`Digite ou toque no microfone e fale o que deseja para ${tool.name}...`}
                  className={`w-full bg-black/70 border rounded-xl p-3 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors ${
                    isListening ? 'border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.25)]' : 'border-slate-800 focus:border-cyan-400'
                  }`}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping inline-block" />
                  <span>IA Gratuita · Microfone + Resposta em Voz</span>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={handleVoiceMicClick}
                    disabled={isLoading || !isMicSupported}
                    className={`min-h-[42px] px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 border transition-all active:scale-[0.98] ${
                      isListening
                        ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400 shadow-[0_0_18px_rgba(244,63,94,0.55)] animate-pulse'
                        : 'bg-[#050b14] hover:bg-cyan-950/60 text-[#00e5ff] border-[#00e5ff]/60'
                    }`}
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isListening ? 'Ouvindo...' : 'Falar'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExecute()}
                    disabled={!prompt.trim() || isLoading}
                    className="min-h-[42px] px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-black font-bold text-xs sm:text-sm rounded-xl flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.4)] active:scale-[0.98] transition-all"
                  >
                    {isLoading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>Processando com IA...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-black" />
                        <span>Executar {tool.name}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Error display if any */}
              {error && (
                <div className="p-3.5 bg-rose-950/50 border border-rose-800/60 rounded-xl text-xs text-rose-300 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-rose-200">Não foi possível processar</div>
                    <div>{error}</div>
                  </div>
                </div>
              )}

              {/* Result Container */}
              {result && (
                <div className="mt-4 p-4 sm:p-5 bg-black/90 border border-cyan-800/50 rounded-xl shadow-[0_0_25px_rgba(6,182,212,0.15)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900">
                    <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-cyan-400" />
                      <span>Resultado Gerado</span>
                      {isSpeakingNexus && (
                        <span className="ml-1 px-2 py-0.5 rounded-full bg-[#00e5ff]/20 border border-[#00e5ff]/50 text-[10px] text-[#00e5ff] animate-pulse">
                          Nexus falando...
                        </span>
                      )}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {isSpeechSynthesisSupported() && (
                        <button
                          type="button"
                          onClick={handleToggleSpeakResult}
                          className={`px-2.5 py-1 text-xs rounded border flex items-center gap-1.5 font-semibold transition-colors ${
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
                        onClick={() => copyToClipboard(result)}
                        className="px-2.5 py-1 text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-800 flex items-center gap-1.5 transition-colors"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'Copiado' : 'Copiar'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={downloadResult}
                        className="px-2.5 py-1 text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 rounded border border-slate-800 flex items-center gap-1.5 transition-colors"
                        title="Baixar em formato Markdown"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar</span>
                      </button>
                    </div>
                  </div>
                  <div className="prose prose-invert prose-cyan max-w-none text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap font-sans">
                    {result}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-5 text-slate-200">
              <div>
                <h3 className="text-sm font-bold text-white mb-1">Sobre esta Ferramenta</h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{tool.description}</p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">Capacidades Principais</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {tool.capabilities.map((cap, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-900/60 border border-slate-800/80 rounded-xl flex items-center gap-2.5"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />
                      <span className="text-xs text-slate-200 font-medium">{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white mb-2">Casos de Uso Recomendados</h3>
                <ul className="space-y-2 text-xs text-slate-300 list-disc list-inside">
                  <li>Automatização de fluxos repetitivos e geração de rascunhos de alta fidelidade.</li>
                  <li>Padronização de diretrizes de qualidade na categoria {tool.category}.</li>
                  <li>Redução drástica do tempo de ideação e validação de hipóteses técnicas.</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 mb-1">
                  <Code2 className="w-4 h-4" />
                  <span>Estrutura de Integração de API</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  A arquitetura do IA NEXUS foi projetada para que cada uma das 100 ferramentas funcione de forma pública, gratuita e imediata via API REST, pronta para integração em outros sistemas.
                </p>
              </div>

              {/* Endpoint Specs */}
              <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Endpoint Interno:</span>
                  <span className="text-cyan-400 font-semibold">{tool.apiDocs.endpoint}</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">Método HTTP:</span>
                  <span className="text-emerald-400 font-semibold">{tool.apiDocs.method}</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-slate-400">ID da Ferramenta:</span>
                  <span className="text-slate-200">{tool.id}</span>
                </div>
                <div>
                  <div className="text-slate-400 mb-1">Descrição do Esquema:</div>
                  <div className="text-slate-300 text-[11px] font-sans">{tool.apiDocs.schemaDescription}</div>
                </div>
              </div>

              {/* cURL Example */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Exemplo de Requisição cURL:</span>
                  <button
                    onClick={() => {
                      void copyTextSafely(apiCurlSample).then((ok) => {
                        if (ok) {
                          setCopiedApi(true);
                          setTimeout(() => setCopiedApi(false), 2000);
                        }
                      });
                    }}
                    className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono"
                  >
                    {copiedApi ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedApi ? 'Copiado!' : 'Copiar cURL'}</span>
                  </button>
                </div>
                <pre className="p-3.5 bg-black border border-slate-800 rounded-xl overflow-x-auto text-[11px] font-mono text-slate-300">
                  <code>{apiCurlSample}</code>
                </pre>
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
