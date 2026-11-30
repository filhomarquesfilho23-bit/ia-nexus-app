import React, { useState } from 'react';
import {
  Mic,
  Check,
  X,
  Smartphone,
  Laptop,
  RotateCcw,
  ExternalLink,
  ShieldAlert,
  Copy,
  Sparkles,
} from 'lucide-react';
import { feedback } from '../utils/feedback';

interface MicrophonePermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPermissionGranted?: () => void;
}

export const MicrophonePermissionModal: React.FC<MicrophonePermissionModalProps> = ({
  isOpen,
  onClose,
  onPermissionGranted,
}) => {
  const [isRequesting, setIsRequesting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;

  const handleCopyLink = async () => {
    feedback.feedback('click');
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      // Ignore clipboard fallback error
    }
  };

  const handleRequestDirectPermission = async () => {
    feedback.feedback('launch');
    setIsRequesting(true);
    setErrorMessage(null);

    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          onPermissionGranted?.();
          onClose();
        }, 900);
      } else {
        setErrorMessage('Seu navegador não possui suporte à captura de microfone.');
      }
    } catch (err: any) {
      const name = String(err?.name || '');
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMessage(
          isInIframe
            ? 'Esta janela embutida está restringindo o microfone. Toque em "Abrir em Nova Aba" acima para usar sua voz sem bloqueios.'
            : 'O navegador manteve o microfone desativado. Siga o passo rápido abaixo e toque em "Ativar Microfone Agora".'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setErrorMessage('Nenhum microfone conectado foi detectado neste dispositivo.');
      } else {
        setErrorMessage('Não foi possível testar o microfone agora. Tente abrir em nova aba.');
      }
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-lg bg-black border border-[#00e5ff]/50 rounded-2xl shadow-[0_0_50px_rgba(0,229,255,0.2)] overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-cyan-950/80 bg-slate-950/90 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-[#00e5ff]/50 flex items-center justify-center text-[#00e5ff] shrink-0">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Ativar Microfone — IA NEXUS
              </h3>
              <p className="text-xs text-slate-400">
                Libere sua voz para falar com todas as ferramentas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              onClose();
            }}
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            aria-label="Fechar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body */}
        <div className="p-4 sm:p-5 space-y-4 text-xs text-slate-300 overflow-y-auto">
          {success ? (
            <div className="p-5 bg-emerald-950/60 border border-emerald-500/60 rounded-xl text-center space-y-2.5 animate-fadeIn">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-400 mx-auto flex items-center justify-center">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
              <h4 className="text-sm font-bold text-white">Microfone Ativado com Sucesso!</h4>
              <p className="text-xs text-emerald-300">
                Tudo pronto! Agora você pode tocar no microfone de qualquer ferramenta e a Nexus responderá para você.
              </p>
            </div>
          ) : (
            <>
              {errorMessage && (
                <div className="p-3 bg-cyan-950/50 border border-cyan-500/50 rounded-xl text-cyan-100 text-xs flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-[#00e5ff] shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Primary quick fix for iframe preview */}
              {isInIframe && (
                <div className="p-3.5 bg-cyan-950/40 border border-[#00e5ff]/60 rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#00e5ff] flex items-center gap-1.5 text-xs">
                      <Sparkles className="w-4 h-4" />
                      Solução Instantânea (1 Toque)
                    </span>
                    <span className="text-[10px] bg-cyan-900/80 text-cyan-200 px-2 py-0.5 rounded-full font-mono">
                      Mais Rápido
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-200 leading-relaxed">
                    No modo de pré-visualização, o navegador pode segurar o microfone por segurança. Abra o aplicativo em tela cheia em uma nova aba para o microfone funcionar na hora:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={currentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[180px] flex items-center justify-center gap-2 px-3.5 py-2.5 bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold text-xs rounded-xl shadow-[0_0_18px_rgba(0,229,255,0.4)] transition-all active:scale-[0.98]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Abrir em Nova Aba</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 border border-cyan-900/70 text-cyan-200 font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                    >
                      {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUrl ? 'Copiado!' : 'Copiar Link'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Step-by-step for Mobile (Android & iPhone) */}
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-[#00e5ff] font-bold">
                  <Smartphone className="w-4 h-4" />
                  <span>No Celular (Android Chrome ou iPhone Safari)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300 pl-1 text-[11px] leading-relaxed">
                  <li>
                    Toque no ícone de <strong>Ajustes / Cadeado</strong> ao lado do endereço do site no topo ou rodapé.
                  </li>
                  <li>
                    Em <strong>Permissões</strong> (ou <strong>Ajustes do Site</strong>), toque em <strong>Microfone</strong> e selecione <strong>Permitir</strong>.
                  </li>
                  <li>
                    Se estiver no Android, confira também em <strong>Configurações &gt; Apps &gt; Chrome &gt; Permissões &gt; Microfone</strong>.
                  </li>
                </ol>
              </div>

              {/* Step-by-step for Desktop */}
              <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-[#00e5ff] font-bold">
                  <Laptop className="w-4 h-4" />
                  <span>No Computador (Chrome, Edge ou Brave)</span>
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-300 pl-1 text-[11px] leading-relaxed">
                  <li>
                    Clique no ícone de <strong>Ajustes / Cadeado</strong> à esquerda da barra de endereço.
                  </li>
                  <li>
                    Ative a chave de <strong>Microfone</strong> para <strong>Permitir</strong>.
                  </li>
                  <li>
                    Toque no botão azul abaixo para ativar imediatamente.
                  </li>
                </ol>
              </div>
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 sm:p-5 border-t border-cyan-950/70 bg-slate-950/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              onClose();
            }}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition-colors"
          >
            Fechar
          </button>

          {!success && (
            <button
              type="button"
              onClick={handleRequestDirectPermission}
              disabled={isRequesting}
              className="px-5 py-2.5 bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold text-xs rounded-xl shadow-[0_0_18px_rgba(0,229,255,0.4)] transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {isRequesting ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                  <span>Ativando Microfone...</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" />
                  <span>Ativar Microfone Agora</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
