import React, { useEffect, useState } from 'react';

const QR_CODE_IMAGE = '/IMG-20261204-WA0009.jpg';
const SUPPORT_PHONE = '9498447-5942';

export const FREE_OPEN_TOOL_IDS = ['001', '009'] as const;

export function isFreeOpenTool(toolId: string): boolean {
  return (FREE_OPEN_TOOL_IDS as readonly string[]).includes(toolId);
}

interface VipPaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  vipToken: string | null;
  onVipUnlocked: (token: string) => void;
  onVipInvalidated: () => void;
}

export const VipPaywallModal: React.FC<VipPaywallModalProps> = ({
  isOpen,
  onClose,
  vipToken,
  onVipUnlocked,
  onVipInvalidated,
}) => {
  const [needsSetup, setNeedsSetup] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    tone: 'success' | 'error' | 'info';
  } | null>(null);

  const refreshServerStatus = async (token?: string | null) => {
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/vip/status', { headers, cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as { isVip?: boolean; needsSetup?: boolean };
      setNeedsSetup(Boolean(data.needsSetup));
      if (token && !data.isVip) {
        onVipInvalidated();
      }
    } catch {
      // Ignore transient network errors on status check
    }
  };

  useEffect(() => {
    void refreshServerStatus(vipToken);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setStatusMessage(null);
      void refreshServerStatus(vipToken);
    }
  }, [isOpen, vipToken]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toUpperCase();
    if (!cleaned) {
      setStatusMessage({ text: '❌ Digite o código VIP.', tone: 'error' });
      return;
    }

    setIsSubmitting(true);
    setStatusMessage(null);

    try {
      const endpoint = needsSetup ? '/api/vip/setup' : '/api/vip/verify';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: cleaned }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };

      if (res.ok && data.ok && data.token) {
        setNeedsSetup(false);
        setCodeInput('');
        setStatusMessage({
          text: needsSetup
            ? '✅ Código VIP salvo e acesso liberado!'
            : '✅ Acesso VIP liberado!',
          tone: 'success',
        });
        const grantedToken = data.token;
        window.setTimeout(() => {
          onVipUnlocked(grantedToken);
        }, 700);
      } else {
        setStatusMessage({
          text: `❌ ${data.error || 'Código inválido.'}`,
          tone: 'error',
        });
      }
    } catch {
      setStatusMessage({
        text: '❌ Falha ao validar código. Tente novamente.',
        tone: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="nexus-paywall-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="nexus-vip-title"
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#030812]/92 backdrop-blur-md p-4"
    >
      <div className="w-full max-w-[380px] rounded-[18px] border border-[#00f0ff] bg-gradient-to-br from-[#071324] to-[#0b1d36] px-[18px] py-[22px] text-center text-[#e6f7ff] shadow-[0_0_25px_rgba(0,240,255,0.25)]">
        <div className="mb-2.5 inline-block rounded-full border border-[#00f0ff] bg-[#00f0ff]/15 px-3 py-1 text-xs font-bold text-[#00f0ff]">
          IA NEXUS • ACESSO VIP
        </div>

        <h2 id="nexus-vip-title" className="mb-1.5 text-[21px] font-bold text-white">
          Desbloqueie as 100 IAs
        </h2>

        <p className="mb-3.5 text-[13px] leading-snug text-[#94b8d0]">
          As 2 ferramentas grátis (<span className="font-semibold text-[#00f0ff]">#001 Nexus Core Chat</span> e <span className="font-semibold text-[#00f0ff]">#009 Vector Brand Master</span>) continuam abertas. Libere todas as 100 IAs por R$ 10,00 (pagamento único — paga só uma vez).
        </p>

        <div className="mb-3.5 rounded-xl border border-dashed border-[#00f0ff]/40 bg-[#00f0ff]/8 p-2.5">
          <strong className="block text-[26px] font-extrabold text-[#00f0ff]">
            R$ 10,00
          </strong>
          <span className="block text-xs font-semibold text-[#7dd3fc]">
            Pagamento único (paga só uma vez) • IA NEXUS
          </span>
        </div>

        <div className="mx-auto mb-3 inline-block rounded-xl bg-white p-2.5">
          <img
            src={QR_CODE_IMAGE}
            alt="QR Code R$ 10,00 IA NEXUS"
            referrerPolicy="no-referrer"
            className="block h-[150px] w-[150px] object-contain"
          />
        </div>

        <a
          href={QR_CODE_IMAGE}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-3.5 block w-full rounded-xl bg-gradient-to-r from-[#00c6ff] to-[#0072ff] px-3 py-3 text-[15px] font-bold text-white shadow-[0_0_16px_rgba(0,198,255,0.3)] transition-opacity hover:opacity-95"
        >
          🔓 Pagar R$ 10,00 • IA NEXUS
        </a>

        {needsSetup && (
          <p className="mb-2 rounded-lg border border-cyan-500/40 bg-cyan-950/50 px-2.5 py-1.5 text-[11px] text-cyan-200">
            Configuração inicial: defina abaixo seu código VIP oficial para ativar a validação.
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-2 flex gap-2">
          <input
            type="text"
            id="nexus-vip-input"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value)}
            placeholder={needsSetup ? 'Definir Código VIP' : 'Código VIP'}
            autoComplete="off"
            maxLength={64}
            className="flex-1 rounded-[10px] border border-[#1e3a5f] bg-[#040b16] px-3 py-2.5 text-sm uppercase text-white outline-none focus:border-[#00f0ff]"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-[10px] bg-[#00f0ff] px-4 text-sm font-bold text-[#030b17] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isSubmitting ? '...' : needsSetup ? 'Salvar' : 'Liberar'}
          </button>
        </form>

        <div
          id="nexus-vip-msg"
          aria-live="polite"
          className={`mt-2 min-h-[18px] text-[13px] font-medium ${
            statusMessage?.tone === 'success'
              ? 'text-[#00ff88]'
              : statusMessage?.tone === 'error'
                ? 'text-[#ff4d6d]'
                : 'text-cyan-200'
          }`}
        >
          {statusMessage?.text || ''}
        </div>

        <div className="mt-3 text-xs text-[#7dd3fc]">
          Suporte: {SUPPORT_PHONE}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-2.5 cursor-pointer bg-transparent text-[13px] text-slate-400 underline hover:text-slate-200"
        >
          Continuar com as 2 grátis
        </button>
      </div>
    </div>
  );
};
