import React, { useRef } from 'react';
import { AssistantTone } from '../types';
import { Sparkles, ChevronLeft, ChevronRight, ArrowRight, Lightbulb } from 'lucide-react';
import { feedback } from '../utils/feedback';

interface PromptTip {
  id: string;
  tag: string;
  title: string;
  prompt: string;
}

interface PromptTipsCarouselProps {
  currentTone: AssistantTone;
  onSelectPrompt: (promptText: string) => void;
}

const PROMPT_TIPS_BY_TONE: Record<AssistantTone, PromptTip[]> = {
  Profissional: [
    {
      id: 'prof-1',
      tag: 'C-Level',
      title: 'Sumário Executivo Estratégico',
      prompt: 'Elabore um sumário executivo conciso com plano de ação em 3 fases, destacando KPIs e mitigação de riscos.',
    },
    {
      id: 'prof-2',
      tag: 'Finanças & ROI',
      title: 'Análise de Viabilidade & Payback',
      prompt: 'Analise a viabilidade de lançamento deste produto calculando payback estimado, métricas de CAC e LTV.',
    },
    {
      id: 'prof-3',
      tag: 'B2B Enterprise',
      title: 'Proposta Comercial de Impacto',
      prompt: 'Redija uma proposta comercial formal e persuasiva apresentando nossa solução a um diretor de tecnologia.',
    },
    {
      id: 'prof-4',
      tag: 'Estratégia',
      title: 'Matriz SWOT com Planos de Ação',
      prompt: 'Estruture uma matriz SWOT aprofundada para este modelo de negócio com planos concretos para cada quadrante.',
    },
    {
      id: 'prof-5',
      tag: 'Liderança',
      title: 'Diretriz de Gestão de Mudança',
      prompt: 'Escreva um comunicado de liderança orientando a equipe durante uma transição tecnológica acelerada.',
    },
  ],
  Criativo: [
    {
      id: 'cria-1',
      tag: 'Storytelling',
      title: 'Narrativa Magnética & Sensorial',
      prompt: 'Crie uma narrativa imersiva com metáforas originais para conectar a audiência emocionalmente a este projeto.',
    },
    {
      id: 'cria-2',
      tag: 'Inovação',
      title: '5 Ideias Fora da Caixa',
      prompt: 'Sugira 5 ideias disruptivas e contracorrente sobre este tema que ninguém no mercado está explorando.',
    },
    {
      id: 'cria-3',
      tag: 'Vídeo Viral',
      title: 'Roteiro com Gancho de 3 Segundos',
      prompt: 'Escreva um roteiro de vídeo dinâmico para Reels/TikTok com gancho nos primeiros 3s e clímax inesperado.',
    },
    {
      id: 'cria-4',
      tag: 'Branding',
      title: 'Analogias Poéticas de Marca',
      prompt: 'Desenvolva 3 analogias poéticas e marcantes para explicar este conceito tecnológico abstrato ao público.',
    },
    {
      id: 'cria-5',
      tag: 'Naming',
      title: 'Nomes Conceituais Futuristas',
      prompt: 'Gere 10 nomes e slogans conceituais inspirados em ficção científica elegante para este novo produto.',
    },
  ],
  Analítico: [
    {
      id: 'anal-1',
      tag: 'Lógica Pura',
      title: 'Decomposição em Primeiros Princípios',
      prompt: 'Decomponha este problema complexo até suas verdades fundamentais e deduza a melhor solução técnica.',
    },
    {
      id: 'anal-2',
      tag: 'Arquitetura',
      title: 'Trade-offs de Engenharia',
      prompt: 'Avalie os trade-offs técnicos de desempenho, escalabilidade e custo entre duas soluções arquiteturais.',
    },
    {
      id: 'anal-3',
      tag: 'Diagnóstico',
      title: 'Causa Raiz (Método 5 Porquês)',
      prompt: 'Aplique a metodologia dos 5 Porquês para isolar a causa fundamental deste gargalo e proponha prevenção.',
    },
    {
      id: 'anal-4',
      tag: 'Métricas',
      title: 'Modelagem de Hipóteses & Testes A/B',
      prompt: 'Defina a métrica North Star e 3 hipóteses estatísticas acionáveis para validação em teste A/B.',
    },
    {
      id: 'anal-5',
      tag: 'Rigor Crítico',
      title: 'Auditoria de Vieses & Premissas',
      prompt: 'Examine esta proposta identificando suposições não comprovadas, vieses e falhas de raciocínio lógico.',
    },
  ],
  Didático: [
    {
      id: 'dida-1',
      tag: 'Para Iniciantes',
      title: 'Explicação Intuitiva para Jovens',
      prompt: 'Explique o funcionamento de redes neurais e aprendizado de máquina como se eu tivesse 12 anos.',
    },
    {
      id: 'dida-2',
      tag: 'Passo a Passo',
      title: 'Tutorial Prático do Zero',
      prompt: 'Crie um guia didático em 5 etapas progressivas para quem está aprendendo a consumir APIs pela primeira vez.',
    },
    {
      id: 'dida-3',
      tag: 'Analogia',
      title: 'Analogia Simples do Cotidiano',
      prompt: 'Use uma analogia de uma cozinha de restaurante para explicar como funcionam requisições HTTP e servidores.',
    },
    {
      id: 'dida-4',
      tag: 'Fixação',
      title: 'Perguntas e Respostas Socráticas',
      prompt: 'Me ensine este assunto através de perguntas reflexivas guiadas para que eu construa o raciocínio.',
    },
    {
      id: 'dida-5',
      tag: 'Estruturação',
      title: 'Quadro Resumo de Conceitos-Chave',
      prompt: 'Organize as ideias principais deste tópico em uma tabela comparativa com definições claras e exemplos.',
    },
  ],
  Futurista: [
    {
      id: 'futu-1',
      tag: 'Nexus 2035',
      title: 'Simbiose Cognitiva & Agentes IA',
      prompt: 'Projete como será a simbiose entre agentes autônomos de IA e cognição humana no ano de 2035.',
    },
    {
      id: 'futu-2',
      tag: 'Quantum Tech',
      title: 'Arquitetura Neural de Borda Quântica',
      prompt: 'Especifique um protocolo conceitual para processamento de IA em nós distribuídos de computação de vanguarda.',
    },
    {
      id: 'futu-3',
      tag: 'Cyberpunk',
      title: 'Crônica Especulativa Cyberpunk',
      prompt: 'Descreva um dia na vida de um arquiteto de dados em uma megalópole cyberpunk com interface neural direta.',
    },
    {
      id: 'futu-4',
      tag: 'Pós-Interface',
      title: 'Interação Além das Telas',
      prompt: 'Analise as interfaces sensoriais e espaciais que substituirão smartphones e monitores na próxima década.',
    },
    {
      id: 'futu-5',
      tag: 'Nexus Core',
      title: 'Sincronização de Protocolos Sintéticos',
      prompt: 'Gere uma visão prospectiva dos sistemas operacionais autônomos geridos por núcleos inteligentes NEXUS.',
    },
  ],
};

export const PromptTipsCarousel: React.FC<PromptTipsCarouselProps> = ({
  currentTone,
  onSelectPrompt,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const tips = PROMPT_TIPS_BY_TONE[currentTone] || PROMPT_TIPS_BY_TONE.Profissional;

  const handleScroll = (direction: 'left' | 'right') => {
    feedback.feedback('click');
    if (scrollContainerRef.current) {
      const scrollAmount = 260;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleChoosePrompt = (promptText: string) => {
    feedback.feedback('click');
    onSelectPrompt(promptText);
  };

  return (
    <div className="px-3 py-2 bg-slate-950/90 border-t border-slate-900 shrink-0">
      {/* Carousel Top Bar */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs">
          <Lightbulb className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-semibold text-slate-200">Dicas de Prompt</span>
          <span className="text-[10px] text-slate-500">·</span>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-800/60">
            Tom: {currentTone}
          </span>
        </div>

        {/* Carousel Scroll Arrows */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleScroll('left')}
            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors"
            title="Dicas anteriores"
            aria-label="Dicas anteriores"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleScroll('right')}
            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors"
            title="Próximas dicas"
            aria-label="Próximas dicas"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Strip */}
      <div
        ref={scrollContainerRef}
        className="flex gap-2.5 overflow-x-auto scrollbar-none pb-1 scroll-smooth"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {tips.map((item) => (
          <div
            key={item.id}
            onClick={() => handleChoosePrompt(item.prompt)}
            className="group shrink-0 w-64 sm:w-72 bg-black/70 hover:bg-cyan-950/30 border border-slate-850 hover:border-cyan-500/50 rounded-xl p-2.5 transition-all cursor-pointer flex flex-col justify-between active:scale-[0.98] shadow-sm hover:shadow-[0_0_15px_rgba(6,182,212,0.15)]"
            style={{ scrollSnapAlign: 'start' }}
          >
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono text-cyan-400 font-semibold uppercase tracking-wider">
                  {item.tag}
                </span>
                <span className="text-[10px] text-slate-500 group-hover:text-cyan-400 flex items-center gap-0.5 font-medium transition-colors">
                  Usar <ArrowRight className="w-2.5 h-2.5" />
                </span>
              </div>
              <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-1">
                {item.title}
              </h4>
              <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-snug">
                "{item.prompt}"
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
