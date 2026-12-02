import React, { useState, useEffect } from 'react';
import {
  X,
  Gamepad2,
  Sparkles,
  Code2,
  Play,
  Copy,
  Check,
  Download,
  RotateCcw,
  Wand2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import { generateHtml5GameWithPollinations } from '../services/pollinationsService';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { speakAsNexus, stopNexusSpeech, isSpeechSynthesisSupported } from '../utils/nexusVoice';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';
import { copyTextSafely } from '../utils/clipboard';

interface GameBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  speechRate?: number;
  onRecordHistory?: (gameTitle: string, promptSummary: string, generatedHtml: string) => void;
}

const GAME_GENRES = [
  'Arcade Espacial Neon',
  'Corrida / Desvio Rápido',
  'Quebra-Blocos / Breakout',
  'Snake Futurista',
  'Plataforma 2D',
];

const QUICK_GAME_IDEAS = [
  {
    title: 'Nexus Star Defender',
    genre: 'Arcade Espacial Neon',
    difficulty: 'Médio',
    idea: 'Uma nave espacial ciano neon que desvia de meteoros vermelhos e coleta cristais de energia no espaço sideral com placar e recorde.',
  },
  {
    title: 'Cyber Snake 2099',
    genre: 'Snake Futurista',
    difficulty: 'Médio',
    idea: 'Jogo da cobrinha futurista em grade escura neon azul, onde cada módulo coletado aumenta a velocidade e a pontuação.',
  },
  {
    title: 'Neon Brick Breaker',
    genre: 'Quebra-Blocos / Breakout',
    difficulty: 'Fácil',
    idea: 'Jogo estilo Breakout com barra luminosa controlável por mouse ou toque para rebater a bola e destruir blocos neon coloridos.',
  },
];

export const GameBuilderModal: React.FC<GameBuilderModalProps> = ({
  isOpen,
  onClose,
  speechRate = 1.04,
  onRecordHistory,
}) => {
  const [gameTitle, setGameTitle] = useState('Nexus Star Defender');
  const [gameGenre, setGameGenre] = useState(GAME_GENRES[0]);
  const [difficulty, setDifficulty] = useState<'Fácil' | 'Médio' | 'Difícil'>('Médio');
  const [gameIdea, setGameIdea] = useState(
    'Uma nave espacial azul neon que desvia de meteoros vermelhos e coleta cristais de energia para somar pontos e bater recordes.'
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedHtml, setGeneratedHtml] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'play' | 'code'>('play');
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

  const runGameGeneration = async (customIdea?: string, speakResult = false) => {
    const finalIdea = (customIdea ?? gameIdea).trim();
    const finalTitle = gameTitle.trim() || 'Jogo IA NEXUS';
    if (!finalIdea || isGenerating) return;

    feedback.feedback('launch');
    stopNexusSpeech();
    setIsSpeakingNexus(false);
    setIsGenerating(true);

    try {
      const { html } = await generateHtml5GameWithPollinations({
        gameTitle: finalTitle,
        gameGenre,
        gameIdea: finalIdea,
        difficulty,
      });

      setGeneratedHtml(html);
      setActiveTab('play');

      if (onRecordHistory) {
        onRecordHistory(
          finalTitle,
          `Criador de Jogos HTML5 — ${finalTitle} (${gameGenre}, ${difficulty})`,
          html
        );
      }

      if (speakResult) {
        speakSummary(
          `Seu jogo ${finalTitle} está pronto! Você já pode jogar agora mesmo na tela ou baixar o arquivo HTML5 completo.`
        );
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateGame = async (e: React.FormEvent) => {
    e.preventDefault();
    await runGameGeneration(undefined, true);
  };

  const handleVoiceDictateGame = () => {
    feedback.feedback('click');
    stopNexusSpeech();
    setIsSpeakingNexus(false);
    clearMicError();

    toggleListening((spoken) => {
      const clean = spoken.trim();
      if (!clean) return;
      setGameIdea(clean);
      void runGameGeneration(clean, true);
    });
  };

  const handleCopyCode = () => {
    if (!generatedHtml) return;
    feedback.feedback('click');
    void copyTextSafely(generatedHtml).then((ok) => {
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    });
  };

  const handleDownloadGame = () => {
    if (!generatedHtml) return;
    feedback.feedback('click');
    const blob = new Blob([generatedHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${gameTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'jogo'}_html5.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-builder-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-[#03070d] border border-[#00e5ff]/60 rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(0,229,255,0.25)] flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#00e5ff] to-transparent shadow-[0_0_14px_#00e5ff]" />

        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-black/70 border-b border-cyan-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-[#00e5ff]/60 flex items-center justify-center text-[#00e5ff] shadow-[0_0_15px_rgba(0,229,255,0.35)]">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950/90 text-[#00e5ff] border border-[#00e5ff]/50">
                  IA GRATUITA · USO IMEDIATO
                </span>
                <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                  Jogos HTML5 Jogáveis em Português
                </span>
              </div>
              <h2 id="game-builder-title" className="text-base sm:text-xl font-black text-white tracking-tight">
                Criador de Jogos IA (HTML5)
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
            aria-label="Fechar Criador de Jogos IA"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Quick Ideas */}
          <div className="space-y-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#00e5ff]" />
              <span>Ideias Prontas de Jogos HTML5:</span>
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {QUICK_GAME_IDEAS.map((preset) => (
                <button
                  key={preset.title}
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    setGameTitle(preset.title);
                    setGameGenre(preset.genre);
                    setDifficulty(preset.difficulty as 'Fácil' | 'Médio' | 'Difícil');
                    setGameIdea(preset.idea);
                  }}
                  className="p-3 rounded-xl bg-[#050b14] hover:bg-cyan-950/30 border border-cyan-950 hover:border-[#00e5ff]/60 text-left transition-all group"
                >
                  <div className="text-xs font-bold text-white group-hover:text-[#00e5ff] transition-colors">
                    {preset.title}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{preset.genre}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleGenerateGame} className="space-y-4 bg-[#050b14] border border-cyan-950/80 rounded-2xl p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5">
                  Nome do Jogo *
                </label>
                <input
                  type="text"
                  value={gameTitle}
                  onChange={(e) => setGameTitle(e.target.value)}
                  placeholder="Ex: Nexus Star Defender"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-cyan-950 focus:border-[#00e5ff] text-sm text-white placeholder-slate-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5">
                  Gênero do Jogo
                </label>
                <select
                  value={gameGenre}
                  onChange={(e) => setGameGenre(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-cyan-950 focus:border-[#00e5ff] text-sm text-white outline-none"
                >
                  {GAME_GENRES.map((genre) => (
                    <option key={genre} value={genre}>
                      {genre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase mb-1.5">
                  Dificuldade
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'Fácil' | 'Médio' | 'Difícil')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black border border-cyan-950 focus:border-[#00e5ff] text-sm text-white outline-none"
                >
                  <option value="Fácil">Fácil</option>
                  <option value="Médio">Médio</option>
                  <option value="Difícil">Difícil</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-mono font-bold text-slate-300 uppercase">
                  Ideia do Jogo HTML5 *
                </label>
                {isMicSupported && (
                  <button
                    type="button"
                    onClick={handleVoiceDictateGame}
                    disabled={isGenerating}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1.5 border transition-all ${
                      isListening
                        ? 'bg-rose-600 text-white border-rose-400 shadow-[0_0_14px_rgba(244,63,94,0.6)] animate-pulse'
                        : 'bg-[#00e5ff]/15 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/60'
                    }`}
                  >
                    {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{isListening ? 'Ouvindo Ideia...' : 'Falar Ideia do Jogo'}</span>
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
                value={isListening && interimTranscript ? interimTranscript : gameIdea}
                onChange={(e) => setGameIdea(e.target.value)}
                placeholder="Digite ou clique no microfone e fale a ideia do jogo HTML5, objetivos e visual..."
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
                    onClick={handleVoiceDictateGame}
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
                  disabled={isGenerating || !gameTitle.trim() || !gameIdea.trim()}
                  className="px-5 py-3 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 disabled:opacity-50 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,229,255,0.45)] active:scale-[0.98] transition-all"
                >
                  {isGenerating ? (
                    <>
                      <RotateCcw className="w-4 h-4 animate-spin" />
                      <span>Criando Jogo HTML5 com IA...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>Gerar Jogo HTML5 com IA Grátis Agora</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Playable Preview & Code */}
          {generatedHtml && (
            <div className="rounded-2xl bg-[#050b14] border border-[#00e5ff]/50 overflow-hidden shadow-[0_0_30px_rgba(0,229,255,0.18)]">
              <div className="px-4 py-3 bg-black/80 border-b border-cyan-950 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#03070d] border border-cyan-950">
                  <button
                    type="button"
                    onClick={() => {
                      feedback.feedback('click');
                      setActiveTab('play');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      activeTab === 'play'
                        ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.35)]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Jogar Agora</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      feedback.feedback('click');
                      setActiveTab('code');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                      activeTab === 'code'
                        ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.35)]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>Código HTML5</span>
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
                            `O jogo ${gameTitle} está pronto para jogar na tela! Você também pode ver ou baixar o código HTML5 completo.`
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
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-cyan-950 hover:border-[#00e5ff]/60 text-xs text-slate-200 flex items-center gap-1.5 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#00e5ff]" />}
                    <span>{copied ? 'Código Copiado!' : 'Copiar Código'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadGame}
                    className="px-3 py-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-[#00e5ff]/50 text-xs text-[#00e5ff] font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Baixar Jogo .html</span>
                  </button>
                </div>
              </div>

              {activeTab === 'play' ? (
                <div className="w-full h-[480px] bg-black">
                  <iframe
                    title={`Jogo HTML5 ${gameTitle}`}
                    srcDoc={generatedHtml}
                    sandbox="allow-scripts"
                    className="w-full h-full border-0 bg-black"
                  />
                </div>
              ) : (
                <pre className="p-4 bg-black text-[11px] sm:text-xs font-mono text-cyan-200 overflow-x-auto max-h-[480px] leading-relaxed">
                  <code>{generatedHtml}</code>
                </pre>
              )}
            </div>
          )}

          {!generatedHtml && !isGenerating && (
            <div className="p-6 rounded-2xl bg-black/50 border border-dashed border-cyan-950 text-center space-y-2">
              <Gamepad2 className="w-7 h-7 text-[#00e5ff]/70 mx-auto" />
              <p className="text-xs text-slate-400">
                Descreva sua <strong className="text-[#00e5ff]">Ideia do Jogo HTML5</strong> acima e clique em{' '}
                <strong className="text-[#00e5ff]">Gerar Jogo HTML5 com IA Grátis Agora</strong> para gerar e jogar imediatamente.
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
