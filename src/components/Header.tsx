import React, { useState } from 'react';
import { Bot, Heart, History, Sparkles, Volume2, VolumeX, Sliders, Search, X, HelpCircle, User as UserIcon, Mic, MicOff, AlertCircle, BookOpen, ScanLine } from 'lucide-react';
import { feedback } from '../utils/feedback';
import { AssistantTone } from '../types';
import { useAuth } from '../context/AuthContext';
import { SyncStatusIndicator } from './SyncStatusIndicator';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';
import { detectVoiceCommand } from '../utils/voiceCommands';
import agenteTelaAvatar from '../assets/images/agente_tela_avatar_1796049213790.jpg';

export type NavTab = 'home' | 'tools' | 'library' | 'favorites' | 'history';

interface HeaderProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  favoritesCount: number;
  historyCount: number;
  currentTone: AssistantTone;
  onOpenChat: () => void;
  onOpenSettings: () => void;
  onOpenQuickGuide?: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  matchingCount?: number;
  totalCount?: number;
  onManualSync?: () => Promise<void>;
  onOpenSecurityScanner?: () => void;
  onOpenUniversalScanner?: () => void;
  onOpenAgenteTela?: () => void;
  onNavigateToPricing?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  favoritesCount,
  historyCount,
  currentTone,
  onOpenChat,
  onOpenSettings,
  onOpenQuickGuide,
  searchQuery,
  onSearchChange,
  matchingCount = 100,
  totalCount = 100,
  onManualSync,
  onOpenSecurityScanner,
  onOpenUniversalScanner,
  onOpenAgenteTela,
  onNavigateToPricing,
}) => {
  const { user } = useAuth();
  const [soundOn, setSoundOn] = useState<boolean>(() => feedback.isSoundEnabled());

  const {
    isListening,
    isSupported: isSpeechSupported,
    errorMessage: speechError,
    isPermissionDenied: isSpeechPermDenied,
    toggleListening,
    clearError: clearSpeechError,
    requestPermission,
  } = useSpeechRecognition();

  const [isPermModalOpen, setIsPermModalOpen] = useState(false);

  const handleVoiceSearch = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    feedback.feedback('click');

    toggleListening((transcript: string) => {
      if (!transcript || !transcript.trim()) return;

      const cmd = detectVoiceCommand(transcript, 'global');
      if (cmd) {
        feedback.feedback('launch');
        if (cmd.type === 'OPEN_SETTINGS') {
          onOpenSettings();
          return;
        }
        if (cmd.type === 'NAV_HOME') {
          setActiveTab('home');
          return;
        }
        if (cmd.type === 'NAV_TOOLS') {
          setActiveTab('tools');
          return;
        }
        if (cmd.type === 'NAV_LIBRARY') {
          setActiveTab('library');
          return;
        }
        if (cmd.type === 'NAV_FAVORITES') {
          setActiveTab('favorites');
          return;
        }
        if (cmd.type === 'NAV_HISTORY' || cmd.type === 'NAV_TIMELINE') {
          setActiveTab('history');
          return;
        }
        if (cmd.type === 'OPEN_SECURITY_SCANNER') {
          if (onOpenSecurityScanner) {
            onOpenSecurityScanner();
          } else {
            setActiveTab('tools');
            onSearchChange('079');
          }
          return;
        }
        if (cmd.type === 'NAV_PRICING') {
          if (onNavigateToPricing) {
            onNavigateToPricing();
          } else {
            setActiveTab('home');
            setTimeout(() => {
              const el = document.getElementById('pricing-section');
              el?.scrollIntoView({ behavior: 'smooth' });
            }, 100);
          }
          return;
        }
      }

      onSearchChange(transcript.trim());
    });
  };

  const toggleSound = () => {
    const newState = !soundOn;
    feedback.setSoundEnabled(newState);
    feedback.setHapticsEnabled(newState);
    setSoundOn(newState);
    if (newState) {
      feedback.feedback('click');
    }
  };

  const handleNav = (tab: NavTab) => {
    feedback.feedback('click');
    setActiveTab(tab);
  };

  return (
    <header className="sticky top-0 z-30 bg-black/95 backdrop-blur-md border-b border-cyan-950/80 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          {/* Zone 1: Brand wordmark */}
          <button
            onClick={() => handleNav('home')}
            className="flex items-center gap-1.5 sm:gap-2 text-left group shrink-0 focus:outline-none"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl overflow-hidden bg-black border border-[#00e5ff]/60 flex items-center justify-center group-hover:border-[#00e5ff] group-hover:shadow-[0_0_16px_rgba(0,229,255,0.55)] transition-all shrink-0">
              <img
                src="/pwa-192x192.png"
                alt="Logo IA NEXUS"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <span className="text-xs sm:text-base lg:text-lg font-bold tracking-wider text-white flex items-center gap-1 whitespace-nowrap">
                IA <span className="text-cyan-400 font-extrabold neon-text-glow">NEXUS</span>
              </span>
            </div>
          </button>

          {/* Zone 2: Persistent Search Bar (Desktop / Tablet) */}
          <div className="hidden sm:flex items-center flex-1 max-w-xs md:max-w-sm lg:max-w-md relative mx-1 lg:mx-3">
            <Search
              className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none transition-colors ${
                isListening ? 'text-red-400 animate-pulse' : 'text-cyan-400/80'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={isListening ? 'Ouvindo sua voz... Fale agora...' : 'Buscar entre as 100 IAs por nome ou categoria...'}
              className={`w-full bg-slate-950/90 border rounded-xl pl-9 pr-28 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                isListening
                  ? 'border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.35)] ring-1 ring-red-400/50'
                  : 'border-slate-800 focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(6,182,212,0.25)] focus:ring-1 focus:ring-cyan-400/50'
              }`}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    onSearchChange('');
                  }}
                  className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                  title="Limpar pesquisa"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}

              {/* Voice Search Microphone Button (Desktop) */}
              {isSpeechSupported && (
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  className={`p-1.5 rounded-lg transition-all flex items-center justify-center ${
                    isListening
                      ? 'bg-red-500/25 text-red-400 border border-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.5)] animate-pulse'
                      : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-800/80'
                  }`}
                  title={isListening ? 'Ouvindo... Clique para interromper' : 'Pesquisar ferramentas por voz (Web Speech API)'}
                  aria-label={isListening ? 'Parar gravação de voz' : 'Pesquisar ferramentas por voz'}
                >
                  <Mic className={`w-3.5 h-3.5 ${isListening ? 'animate-bounce text-red-400' : ''}`} />
                </button>
              )}

              <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/90 border border-cyan-500/30 px-1.5 py-0.5 rounded pointer-events-none">
                {searchQuery ? `${matchingCount}` : `${totalCount}`}
              </span>
            </div>

            {/* Desktop Speech Error Popover */}
            {speechError && (
              <div className="absolute left-0 top-full mt-2 w-full z-50 shadow-2xl animate-fadeIn">
                <MicErrorNotice
                  message={speechError}
                  isPermissionDenied={isSpeechPermDenied}
                  onRetryPermission={requestPermission}
                  onOpenHelp={() => setIsPermModalOpen(true)}
                  onDismiss={clearSpeechError}
                  compact
                />
              </div>
            )}
          </div>

          {/* Zone 3: Navigation links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-400">
            <button
              onClick={() => handleNav('home')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'home'
                  ? 'text-cyan-400 border-b-2 border-cyan-400 pb-0.5 font-semibold'
                  : 'hover:text-slate-200'
              }`}
            >
              Início
            </button>
            <button
              onClick={() => handleNav('tools')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'tools'
                  ? 'text-cyan-400 border-b-2 border-cyan-400 pb-0.5 font-semibold'
                  : 'hover:text-slate-200'
              }`}
            >
              100 Ferramentas
            </button>
            <button
              onClick={() => handleNav('library')}
              className={`whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                activeTab === 'library'
                  ? 'text-[#00e5ff] border-b-2 border-[#00e5ff] pb-0.5 font-bold drop-shadow-[0_0_8px_rgba(0,229,255,0.4)]'
                  : 'hover:text-[#00e5ff] text-slate-300'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-[#00e5ff]" />
              <span>Biblioteca de IAs</span>
              <span className="text-[10px] font-mono text-black font-extrabold bg-[#00e5ff] px-1.5 py-0.2 rounded shadow-[0_0_8px_rgba(0,229,255,0.4)]">
                100
              </span>
            </button>
            <button
              onClick={() => handleNav('favorites')}
              className={`whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                activeTab === 'favorites'
                  ? 'text-cyan-400 border-b-2 border-cyan-400 pb-0.5 font-semibold'
                  : 'hover:text-slate-200'
              }`}
            >
              <Heart className="w-3.5 h-3.5 text-cyan-400" />
              Favoritos
              {favoritesCount > 0 && (
                <span className="text-xs text-cyan-300 font-mono">({favoritesCount})</span>
              )}
            </button>
            <button
              onClick={() => handleNav('history')}
              className={`whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                activeTab === 'history'
                  ? 'text-cyan-400 border-b-2 border-cyan-400 pb-0.5 font-semibold'
                  : 'hover:text-slate-200'
              }`}
            >
              <History className="w-3.5 h-3.5 text-cyan-400" />
              Histórico
              {historyCount > 0 && (
                <span className="text-xs text-cyan-300 font-mono">({historyCount})</span>
              )}
            </button>
            <button
              onClick={() => {
                feedback.feedback('click');
                if (onNavigateToPricing) {
                  onNavigateToPricing();
                } else {
                  setActiveTab('home');
                  setTimeout(() => {
                    document.getElementById('pricing-section')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }
              }}
              className="whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors hover:text-[#00e5ff] text-slate-300 font-medium"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#00e5ff]" />
              <span>Planos</span>
              <span className="text-[10px] font-mono text-black font-bold bg-[#00e5ff] px-1.5 py-0.2 rounded shadow-[0_0_8px_rgba(0,229,255,0.4)]">
                Pro
              </span>
            </button>
          </nav>

          {/* Zone 4: Actions (Compact on Mobile so zero buttons clip off-screen) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {onOpenQuickGuide && (
              <button
                onClick={() => {
                  feedback.feedback('click');
                  onOpenQuickGuide();
                }}
                className="hidden sm:flex p-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 transition-colors items-center gap-1.5"
                title="Abrir Guia Rápido do Aplicativo"
                aria-label="Abrir Guia Rápido"
              >
                <HelpCircle className="w-4 h-4" />
                <span className="hidden 2xl:inline text-xs font-mono text-cyan-400">Guia</span>
              </button>
            )}

            {/* Cloud Sync Status Indicator (hidden on tiny phones to prevent right-edge overflow) */}
            <div className="hidden sm:block">
              <SyncStatusIndicator
                onOpenSettings={onOpenSettings}
                onManualSync={onManualSync}
                favoritesCount={favoritesCount}
                historyCount={historyCount}
              />
            </div>

            {/* User Profile Avatar (if logged in) */}
            {user && (
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  onOpenSettings();
                }}
                className="hidden sm:flex p-1 rounded-lg bg-slate-950 hover:bg-slate-900 border border-cyan-900/60 hover:border-cyan-400 transition-all items-center gap-1.5"
                title={`Conta: ${user.displayName || user.email}. Clique para abrir configurações.`}
                aria-label="Perfil do usuário"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Avatar'}
                    className="w-6 h-6 rounded-full border border-cyan-400 object-cover"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-cyan-950 border border-cyan-500/60 flex items-center justify-center text-cyan-300 text-[10px] font-bold">
                    <UserIcon className="w-3.5 h-3.5" />
                  </div>
                )}
                <span className="hidden 2xl:inline text-xs font-mono text-cyan-300 max-w-[70px] truncate">
                  {user.displayName?.split(' ')[0] || 'Conta'}
                </span>
              </button>
            )}

            <button
              onClick={() => {
                feedback.feedback('click');
                onOpenSettings();
              }}
              className="p-1.5 sm:p-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-1.5"
              title={`Configurações da Assistente (Tom: ${currentTone})`}
              aria-label="Abrir configurações de tom de voz"
            >
              <Sliders className="w-4 h-4" />
              <span className="hidden xl:inline text-xs font-mono text-cyan-400">
                {currentTone}
              </span>
            </button>

            <button
              onClick={toggleSound}
              className={`p-1.5 sm:p-2 rounded-lg border transition-all ${
                soundOn
                  ? 'bg-slate-900 border-cyan-500/40 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.2)]'
                  : 'bg-slate-950 border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
              title={soundOn ? 'Efeitos sonoros e táteis ativados' : 'Efeitos sonoros e táteis desativados'}
              aria-label={soundOn ? 'Desativar som e vibração' : 'Ativar som e vibração'}
            >
              {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {onOpenUniversalScanner && (
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('launch');
                  onOpenUniversalScanner();
                }}
                className="flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 text-xs font-bold text-[#00e5ff] bg-[#050b14] hover:bg-[#00e5ff] hover:text-black border border-[#00e5ff]/60 rounded-lg shadow-[0_0_12px_rgba(0,229,255,0.22)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                title="Abrir Scanner de Documentos, Objetos e QR Code"
                aria-label="Abrir Scanner de Documentos e Objetos"
              >
                <ScanLine className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline">Scanner</span>
              </button>
            )}

            {onOpenAgenteTela && (
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('launch');
                  onOpenAgenteTela();
                }}
                className="flex items-center gap-1.5 p-1 sm:pl-1 sm:pr-2.5 text-xs font-bold text-[#00e5ff] bg-[#050b14] hover:bg-[#00e5ff] hover:text-black border border-[#00e5ff]/60 rounded-full shadow-[0_0_12px_rgba(0,229,255,0.25)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                title="Abrir Agente Tela — Ensina usar o app e faz manutenção diária"
                aria-label="Abrir Agente Tela"
              >
                <img
                  src={agenteTelaAvatar}
                  alt="Agente Tela"
                  className="w-6 h-6 rounded-full object-cover object-top border border-[#00e5ff]"
                />
                <span className="hidden sm:inline">Tela</span>
              </button>
            )}

            <button
              onClick={() => {
                feedback.feedback('launch');
                onOpenChat();
              }}
              className="flex items-center gap-1 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-black bg-cyan-400 hover:bg-cyan-300 rounded-lg shadow-[0_0_16px_rgba(6,182,212,0.4)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
            >
              <Bot className="w-4 h-4 text-black shrink-0" />
              <span className="hidden sm:inline">Falar com Nexus</span>
              <span className="sm:hidden">Nexus</span>
            </button>
          </div>
        </div>

        {/* Mobile Persistent Search Bar (Always visible at top on phones) */}
        <div className="mt-2 sm:hidden relative">
          <Search
            className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none transition-colors ${
              isListening ? 'text-red-400 animate-pulse' : 'text-cyan-400/80'
            }`}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={isListening ? 'Ouvindo... Fale o nome da IA...' : 'Filtrar 100 IAs por nome ou categoria...'}
            className={`w-full bg-slate-950 border rounded-xl pl-9 pr-32 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none transition-all min-h-[40px] ${
              isListening
                ? 'border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.35)] ring-1 ring-red-400/50'
                : 'border-slate-800 focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(6,182,212,0.25)]'
            }`}
          />
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  onSearchChange('');
                }}
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                title="Limpar pesquisa"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}

            {/* Voice Search Microphone Button (Mobile) */}
            {isSpeechSupported && (
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={`p-1.5 rounded-lg transition-all flex items-center justify-center ${
                  isListening
                    ? 'bg-red-500/25 text-red-400 border border-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.5)] animate-pulse'
                    : 'text-slate-400 hover:text-cyan-300 hover:bg-slate-800/80'
                }`}
                title={isListening ? 'Ouvindo... Toque para cancelar' : 'Pesquisar ferramentas por voz'}
                aria-label={isListening ? 'Parar gravação de voz' : 'Pesquisar ferramentas por voz'}
              >
                <Mic className={`w-3.5 h-3.5 ${isListening ? 'animate-bounce text-red-400' : ''}`} />
              </button>
            )}

            <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/90 border border-cyan-500/30 px-1.5 py-0.5 rounded">
              {searchQuery ? `${matchingCount} IAs` : '100 IAs'}
            </span>
          </div>
        </div>

        {/* Speech Recognition Error Banner (Mobile) */}
        {speechError && (
          <div className="mt-2 animate-fadeIn">
            <MicErrorNotice
              message={speechError}
              isPermissionDenied={isSpeechPermDenied}
              onRetryPermission={requestPermission}
              onOpenHelp={() => setIsPermModalOpen(true)}
              onDismiss={clearSpeechError}
              compact
            />
          </div>
        )}
      </div>

      {/* Guided Microphone Permission Modal for Android & Desktop */}
      {isPermModalOpen && (
        <MicrophonePermissionModal
          isOpen={isPermModalOpen}
          onClose={() => setIsPermModalOpen(false)}
          onPermissionGranted={() => {
            clearSpeechError();
            handleVoiceSearch({ preventDefault: () => {}, stopPropagation: () => {} } as any);
          }}
        />
      )}
    </header>
  );
};
