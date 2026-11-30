import React, { useState } from 'react';
import {
  Download,
  Smartphone,
  Share,
  PlusSquare,
  Monitor,
  X,
  CheckCircle2,
  Copy,
  Check,
  Share2,
  Sparkles,
  ExternalLink,
  FileDown,
} from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';
import { feedback } from '../utils/feedback';
import { ROBOT_AVATARS, CATEGORY_ROBOT_AVATARS } from '../utils/robotAvatars';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner' | 'hero' | 'floating';
}

type PlatformGuide = 'android' | 'ios' | 'desktop';

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isInIframe, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [activePlatform, setActivePlatform] = useState<PlatformGuide>(() =>
    isIOS ? 'ios' : isAndroid ? 'android' : 'android'
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadedShortcut, setDownloadedShortcut] = useState(false);

  const appUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/` : 'https://ia-nexus.app/';

  const handleInstallClick = async () => {
    feedback.feedback('launch');
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setActivePlatform(isIOS ? 'ios' : isAndroid ? 'android' : 'desktop');
        setShowGuideModal(true);
      }
      return;
    }
    setActivePlatform(isIOS ? 'ios' : isAndroid ? 'android' : 'desktop');
    setShowGuideModal(true);
  };

  const handleCopyAppLink = async () => {
    feedback.feedback('click');
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {}
  };

  const handleShareApp = async () => {
    feedback.feedback('click');
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'IA NEXUS — Aplicativo de Inteligência Artificial',
          text: 'Baixe e instale o aplicativo IA NEXUS no seu celular ou computador: 100 ferramentas de IA, voz Nexus, Scanner Universal e Agente Tela.',
          url: appUrl,
        });
        return;
      } catch {
        // Fallback to copy if user cancelled or share unavailable
      }
    }
    await handleCopyAppLink();
  };

  return (
    <>
      {variant === 'banner' ? (
        <div className="rounded-3xl bg-gradient-to-r from-[#040a12] via-[#061424] to-black border border-[#00e5ff]/60 p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_0_32px_rgba(0,229,255,0.22)]">
          <div className="flex items-center gap-4">
            <img
              src="/pwa-192x192.png"
              alt="Ícone do Aplicativo IA NEXUS"
              className="w-14 h-14 rounded-2xl border-2 border-[#00e5ff]/70 shadow-[0_0_20px_rgba(0,229,255,0.4)] shrink-0 bg-black"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#00e5ff] text-black">
                  APLICATIVO OFICIAL
                </span>
                <span className="text-[11px] text-cyan-300 font-mono">
                  Android · iPhone · Windows · Mac
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-white mt-1">
                Baixe e Instale o Aplicativo IA NEXUS
              </h3>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                Abra em tela cheia direto da tela inicial com ícone próprio, atalhos rápidos, resposta por voz e modo offline.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="flex-1 md:flex-initial min-h-[44px] px-5 py-2.5 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_22px_rgba(0,229,255,0.45)] active:scale-95 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>{isIOS ? 'Baixar no iPhone' : 'Baixar Aplicativo'}</span>
            </button>

            <button
              type="button"
              onClick={handleShareApp}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl bg-black/80 hover:bg-cyan-950/60 text-[#00e5ff] border border-[#00e5ff]/50 font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
              title="Compartilhar link para instalar no celular"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedLink ? 'Link Copiado' : 'Enviar p/ Celular'}</span>
            </button>
          </div>
        </div>
      ) : variant === 'hero' ? (
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 max-w-xl mx-auto lg:mx-0">
          <button
            type="button"
            onClick={handleInstallClick}
            className="group flex-1 sm:flex-initial min-h-[52px] pl-2 pr-4 py-1.5 rounded-full bg-[#06121e] hover:bg-[#0a1d2e] border-2 border-[#00e5ff] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center sm:justify-start gap-3 shadow-[0_0_24px_rgba(0,229,255,0.35)] hover:shadow-[0_0_34px_rgba(0,229,255,0.6)] active:scale-95 transition-all"
          >
            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-[#00e5ff] bg-black shrink-0 shadow-[0_0_12px_rgba(0,229,255,0.5)]">
              <img
                src={ROBOT_AVATARS[0]}
                alt="Robô Baixar IA NEXUS"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <div className="text-left leading-tight">
              <div className="text-xs sm:text-sm font-black text-white group-hover:text-[#00e5ff] transition-colors flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-[#00e5ff] shrink-0" />
                <span>Baixar Aplicativo IA NEXUS</span>
              </div>
              <div className="text-[10px] font-mono text-[#00e5ff]/85">
                Instalar Grátis · Android · iPhone · PC
              </div>
            </div>
          </button>

          <a
            href="/api/download-app"
            download="IA-NEXUS-Aplicativo.html"
            onClick={() => {
              feedback.feedback('launch');
              setDownloadedShortcut(true);
              window.setTimeout(() => setDownloadedShortcut(false), 3000);
            }}
            className="group min-h-[52px] pl-2 pr-4 py-1.5 rounded-full bg-[#06121e] hover:bg-[#0a1d2e] text-[#00e5ff] border border-[#00e5ff]/70 hover:border-[#00e5ff] font-bold text-xs flex items-center justify-center gap-2 shadow-[0_0_16px_rgba(0,229,255,0.22)] transition-all active:scale-95"
            title="Baixar o arquivo IA-NEXUS-Aplicativo.html direto para o seu celular ou computador"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-[#00e5ff]/75 bg-black shrink-0">
              <img
                src={CATEGORY_ROBOT_AVATARS[5]}
                alt="Robô Baixar Arquivo"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            {downloadedShortcut ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-emerald-300">Arquivo Baixado!</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5 shrink-0" />
                <span>Baixar Arquivo</span>
              </>
            )}
          </a>
        </div>
      ) : variant === 'floating' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="fixed bottom-20 md:bottom-6 left-3 sm:left-4 z-40 group flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-black/95 hover:bg-[#051422] border-2 border-[#00e5ff] shadow-[0_0_28px_rgba(0,229,255,0.55)] hover:shadow-[0_0_38px_rgba(0,229,255,0.85)] transition-all duration-200 active:scale-95"
          aria-label="Baixar e instalar o aplicativo IA NEXUS"
          title="Baixar Aplicativo IA NEXUS"
        >
          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-[#00e5ff] bg-black shrink-0">
            <img
              src={ROBOT_AVATARS[0]}
              alt="Robô Baixar App"
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#00e5ff] text-black flex items-center justify-center">
              <Download className="w-2.5 h-2.5 stroke-[3]" />
            </span>
          </div>
          <div className="text-left leading-tight">
            <div className="text-xs font-black text-white group-hover:text-[#00e5ff] transition-colors">
              Baixar App
            </div>
            <div className="hidden sm:block text-[10px] font-semibold text-[#00e5ff]">
              Instalar Grátis
            </div>
          </div>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-extrabold text-black bg-[#00e5ff] hover:bg-cyan-300 border border-[#00e5ff] rounded-lg shadow-[0_0_16px_rgba(0,229,255,0.4)] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          title="Baixar e instalar o aplicativo IA NEXUS no celular ou computador"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden md:inline">Baixar App</span>
          <span className="md:hidden">Baixar</span>
        </button>
      )}

      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#03070d] border border-[#00e5ff]/70 shadow-[0_0_50px_rgba(0,229,255,0.28)] overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#00e5ff] to-transparent" />
            <div className="p-5 sm:p-6 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/pwa-192x192.png"
                    alt="IA NEXUS"
                    className="w-12 h-12 rounded-2xl border border-[#00e5ff]/70 shadow-[0_0_16px_rgba(0,229,255,0.4)] bg-black"
                  />
                  <div>
                    <h3 id="pwa-install-title" className="text-base font-black text-white">
                      Baixar Aplicativo IA NEXUS
                    </h3>
                    <p className="text-xs text-[#00e5ff] font-mono">
                      Modo Tela Cheia · Ícone na Tela Inicial · Offline
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white"
                  aria-label="Fechar guia de instalação"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Status notice if already running in standalone mode */}
              {isInstalled && (
                <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/50 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>
                    O aplicativo já está aberto em modo app neste aparelho. Você também pode baixar o atalho ou compartilhar o link abaixo.
                  </span>
                </div>
              )}

              {/* Direct Install CTA if browser prompt is ready */}
              {isInstallable && (
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await install();
                    if (ok) setShowGuideModal(false);
                  }}
                  className="w-full min-h-[46px] px-4 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.45)] active:scale-95 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Baixar e Instalar Agora (1 Clique)</span>
                </button>
              )}

              {/* Direct File Download Section (Works in Downloads/Arquivos on Android, iPhone, PC) */}
              <div className="p-3.5 rounded-2xl bg-[#05101c] border border-[#00e5ff]/60 space-y-2.5">
                <div className="font-bold text-[#00e5ff] flex items-center gap-1.5 text-xs">
                  <FileDown className="w-4 h-4 shrink-0" />
                  <span>Baixar pelo Arquivo (Celular ou PC)</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Baixe o arquivo oficial direto para sua pasta de <strong className="text-white">Downloads / Arquivos</strong> e toque nele sempre que quiser abrir o <strong className="text-[#00e5ff]">IA NEXUS</strong>:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <a
                    href="/api/download-app"
                    download="IA-NEXUS-Aplicativo.html"
                    onClick={() => {
                      feedback.feedback('launch');
                      setDownloadedShortcut(true);
                      window.setTimeout(() => setDownloadedShortcut(false), 3000);
                    }}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-[0_0_18px_rgba(0,229,255,0.4)] transition-all active:scale-95"
                  >
                    {downloadedShortcut ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Baixado!</span>
                      </>
                    ) : (
                      <>
                        <FileDown className="w-4 h-4" />
                        <span>Baixar Arquivo (.html)</span>
                      </>
                    )}
                  </a>

                  <a
                    href="/api/download-app-shortcut"
                    download="IA-NEXUS.url"
                    onClick={() => feedback.feedback('click')}
                    className="min-h-[42px] px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-[#00e5ff]/50 text-[#00e5ff] font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95"
                  >
                    <Monitor className="w-4 h-4" />
                    <span>Atalho PC (.url)</span>
                  </a>
                </div>
              </div>

              {/* Iframe note so user knows to open direct URL for native home-screen icon */}
              {isInIframe && (
                <div className="p-3 rounded-xl bg-cyan-950/35 border border-[#00e5ff]/40 text-xs text-cyan-100 space-y-2">
                  <div className="font-bold text-[#00e5ff] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Instalar Ícone N na Tela Inicial:</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Para fixar o ícone oficial com a letra N na tela inicial do celular, abra também em nova aba:
                  </p>
                  <a
                    href={appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00e5ff] hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir em Nova Aba (Tela Cheia)</span>
                  </a>
                </div>
              )}

              {/* Platform Switcher */}
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black border border-cyan-950">
                {(
                  [
                    { id: 'android', label: 'Android' },
                    { id: 'ios', label: 'iPhone / iPad' },
                    { id: 'desktop', label: 'Computador' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      feedback.feedback('click');
                      setActivePlatform(item.id);
                    }}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${
                      activePlatform === item.id
                        ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.35)]'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Platform-specific steps */}
              {activePlatform === 'android' && (
                <div className="space-y-2.5 bg-[#050b14] border border-cyan-950 rounded-2xl p-4 text-xs text-slate-200">
                  <div className="font-bold text-[#00e5ff] flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4" />
                    <span>Instalar no Android (Chrome / Edge):</span>
                  </div>
                  <ol className="space-y-2 list-decimal list-inside text-slate-300 leading-relaxed">
                    <li>
                      Abra o link do <strong className="text-white">IA NEXUS</strong> no Google Chrome do seu celular.
                    </li>
                    <li>
                      Toque no menu <strong className="text-white">⋮</strong> no canto superior direito.
                    </li>
                    <li>
                      Toque em <strong className="text-[#00e5ff]">Instalar aplicativo</strong> (ou Adicionar à tela inicial) e confirme.
                    </li>
                  </ol>
                </div>
              )}

              {activePlatform === 'ios' && (
                <div className="space-y-2.5 bg-[#050b14] border border-cyan-950 rounded-2xl p-4 text-xs text-slate-200">
                  <div className="font-bold text-[#00e5ff] flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4" />
                    <span>Instalar no iPhone / iPad (Safari):</span>
                  </div>
                  <ol className="space-y-2 list-decimal list-inside text-slate-300 leading-relaxed">
                    <li>
                      Abra o link do <strong className="text-white">IA NEXUS</strong> no Safari.
                    </li>
                    <li>
                      Toque no botão <strong className="text-white inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 text-[#00e5ff]" /> Compartilhar</strong> na barra inferior.
                    </li>
                    <li>
                      Role e toque em <strong className="text-white inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5 text-[#00e5ff]" /> Adicionar à Tela de Início</strong> e depois em <strong className="text-[#00e5ff]">Adicionar</strong>.
                    </li>
                  </ol>
                </div>
              )}

              {activePlatform === 'desktop' && (
                <div className="space-y-2.5 bg-[#050b14] border border-cyan-950 rounded-2xl p-4 text-xs text-slate-200">
                  <div className="font-bold text-[#00e5ff] flex items-center gap-1.5">
                    <Monitor className="w-4 h-4" />
                    <span>Instalar no Windows / Mac (Chrome / Edge):</span>
                  </div>
                  <ol className="space-y-2 list-decimal list-inside text-slate-300 leading-relaxed">
                    <li>
                      Clique no ícone de <strong className="text-white">Instalar Aplicativo</strong> no canto direito da barra de endereço.
                    </li>
                    <li>
                      Clique em <strong className="text-[#00e5ff]">Instalar</strong> para criar o ícone na Área de Trabalho e Menu Iniciar.
                    </li>
                  </ol>
                </div>
              )}

              {/* Share / Copy App Link */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyAppLink}
                  className="min-h-[40px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-950 hover:border-[#00e5ff]/60 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#00e5ff]" />}
                  <span>{copiedLink ? 'Link Copiado!' : 'Copiar Link'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareApp}
                  className="min-h-[40px] px-3 rounded-xl bg-cyan-950/70 hover:bg-cyan-900 border border-[#00e5ff]/50 text-xs font-bold text-[#00e5ff] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Compartilhar</span>
                </button>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-mono">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Atalhos nativos · Tela cheia · Funciona offline</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
