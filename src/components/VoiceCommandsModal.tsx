import React from 'react';
import {
  Mic,
  X,
  Trash2,
  Sliders,
  Send,
  Sparkles,
  Zap,
  Globe,
  CornerDownLeft,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import { VOICE_COMMANDS } from '../utils/voiceCommands';

interface VoiceCommandsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteCommand?: (commandType: string) => void;
}

export const VoiceCommandsModal: React.FC<VoiceCommandsModalProps> = ({
  isOpen,
  onClose,
  onExecuteCommand,
}) => {
  if (!isOpen) return null;

  const chatCommands = VOICE_COMMANDS.filter(
    (c) => c.context === 'chat' || c.context === 'both'
  );
  const globalCommands = VOICE_COMMANDS.filter((c) => c.context === 'global');

  const getIcon = (type: string) => {
    switch (type) {
      case 'CLEAR_CHAT':
        return <Trash2 className="w-4 h-4 text-rose-400" />;
      case 'OPEN_SETTINGS':
        return <Sliders className="w-4 h-4 text-cyan-400" />;
      case 'SEND_MESSAGE':
        return <Send className="w-4 h-4 text-emerald-400" />;
      case 'CLOSE_CHAT':
        return <X className="w-4 h-4 text-amber-400" />;
      default:
        return <Globe className="w-4 h-4 text-cyan-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-950 border border-cyan-500/50 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.25)] overflow-hidden flex flex-col my-auto max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-cyan-950/80 bg-black/70 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center text-cyan-400 shrink-0 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>Comandos de Voz</span>
                <span className="text-[10px] bg-cyan-950 border border-cyan-500/30 text-cyan-300 font-mono px-2 py-0.5 rounded-full font-semibold">
                  Web Speech API
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Fale qualquer uma das palavras-chave para executar ações automáticas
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
          {/* Quick tip box */}
          <div className="p-3 bg-cyan-950/40 border border-cyan-500/40 rounded-xl flex items-center gap-2.5 text-cyan-200">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <p className="text-[11px] leading-relaxed">
              Basta ativar o microfone e falar o comando. O sistema detecta a intenção e executa a ação sem enviar o comando como texto.
            </p>
          </div>

          {/* Chat commands section */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Comandos do Chat</span>
            </h4>
            <div className="space-y-2">
              {chatCommands.map((cmd) => (
                <div
                  key={cmd.type}
                  className="p-3 bg-slate-900/80 hover:bg-slate-900 border border-slate-800/80 hover:border-cyan-500/40 rounded-xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="p-1.5 rounded-lg bg-black/60 border border-slate-800 shrink-0 mt-0.5">
                      {getIcon(cmd.type)}
                    </div>
                    <div>
                      <div className="font-bold text-white text-xs">{cmd.label}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{cmd.description}</div>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {cmd.keywords.slice(0, 3).map((kw, i) => (
                          <span
                            key={i}
                            className="px-1.5 py-0.5 rounded bg-black/50 border border-slate-800 text-[10px] font-mono text-cyan-300"
                          >
                            "{kw}"
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {onExecuteCommand && (
                    <button
                      type="button"
                      onClick={() => {
                        feedback.feedback('click');
                        onExecuteCommand(cmd.type);
                        onClose();
                      }}
                      className="self-end sm:self-center px-2.5 py-1 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 hover:text-white rounded-lg text-[10px] font-semibold transition-colors flex items-center gap-1 shrink-0"
                    >
                      <CornerDownLeft className="w-3 h-3" />
                      <span>Testar</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Navigation commands section */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>Navegação Global por Voz</span>
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {globalCommands.map((cmd) => (
                <div
                  key={cmd.type}
                  className="p-2.5 bg-slate-900/60 border border-slate-800 rounded-xl text-[11px]"
                >
                  <div className="font-semibold text-white">{cmd.label}</div>
                  <div className="text-slate-400 text-[10px]">{cmd.description}</div>
                  <div className="text-[10px] font-mono text-cyan-400 mt-1">
                    "{cmd.keywords[0]}"
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-900 bg-black/70 flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-slate-400">
            Diga <strong className="text-cyan-300">"limpar chat"</strong> ou <strong className="text-cyan-300">"abrir configurações"</strong> a qualquer momento.
          </span>
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              onClose();
            }}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition-colors shrink-0"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
