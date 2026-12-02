import React, { useState, useEffect, useRef } from 'react';
import {
  Check,
  Zap,
  Sparkles,
  ShieldCheck,
  Crown,
  Users,
  ArrowRight,
  Info,
  X,
  CreditCard,
  CheckCircle2,
  Lock,
  Layers,
  HelpCircle,
} from 'lucide-react';
import { feedback } from '../utils/feedback';

export type PlanId = 'free' | 'pro' | 'vip';

interface PricingTier {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  badge?: string;
  featured?: boolean;
  ctaText: string;
  benefits: {
    text: string;
    included: boolean;
    highlight?: boolean;
  }[];
}

const PRICING_TIERS: PricingTier[] = [
  {
    id: 'free',
    name: 'Gratuito',
    tagline: 'Acesso essencial com inteligência artificial para o dia a dia',
    monthlyPrice: 0,
    annualPrice: 0,
    badge: 'Início Imediato',
    featured: false,
    ctaText: 'Plano Gratuito Ativo',
    benefits: [
      { text: 'Acesso às ferramentas essenciais do ecossistema', included: true },
      { text: 'Limite de 15 requisições de IA diárias', included: true },
      { text: 'Histórico local no navegador (últimas 24h)', included: true },
      { text: 'Exibição de anúncios parceiros discretos', included: true },
      { text: 'Acesso completo às 100 ferramentas', included: false },
      { text: 'Velocidade de resposta prioritária', included: false },
      { text: 'Processamento em lote e ferramentas Beta', included: false },
    ],
  },
  {
    id: 'pro',
    name: 'Pro Nexus',
    tagline: 'Poder neural total para profissionais, criadores e desenvolvedores',
    monthlyPrice: 49,
    annualPrice: 39,
    badge: 'Mais Popular · Destaque Néon',
    featured: true,
    ctaText: 'Assinar Plano Pro',
    benefits: [
      { text: 'Acesso integral e ilimitado às 100 ferramentas de IA', included: true, highlight: true },
      { text: 'Velocidade de inferência prioritária (Motor Neural NEXUS)', included: true, highlight: true },
      { text: 'Experiência 100% livre de qualquer anúncio', included: true, highlight: true },
      { text: 'Histórico ilimitado com sincronização em nuvem Firestore', included: true },
      { text: 'Acesso ao Scanner Preditivo #079 com análise irrestrita', included: true },
      { text: 'Exportação executiva de relatórios e código', included: true },
      { text: 'Processamento em lote corporativo', included: false },
    ],
  },
  {
    id: 'vip',
    name: 'VIP Corporativo',
    tagline: 'Infraestrutura dedicada para equipes, empresas e alta demanda',
    monthlyPrice: 149,
    annualPrice: 119,
    badge: 'Escala Máxima',
    featured: false,
    ctaText: 'Solicitar Acesso VIP',
    benefits: [
      { text: 'Tudo incluído no plano Pro para múltiplos usuários', included: true },
      { text: 'Processamento avançado em lote (Batch Execution)', included: true, highlight: true },
      { text: 'Acesso antecipado a ferramentas em versão Beta fechada', included: true, highlight: true },
      { text: 'Contrato de SLA garantido com 99.9% de uptime', included: true },
      { text: 'Suporte técnico prioritário e consultoria dedicada 24/7', included: true },
      { text: 'Chaves de API exclusivas com limites corporativos', included: true },
      { text: 'Gestão multi-usuário com controle de permissões', included: true },
    ],
  },
];

interface PricingSectionProps {
  onSelectPlan?: (planId: PlanId) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onSelectPlan }) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [selectedModalPlan, setSelectedModalPlan] = useState<PricingTier | null>(null);
  const [isSimulatingSuccess, setIsSimulatingSuccess] = useState(false);
  const [activeSimulatedTier, setActiveSimulatedTier] = useState<PlanId>(() => {
    try {
      return (localStorage.getItem('nexus_simulated_tier') as PlanId) || 'free';
    } catch {
      return 'free';
    }
  });

  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    // Immediate check if already within viewport
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      setIsVisible(true);
      return;
    }

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsVisible(true);
              observer.disconnect();
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '0px 0px -40px 0px',
        }
      );

      observer.observe(el);
      return () => observer.disconnect();
    } else {
      setIsVisible(true);
    }
  }, []);

  const handleOpenPlanModal = (plan: PricingTier) => {
    feedback.feedback('click');
    setSelectedModalPlan(plan);
    setIsSimulatingSuccess(false);
  };

  const handleSimulateSubscription = (planId: PlanId) => {
    feedback.feedback('launch');
    setIsSimulatingSuccess(true);
    setActiveSimulatedTier(planId);
    try {
      localStorage.setItem('nexus_simulated_tier', planId);
    } catch {}

    if (onSelectPlan) {
      onSelectPlan(planId);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="pricing-section"
      className="relative py-12 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-transparent text-slate-100"
    >
      {/* Background Cyber Glow Accents */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[#00e5ff]/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Header of Pricing Section with smooth fade-in and slide-up */}
      <div
        className={`text-center max-w-3xl mx-auto space-y-4 mb-10 sm:mb-14 transition-all duration-700 ease-out transform ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-[#00e5ff]/40 text-[#00e5ff] text-xs font-semibold shadow-[0_0_15px_rgba(0,229,255,0.2)] font-mono">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>MONETIZAÇÃO & PLANOS NEXUS</span>
        </div>

        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
          Escolha a Potência Ideal para{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#00e5ff] to-cyan-300 drop-shadow-[0_0_20px_rgba(0,229,255,0.35)]">
            Seus Projetos
          </span>
        </h2>

        <p className="text-xs sm:text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Tenha acesso instantâneo ao ecossistema de 100 ferramentas de IA. Sem contratos burocráticos, com total transparência e alta performance.
        </p>

        {/* Monthly vs Annual Toggle */}
        <div className="inline-flex items-center bg-[#070c14] border border-cyan-900/80 p-1 rounded-xl shadow-inner mt-2">
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              setBillingCycle('monthly');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              billingCycle === 'monthly'
                ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Faturamento Mensal
          </button>

          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              setBillingCycle('annual');
            }}
            className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              billingCycle === 'annual'
                ? 'bg-[#00e5ff] text-black shadow-[0_0_12px_rgba(0,229,255,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span>Faturamento Anual</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/80 text-[#00e5ff] border border-cyan-700/60 font-bold">
              -20% OFF
            </span>
          </button>
        </div>
      </div>

      {/* Grid of 3 Subscription Cards with Staggered Fade-in & Slide-up Transition */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
        {PRICING_TIERS.map((tier, idx) => {
          const isPro = tier.id === 'pro';
          const isVip = tier.id === 'vip';
          const isCurrentActive = activeSimulatedTier === tier.id;
          const displayPrice = billingCycle === 'annual' ? tier.annualPrice : tier.monthlyPrice;

          // Pure Tailwind CSS staggered transition delay classes
          const staggerDelayClass = idx === 0 ? 'delay-150' : idx === 1 ? 'delay-300' : 'delay-500';

          return (
            <div
              key={tier.id}
              className={`relative rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-700 ease-out transform ${staggerDelayClass} ${
                isVisible
                  ? isPro
                    ? 'opacity-100 translate-y-0 md:-translate-y-2 scale-100'
                    : 'opacity-100 translate-y-0 scale-100'
                  : 'opacity-0 translate-y-12 scale-[0.97] pointer-events-none'
              } ${
                isPro
                  ? 'bg-gradient-to-b from-[#0a1420] via-[#060c14] to-[#040810] border-2 border-[#00e5ff] shadow-[0_0_35px_rgba(0,229,255,0.25)]'
                  : isVip
                  ? 'bg-[#070c14] border border-cyan-800/60 hover:border-[#00e5ff]/50 shadow-[0_0_20px_rgba(0,0,0,0.8)]'
                  : 'bg-[#050910] border border-slate-800/80 hover:border-slate-700 shadow-[0_0_20px_rgba(0,0,0,0.8)]'
              }`}
            >
              {/* Pro Neon Badge Floating on Top */}
              {tier.badge && (
                <div
                  className={`absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider uppercase shadow-md ${
                    isPro
                      ? 'bg-[#00e5ff] text-black shadow-[0_0_15px_rgba(0,229,255,0.5)]'
                      : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                  }`}
                >
                  {tier.badge}
                </div>
              )}

              <div>
                {/* Plan Header */}
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                    {isPro && <Zap className="w-5 h-5 text-[#00e5ff]" />}
                    {isVip && <Crown className="w-5 h-5 text-amber-400" />}
                    <span>{tier.name}</span>
                  </h3>

                  {isCurrentActive && (
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-700/60">
                      Plano Ativo
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-400 leading-relaxed min-h-[36px] mb-5">
                  {tier.tagline}
                </p>

                {/* Price Display */}
                <div className="flex items-baseline gap-1.5 pb-6 border-b border-slate-900">
                  <span className="text-3xl sm:text-4xl font-extrabold text-white font-mono tracking-tight">
                    R$ {displayPrice}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">/mês</span>
                  {billingCycle === 'annual' && tier.monthlyPrice > 0 && (
                    <span className="text-[11px] text-slate-500 font-mono ml-1">
                      (cobrado anualmente)
                    </span>
                  )}
                </div>

                {/* Benefits List */}
                <div className="py-6 space-y-3">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
                    Recursos e Benefícios Inclusos:
                  </div>

                  <ul className="space-y-2.5 text-xs text-slate-300">
                    {tier.benefits.map((benefit, i) => (
                      <li
                        key={i}
                        className={`flex items-start gap-2.5 ${
                          benefit.included ? 'text-slate-200' : 'text-slate-600 line-through'
                        }`}
                      >
                        {benefit.included ? (
                          <div
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              benefit.highlight
                                ? 'bg-[#00e5ff]/20 text-[#00e5ff] shadow-[0_0_8px_rgba(0,229,255,0.4)]'
                                : 'bg-cyan-950 text-cyan-400'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </div>
                        ) : (
                          <div className="w-4 h-4 rounded-full bg-black/40 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                            <X className="w-3 h-3" />
                          </div>
                        )}
                        <span className={benefit.highlight ? 'font-semibold text-white' : ''}>
                          {benefit.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-slate-900">
                <button
                  type="button"
                  onClick={() => handleOpenPlanModal(tier)}
                  className={`w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-95 ${
                    isPro
                      ? 'bg-[#00e5ff] hover:bg-cyan-300 text-black shadow-[0_0_20px_rgba(0,229,255,0.4)] hover:shadow-[0_0_25px_rgba(0,229,255,0.6)]'
                      : isVip
                      ? 'bg-gradient-to-r from-cyan-950 to-slate-900 hover:from-cyan-900 hover:to-slate-800 text-white border border-[#00e5ff]/40 hover:border-[#00e5ff]'
                      : 'bg-black hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>{isCurrentActive ? 'Plano Selecionado' : tier.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Trust & Guarantee Banner with entrance transition */}
      <div
        className={`mt-12 p-4 sm:p-5 rounded-2xl bg-[#03060a] border border-cyan-950 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left transition-all duration-700 delay-700 ease-out transform ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
        }`}
      >
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-[#00e5ff] shrink-0" />
          <div>
            <h4 className="text-xs sm:text-sm font-bold text-white">
              Demonstração de Monetização Segura
            </h4>
            <p className="text-[11px] text-slate-400">
              Ambiente de teste e simulação de planos sem cobrança financeira real em cartão de crédito.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono text-cyan-400 shrink-0">
          <Lock className="w-3.5 h-3.5 text-[#00e5ff]" />
          <span>Simulação Segura NEXUS Core</span>
        </div>
      </div>

      {/* Interactive Demonstration Modal (No Active Financial Charge) */}
      {selectedModalPlan && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-fade-in"
        >
          <div className="relative w-full max-w-lg bg-[#03070d] border border-[#00e5ff]/50 rounded-2xl sm:rounded-3xl shadow-[0_0_45px_rgba(0,229,255,0.25)] p-5 sm:p-7 space-y-5">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-cyan-950">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-950/80 border border-[#00e5ff]/50 flex items-center justify-center text-[#00e5ff]">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#00e5ff] font-bold">
                    Demonstração de Subscrição
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Plano {selectedModalPlan.name}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setSelectedModalPlan(null);
                }}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            {!isSimulatingSuccess ? (
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-900/50 flex items-start gap-3 text-xs text-cyan-300">
                  <Info className="w-4 h-4 text-[#00e5ff] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Aviso de Simulação:</strong> Esta plataforma está em modo de demonstração técnica do NEXUS AI 100. Nenhuma cobrança financeira real será efetuada no seu cartão ou conta.
                  </p>
                </div>

                {/* Plan Summary */}
                <div className="p-4 rounded-2xl bg-black border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Ciclo de Faturamento:</span>
                    <span className="text-white font-semibold">
                      {billingCycle === 'annual' ? 'Anual (-20% OFF)' : 'Mensal'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-400">
                    <span>Investimento Simulado:</span>
                    <span className="text-white font-mono font-bold text-sm">
                      R$ {billingCycle === 'annual' ? selectedModalPlan.annualPrice : selectedModalPlan.monthlyPrice} / mês
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-400 pt-2 border-t border-slate-900">
                    <span>Acesso às 100 Ferramentas:</span>
                    <span className="text-emerald-400 font-semibold">
                      {selectedModalPlan.id === 'free' ? 'Essenciais (15/dia)' : 'Total e Ilimitado'}
                    </span>
                  </div>
                </div>

                {/* Confirm Action Button */}
                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleSimulateSubscription(selectedModalPlan.id)}
                    className="w-full py-3 bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(0,229,255,0.4)] active:scale-95"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirmar Ativação Demonstrativa</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedModalPlan(null)}
                    className="w-full py-2 bg-transparent hover:bg-slate-900 text-slate-400 hover:text-white rounded-xl text-xs transition-colors"
                  >
                    Voltar
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center space-y-4 animate-fade-in">
                <div className="w-14 h-14 rounded-full bg-emerald-950/80 border border-emerald-500/60 flex items-center justify-center text-emerald-400 mx-auto shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div>
                  <h4 className="text-lg font-bold text-white">
                    Plano {selectedModalPlan.name} Ativado na Simulação!
                  </h4>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 leading-relaxed">
                    Sua sessão foi atualizada para o perfil <strong>{selectedModalPlan.name}</strong>. Os privilégios e recursos foram salvos localmente.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedModalPlan(null)}
                    className="px-6 py-2.5 bg-[#00e5ff] hover:bg-cyan-300 text-black font-semibold text-xs rounded-xl shadow-[0_0_15px_rgba(0,229,255,0.3)]"
                  >
                    Continuar Usando o Ecossistema
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </section>
  );
};
