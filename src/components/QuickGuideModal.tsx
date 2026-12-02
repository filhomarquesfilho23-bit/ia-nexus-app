import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Bot,
  Grid,
  History,
  Sliders,
  ArrowRight,
  ArrowLeft,
  Check,
  Zap,
  Mic,
  BarChart3,
  Bookmark,
  Smartphone,
  Layers,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import nexusAppIconImg from '../assets/images/nexus_app_icon_1796155222266.jpg';

interface QuickGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenChat?: () => void;
  onExploreTools?: () => void;
}

interface GuideSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  icon: React.ElementType;
  highlights: { title: string; desc: string; icon: React.ElementType }[];
  accentColor: string;
}

const GUIDE_SLIDES: GuideSlide[] = [
  {
    id: 'intro-tools',
    badge: '100 Ferramentas em 12 Categorias',
    title: 'Catálogo Definitivo de Inteligência Artificial',
    description:
      'Reunimos 100 ferramentas de ponta prontas para uso, agrupadas metodicamente em 12 domínios essenciais de produtividade e inovação.',
    icon: Grid,
    accentColor: 'text-cyan-400',
    highlights: [
      {
        title: '12 Categorias Especializadas',
        desc: 'Conversacional, Imagens, Vídeos, Voz, Música, Finanças, Educação, Saúde, Negócios, Segurança, Dev e Produtividade.',
        icon: Layers,
      },
      {
        title: 'Telas Individuais Interativas',
        desc: 'Cada ferramenta possui tela dedicada com parâmetros calibráveis, sugestões de prompt e documentação de API.',
        icon: Zap,
      },
      {
        title: 'Busca Persistente Inteligente',
        desc: 'Barra no topo para filtrar instantaneamente por nome, número ou categoria com tolerância a acentos.',
        icon: Sparkles,
      },
    ],
  },
  {
    id: 'intro-chat',
    badge: 'Assistente Virtual & Voz',
    title: 'Nexus: Inteligência Multimodal em Tempo Real',
    description:
      'Converse com a Nexus para tirar dúvidas, receber orientações sobre qual ferramenta usar ou criar conteúdos diretamente.',
    icon: Bot,
    accentColor: 'text-cyan-400',
    highlights: [
      {
        title: 'Entrada por Voz com Microfone',
        desc: 'Toque no ícone de microfone no chat para ditar mensagens naturalmente em português via SpeechRecognition.',
        icon: Mic,
      },
      {
        title: 'Tom de Voz Customizável',
        desc: 'Alterne a personalidade da Nexus entre Profissional, Criativo, Analítico, Didático e Futurista com persistência.',
        icon: Sliders,
      },
      {
        title: 'Síntese de Leitura em Áudio',
        desc: 'Ouça as respostas com voz neural sintetizada em diferentes velocidades de reprodução.',
        icon: Bot,
      },
    ],
  },
  {
    id: 'intro-history',
    badge: 'Histórico & Estatísticas',
    title: 'Métricas de Uso e Memória de Execuções',
    description:
      'Acompanhe todas as suas criações anteriores e visualize o volume de uso das ferramentas ao longo do tempo.',
    icon: History,
    accentColor: 'text-cyan-400',
    highlights: [
      {
        title: 'Gráfico de Barras dos Últimos 7 Dias',
        desc: 'Novo widget estatístico Recharts na aba Histórico revelando quais categorias você mais utilizou.',
        icon: BarChart3,
      },
      {
        title: 'Registro de Prompts e Respostas',
        desc: 'Histórico completo de ferramentas e conversas com botão de cópia com um clique para sua área de transferência.',
        icon: History,
      },
      {
        title: 'Persistência no Dispositivo',
        desc: 'Seus dados e históricos ficam armazenados com privacidade no seu próprio navegador.',
        icon: Smartphone,
      },
    ],
  },
  {
    id: 'intro-mobile',
    badge: 'Mobile & Favoritos',
    title: 'Feito para Celulares Android e Alta Performance',
    description:
      'Uma experiência moderna com tema escuro imersivo, detalhes em azul neon e toques táteis prazerosos.',
    icon: Smartphone,
    accentColor: 'text-cyan-400',
    highlights: [
      {
        title: 'Área de Favoritos Rápida',
        desc: 'Marque ferramentas com o coração para fixá-las no acesso rápido na barra inferior e no menu superior.',
        icon: Bookmark,
      },
      {
        title: 'Feedback Tátil e Sonoro',
        desc: 'Sinta vibrações sutis e sons acústicos sintetizados ao interagir com botões e comandos no Android.',
        icon: Zap,
      },
      {
        title: 'Navegação por Polegar (Thumb-Zone)',
        desc: 'Barra de navegação inferior ergonômica com botão central de acesso imediato à Nexus.',
        icon: Smartphone,
      },
    ],
  },
];

export const QuickGuideModal: React.FC<QuickGuideModalProps> = ({
  isOpen,
  onClose,
  onOpenChat,
  onExploreTools,
}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [dontShowAgain, setDontShowAgain] = useState(true);

  if (!isOpen) return null;

  const currentSlide = GUIDE_SLIDES[currentSlideIndex];
  const isFirstSlide = currentSlideIndex === 0;
  const isLastSlide = currentSlideIndex === GUIDE_SLIDES.length - 1;

  const handleFinish = () => {
    feedback.feedback('launch');
    if (dontShowAgain) {
      try {
        localStorage.setItem('nexus_quick_guide_seen', 'true');
      } catch (e) {
        console.warn('LocalStorage error:', e);
      }
    }
    onClose();
  };

  const handleNext = () => {
    feedback.feedback('click');
    if (isLastSlide) {
      handleFinish();
    } else {
      setCurrentSlideIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    feedback.feedback('click');
    if (!isFirstSlide) {
      setCurrentSlideIndex((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    handleFinish();
  };

  const SlideIcon = currentSlide.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-slate-950 border border-cyan-900/70 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.25)] overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Modal Top Header with Assistant Visual */}
        <div className="relative p-5 sm:p-6 border-b border-cyan-950/80 bg-gradient-to-r from-black via-slate-950 to-cyan-950/30 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.5)] shrink-0">
                <img
                  src={nexusAppIconImg}
                  alt="Robô IA NEXUS"
                  className="w-full h-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
                    Bem-vindo ao NEXUS <span className="text-cyan-400 font-extrabold">AI 100</span>
                  </h2>
                  <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/90 border border-cyan-500/30 px-2 py-0.5 rounded">
                    Guia Rápido
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Conheça em poucos passos o ecossistema com 100 ferramentas de IA
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSkip}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
              title="Fechar guia"
              aria-label="Fechar guia rápido"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Stepper Progress Bar */}
          <div className="mt-4 flex items-center gap-2">
            {GUIDE_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  setCurrentSlideIndex(idx);
                }}
                className={`flex-1 h-1.5 rounded-full transition-all ${
                  idx === currentSlideIndex
                    ? 'bg-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.7)]'
                    : idx < currentSlideIndex
                    ? 'bg-cyan-800'
                    : 'bg-slate-800'
                }`}
                title={`Ir para passo ${idx + 1}`}
                aria-label={`Passo ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Slide Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {/* Slide Heading */}
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-500/30 px-2.5 py-1 rounded-lg">
              <SlideIcon className="w-3.5 h-3.5" />
              <span>{currentSlide.badge}</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-400">Passo {currentSlideIndex + 1} de {GUIDE_SLIDES.length}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              {currentSlide.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {currentSlide.description}
            </p>
          </div>

          {/* Highlights Grid */}
          <div className="grid grid-cols-1 gap-2.5">
            {currentSlide.highlights.map((item, idx) => {
              const ItemIcon = item.icon;
              return (
                <div
                  key={idx}
                  className="p-3 sm:p-3.5 bg-slate-900/60 border border-slate-800/80 rounded-xl flex items-start gap-3 hover:border-cyan-500/30 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
                    <ItemIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-100">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer Navigation Bar */}
        <div className="p-4 sm:p-5 border-t border-slate-900 bg-black/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Don't show again toggle */}
          <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400 select-none order-2 sm:order-1 self-start sm:self-auto">
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              className="rounded bg-slate-900 border-slate-700 text-cyan-400 focus:ring-cyan-500/40 w-4 h-4"
            />
            <span>Não exibir automaticamente ao iniciar</span>
          </label>

          {/* Stepper Buttons */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end order-1 sm:order-2">
            {!isFirstSlide && (
              <button
                type="button"
                onClick={handlePrev}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 flex items-center gap-1.5 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Anterior</span>
              </button>
            )}

            {isLastSlide ? (
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 sm:flex-none px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs sm:text-sm rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.4)] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Começar a Explorar</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 sm:flex-none px-5 py-2.5 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs sm:text-sm rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.4)] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span>Próximo</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
