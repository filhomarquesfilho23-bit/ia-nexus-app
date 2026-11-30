import React, { useState, useRef, useEffect } from 'react';
import {
  Cloud,
  CloudCheck,
  CloudAlert,
  CloudUpload,
  RefreshCw,
  Check,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  User as UserIcon,
  X,
  Smartphone,
  Heart,
  History,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { feedback } from '../utils/feedback';

interface SyncStatusIndicatorProps {
  onOpenSettings: () => void;
  onManualSync?: () => Promise<void>;
  favoritesCount: number;
  historyCount: number;
}

export const SyncStatusIndicator: React.FC<SyncStatusIndicatorProps> = ({
  onOpenSettings,
  onManualSync,
  favoritesCount,
  historyCount,
}) => {
  const { user, isSyncing, lastSyncTime, syncError, setSyncError } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [justSyncedToast, setJustSyncedToast] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleTriggerSync = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    feedback.feedback('launch');
    if (!onManualSync) return;

    try {
      setSyncError(null);
      await onManualSync();
      setJustSyncedToast(true);
      setTimeout(() => setJustSyncedToast(false), 2500);
    } catch (err: any) {
      setSyncError(err?.message || 'Erro ao sincronizar com o Firebase');
    }
  };

  // Determine status
  const hasError = !!syncError;
  const isOnlineSynced = !!user && !hasError && !isSyncing;
  const isCurrentlySyncing = isSyncing;
  const isOffline = !user;

  // Format timestamp nicely
  const formattedSyncTime = lastSyncTime
    ? new Date(lastSyncTime).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : null;

  return (
    <div className="relative" ref={containerRef}>
      {/* Cloud Status Button */}
      <button
        type="button"
        onClick={() => {
          feedback.feedback('click');
          setIsOpen((prev) => !prev);
        }}
        className={`group p-1.5 sm:p-2 rounded-lg border transition-all flex items-center gap-1.5 focus:outline-none ${
          hasError
            ? 'bg-amber-950/40 border-amber-500/80 text-amber-300 hover:bg-amber-900/50 shadow-[0_0_12px_rgba(245,158,11,0.3)] animate-pulse'
            : isCurrentlySyncing
            ? 'bg-cyan-950/60 border-cyan-400 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.35)]'
            : isOnlineSynced
            ? 'bg-slate-950 hover:bg-slate-900 border-slate-800 hover:border-emerald-500/60 text-emerald-400'
            : 'bg-slate-950 hover:bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
        }`}
        title={
          hasError
            ? `Erro de sincronização: ${syncError}. Clique para ver detalhes e tentar novamente.`
            : isCurrentlySyncing
            ? 'Sincronizando favoritos e histórico com Firebase Firestore...'
            : isOnlineSynced
            ? `Sincronizado com sucesso (${formattedSyncTime || 'Agora'}). Clique para gerenciar.`
            : 'Modo Local (Offline). Clique para vincular conta Google e ativar sincronização na nuvem.'
        }
        aria-label="Status de sincronização em nuvem"
        aria-expanded={isOpen}
      >
        <div className="relative flex items-center justify-center">
          {hasError ? (
            <CloudAlert className="w-4 h-4 text-amber-400 animate-bounce-short" />
          ) : isCurrentlySyncing ? (
            <CloudUpload className="w-4 h-4 text-cyan-400 animate-pulse" />
          ) : isOnlineSynced ? (
            <CloudCheck className="w-4 h-4 text-emerald-400 group-hover:scale-105 transition-transform" />
          ) : (
            <Cloud className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
          )}

          {/* Indicator Dot */}
          <span
            className={`w-2 h-2 rounded-full absolute -top-1 -right-1 border border-black ${
              hasError
                ? 'bg-amber-400 animate-ping'
                : isCurrentlySyncing
                ? 'bg-cyan-400 animate-spin'
                : isOnlineSynced
                ? 'bg-emerald-400'
                : 'bg-slate-600'
            }`}
          />
        </div>

        {/* Text Badge for Tablet/Desktop */}
        <span className="hidden xl:inline text-xs font-mono font-medium">
          {hasError ? (
            <span className="text-amber-400 font-bold">Erro Sync</span>
          ) : isCurrentlySyncing ? (
            <span className="text-cyan-300">Syncing...</span>
          ) : isOnlineSynced ? (
            <span className="text-emerald-400/90">Sincronizado</span>
          ) : (
            <span className="text-slate-400">Offline</span>
          )}
        </span>
      </button>

      {/* Sync Status Interactive Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Painel de status de sincronização"
          className="absolute right-0 mt-2 w-80 sm:w-88 bg-slate-950 border border-cyan-900/80 rounded-2xl shadow-[0_0_40px_rgba(6,182,212,0.3)] z-50 overflow-hidden animate-fadeIn backdrop-blur-md"
        >
          {/* Header of Popover */}
          <div className="p-3.5 border-b border-cyan-950/80 bg-black/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                  hasError
                    ? 'bg-amber-950/80 border border-amber-500/50 text-amber-400'
                    : isCurrentlySyncing
                    ? 'bg-cyan-950/80 border border-cyan-500/50 text-cyan-400'
                    : isOnlineSynced
                    ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-400'
                    : 'bg-slate-900 border border-slate-800 text-slate-400'
                }`}
              >
                {hasError ? (
                  <CloudAlert className="w-4 h-4" />
                ) : isCurrentlySyncing ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                ) : isOnlineSynced ? (
                  <CloudCheck className="w-4 h-4" />
                ) : (
                  <Cloud className="w-4 h-4" />
                )}
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                  <span>Status da Nuvem</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      hasError
                        ? 'text-amber-400 bg-amber-950/60 border border-amber-500/40'
                        : isCurrentlySyncing
                        ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-500/40'
                        : isOnlineSynced
                        ? 'text-emerald-400 bg-emerald-950/60 border border-emerald-500/40'
                        : 'text-slate-400 bg-black/40 border border-slate-800'
                    }`}
                  >
                    {hasError
                      ? 'Falha'
                      : isCurrentlySyncing
                      ? 'Em Andamento'
                      : isOnlineSynced
                      ? 'Conectado'
                      : 'Modo Local'}
                  </span>
                </h4>
                <p className="text-[11px] text-slate-400">
                  Firebase Firestore Database
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
              aria-label="Fechar painel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-3.5 space-y-3 text-xs">
            {/* Status explanation */}
            {hasError ? (
              <div className="p-2.5 bg-amber-950/40 border border-amber-800/80 rounded-xl space-y-1.5 text-amber-200">
                <div className="flex items-center gap-1.5 font-bold text-amber-400">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Erro de Conexão</span>
                </div>
                <p className="text-[11px] text-amber-300/90 leading-relaxed">
                  {syncError}
                </p>
                <p className="text-[10px] text-amber-400/80">
                  Seus dados continuam preservados localmente no navegador até reconectar.
                </p>
              </div>
            ) : isCurrentlySyncing ? (
              <div className="p-2.5 bg-cyan-950/30 border border-cyan-500/30 rounded-xl flex items-center gap-2 text-cyan-200">
                <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin shrink-0" />
                <span className="text-[11px]">
                  Transmitindo favoritos e histórico em tempo real para o Firestore...
                </span>
              </div>
            ) : isOnlineSynced ? (
              <div className="p-2.5 bg-emerald-950/30 border border-emerald-500/30 rounded-xl flex items-center gap-2 text-emerald-200">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-[11px]">
                  Todos os favoritos e histórico estão 100% sincronizados com a nuvem.
                </span>
              </div>
            ) : (
              <div className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-1 text-slate-300">
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Sincronização Desativada</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Vincule sua Conta Google para sincronizar automaticamente entre seus celulares Android e computador.
                </p>
              </div>
            )}

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 bg-black/40 border border-slate-900 rounded-lg">
                <div className="text-slate-400 flex items-center gap-1">
                  <Heart className="w-3 h-3 text-cyan-400" />
                  <span>Favoritos</span>
                </div>
                <div className="text-sm font-bold text-white mt-0.5 font-mono">
                  {favoritesCount} salvos
                </div>
              </div>

              <div className="p-2 bg-black/40 border border-slate-900 rounded-lg">
                <div className="text-slate-400 flex items-center gap-1">
                  <History className="w-3 h-3 text-cyan-400" />
                  <span>Histórico</span>
                </div>
                <div className="text-sm font-bold text-white mt-0.5 font-mono">
                  {historyCount} execuções
                </div>
              </div>
            </div>

            {/* Account & Timestamp metadata */}
            <div className="p-2.5 bg-black/50 border border-slate-900 rounded-xl space-y-1.5 text-[11px] text-slate-400">
              <div className="flex items-center justify-between">
                <span>Conta Google:</span>
                <span className="text-slate-200 font-medium truncate max-w-[160px]">
                  {user ? (user.displayName || user.email) : 'Não vinculada'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Última sincronização:</span>
                <span className="text-cyan-400 font-mono">
                  {formattedSyncTime || (user ? 'Pendente' : 'Desconectado')}
                </span>
              </div>
            </div>

            {/* Success toast if manual sync was executed */}
            {justSyncedToast && (
              <div className="p-2 bg-cyan-950/80 border border-cyan-500/50 rounded-lg text-xs text-cyan-200 flex items-center gap-1.5 animate-fadeIn">
                <Check className="w-3.5 h-3.5 text-cyan-400" />
                <span>Sincronização concluída com sucesso!</span>
              </div>
            )}
          </div>

          {/* Action buttons footer */}
          <div className="p-3 border-t border-slate-900 bg-black/70 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setIsOpen(false);
                onOpenSettings();
              }}
              className="text-xs text-slate-400 hover:text-cyan-400 font-medium flex items-center gap-1 transition-colors"
            >
              <span>{user ? 'Gerenciar Conta' : 'Vincular Conta'}</span>
              <ExternalLink className="w-3 h-3" />
            </button>

            {user ? (
              <button
                type="button"
                onClick={handleTriggerSync}
                disabled={isCurrentlySyncing}
                className="px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-black text-xs font-bold rounded-lg shadow-[0_0_12px_rgba(6,182,212,0.4)] flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <RefreshCw
                  className={`w-3 h-3 ${isCurrentlySyncing ? 'animate-spin' : ''}`}
                />
                <span>{hasError ? 'Tentar Novamente' : 'Sincronizar Agora'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  feedback.feedback('launch');
                  setIsOpen(false);
                  onOpenSettings();
                }}
                className="px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-black text-xs font-bold rounded-lg shadow-[0_0_12px_rgba(6,182,212,0.4)] flex items-center gap-1.5 active:scale-95 transition-all"
              >
                <span>Conectar Google</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
