import { TOOLS_DATA } from '../data/toolsData';
import { LibraryAITool } from '../data/aiLibraryData';
import { getStoredLibraryTools } from './aiLibraryStorage';
import { fetchPollinationsText } from './pollinationsService';
import { AITool } from '../types';

export type BuiltinModuleId =
  | 'site-builder'
  | 'game-builder'
  | 'security-scanner'
  | 'tools-catalog'
  | 'ai-library'
  | 'chat'
  | 'agente-tela'
  | 'settings';

export interface BuiltinModuleRecommendation {
  id: BuiltinModuleId;
  title: string;
  subtitle: string;
  badge: string;
  actionLabel: string;
  howToUse: string;
}

export interface SupportSearchResult {
  query: string;
  intentLabel: string;
  spokenAnswer: string;
  instantGuide: string;
  modules: BuiltinModuleRecommendation[];
  internalTools: AITool[];
  libraryTools: LibraryAITool[];
  totalConnectedCount: number;
}

interface BuiltinModuleDef extends BuiltinModuleRecommendation {
  keywords: string[];
}

const BUILTIN_MODULES: BuiltinModuleDef[] = [
  {
    id: 'site-builder',
    title: 'Criador de Sites IA',
    subtitle: 'Cria sites completos em HTML5 responsivo grátis em segundos',
    badge: 'HTML Grátis',
    actionLabel: 'Abrir Criador de Sites',
    howToUse: 'Digite o nome do site, segmento e descrição, depois clique em Gerar Site para visualizar e baixar o HTML.',
    keywords: ['site', 'sites', 'pagina', 'landing', 'web', 'html', 'loja', 'portfolio', 'homepage', 'criar site'],
  },
  {
    id: 'game-builder',
    title: 'Criador de Jogos HTML5',
    subtitle: 'Cria jogos 2D jogáveis direto na tela do celular ou PC',
    badge: 'Jogar Grátis',
    actionLabel: 'Abrir Criador de Jogos',
    howToUse: 'Escolha o nome, gênero e ideia do jogo e clique em Gerar Jogo para jogar na hora.',
    keywords: ['jogo', 'jogos', 'game', 'games', 'jogar', 'arcade', 'criar jogo', 'canvas', 'fase'],
  },
  {
    id: 'security-scanner',
    title: 'AI Antivírus & Scanner #079',
    subtitle: 'Analisa links suspeitos contra golpes, vírus e phishing',
    badge: 'Segurança #079',
    actionLabel: 'Verificar Link Agora',
    howToUse: 'Cole qualquer link suspeito e toque em Analisar para receber a nota de risco e recomendação em voz.',
    keywords: ['link', 'links', 'golpe', 'phishing', 'virus', 'antivirus', 'seguranca', 'seguro', 'suspeito', 'site falso', '079'],
  },
  {
    id: 'ai-library',
    title: 'Biblioteca Oficial (100 IAs)',
    subtitle: 'As 100 maiores IAs do mundo com links oficiais e informações de preço',
    badge: '100 IAs Externas',
    actionLabel: 'Abrir Biblioteca',
    howToUse: 'Explore por categoria ou busque pelo nome da IA para ver recursos, preços e acessar o site oficial.',
    keywords: ['biblioteca', 'externa', 'externas', 'chatgpt', 'midjourney', 'gemini', 'claude', 'runway', 'suno', 'todas ias', 'lista'],
  },
  {
    id: 'tools-catalog',
    title: 'Catálogo de 100 Robôs IA',
    subtitle: '100 ferramentas internas organizadas em 16 categorias prontas para uso',
    badge: '100 Robôs',
    actionLabel: 'Abrir Catálogo',
    howToUse: 'Escolha qualquer robô ou categoria, digite ou fale seu pedido no microfone e execute gratuitamente.',
    keywords: ['catalogo', 'ferramentas', 'categorias', 'robos', 'todos robos', 'explorar', '100 ferramentas'],
  },
  {
    id: 'chat',
    title: 'Assistente Nexus (Chat & Voz)',
    subtitle: 'Converse livremente por texto ou microfone sobre qualquer assunto',
    badge: 'Chat + Voz',
    actionLabel: 'Abrir Chat Nexus',
    howToUse: 'Toque no microfone para falar ou digite qualquer pergunta para conversar com a Nexus.',
    keywords: ['chat', 'conversar', 'conversa', 'perguntar', 'assistente', 'falar', 'microfone', 'voz'],
  },
  {
    id: 'agente-tela',
    title: 'Agente Tela (Manutenção & Guia)',
    subtitle: 'Faz diagnóstico diário, corrige erros e ensina funções do aplicativo',
    badge: 'Manutenção',
    actionLabel: 'Abrir Agente Tela',
    howToUse: 'Abra a Agente Tela para rodar a manutenção automática ou conferir o passo a passo das áreas do app.',
    keywords: ['erro', 'erros', 'bug', 'travou', 'manutencao', 'consertar', 'tela', 'reparar', 'problema'],
  },
  {
    id: 'settings',
    title: 'Configurações de Voz & Conta',
    subtitle: 'Ajuste o tom da IA, velocidade da voz e sincronize seus favoritos',
    badge: 'Preferências',
    actionLabel: 'Abrir Configurações',
    howToUse: 'Escolha o tom de voz da Nexus, ajuste a velocidade da fala ou conecte sua conta para salvar na nuvem.',
    keywords: ['configuracao', 'configuracoes', 'velocidade', 'tom', 'conta', 'login', 'sincronizar', 'perfil'],
  },
];

// Mapa de sinônimos em português brasileiro para entender pedidos naturais do usuário
const SYNONYM_GROUPS: Array<{
  intentLabel: string;
  triggers: string[];
  expandedTerms: string[];
  boostCategories: string[];
  boostLibraryCategories: string[];
  boostModules?: BuiltinModuleId[];
  boostToolIds?: string[];
  isGenericSearch?: boolean;
}> = [
  {
    intentLabel: 'Projeto de Obra, Arquitetura e Reforma',
    triggers: [
      'projeto de obra', 'obra', 'obras', 'construcao', 'construir', 'reforma', 'reformar',
      'planta baixa', 'planta', 'arquitetura', 'arquiteto', 'engenharia', 'engenheiro',
      'orcamento de obra', 'pedreiro', 'alvenaria', 'casa', 'apartamento', 'terreno', 'cronograma de obra',
    ],
    expandedTerms: ['obra', 'projeto', 'planta', 'layout', '3d', 'orcamento', 'financeiro', 'cronograma', 'contrato', 'arquitetura', 'construcao'],
    boostCategories: ['Design', 'Imagens', 'Financeira', 'Produtividade', 'Jurídico'],
    boostLibraryCategories: ['Design 3D & Interfaces Multimodais', 'Negócios, Finanças & Análise'],
    boostToolIds: ['068', '014', '034', '052', '088', '094'],
  },
  {
    intentLabel: 'Pesquisa Inteligente e Descoberta de IAs',
    triggers: [
      'pesquisar', 'pesquisa', 'buscar', 'procurar', 'investigar', 'analisar mercado',
      'concorrente', 'jurisprudencia', 'encontrar ia', 'descobrir', 'estudo de mercado',
    ],
    expandedTerms: ['pesquisa', 'analise', 'inteligencia', 'dados', 'seo', 'jurisprudencia', 'chat', 'mercado'],
    boostCategories: ['Conversacional', 'Negócios', 'Dados', 'Educação', 'Marketing'],
    boostLibraryCategories: ['Educação, Pesquisa & Ciência', 'Chatbots & Assistentes Conversacionais'],
    boostToolIds: ['001', '056', '040', '069', '060', '097'],
    isGenericSearch: true,
  },
  {
    intentLabel: 'Criação de Fotos e Imagens',
    triggers: [
      'foto', 'fotos', 'fotografia', 'imagem', 'imagens', 'desenho', 'desenhar', 'arte', 'artes',
      'retrato', 'logo', 'logotipo', 'marca', 'banner', 'capa', 'ilustracao', 'ilustrar', 'avatar',
      'pintar', 'quadro', 'melhorar foto', '4k', 'mockup', 'design', 'poster', 'thumbnail', 'selfie',
    ],
    expandedTerms: ['imagem', 'imagens', 'foto', 'fotografia', 'retrato', 'arte', 'visual', 'pixel', 'logo', 'vetor', 'upscaler', 'design', 'ilustracao', 'midjourney', 'dall-e', 'flux', 'leonardo'],
    boostCategories: ['Imagens', 'Design'],
    boostLibraryCategories: ['Criação & Edição de Imagens', 'Design 3D & Interfaces Multimodais'],
    boostToolIds: ['008', '010', '009', '012', '014', '011'],
  },
  {
    intentLabel: 'Criação e Edição de Vídeos',
    triggers: [
      'criar video', 'video', 'videos', 'filme', 'filmes', 'reels', 'tiktok', 'youtube', 'shorts', 'clipe',
      'animacao', 'animar', 'legenda', 'roteiro', 'cinema', 'storyboard', 'editar video', 'gravar',
    ],
    expandedTerms: ['video', 'videos', 'reels', 'tiktok', 'youtube', 'roteiro', 'storyboard', 'legenda', 'cinema', 'animacao', 'runway', 'sora', 'kling', 'heygen'],
    boostCategories: ['Vídeos'],
    boostLibraryCategories: ['Criação & Edição de Vídeos'],
    boostToolIds: ['015', '016', '017', '018', '019', '020'],
  },
  {
    intentLabel: 'Voz, Áudio e Música',
    triggers: [
      'musica', 'musicas', 'cantar', 'cancao', 'letra', 'beat', 'batida', 'audio', 'som', 'voz',
      'locucao', 'narracao', 'narrar', 'podcast', 'trilha', 'melodia', 'transcrever', 'clonar voz',
    ],
    expandedTerms: ['musica', 'audio', 'voz', 'beat', 'letra', 'podcast', 'locucao', 'narracao', 'trilha', 'suno', 'udio', 'elevenlabs'],
    boostCategories: ['Música', 'Voz'],
    boostLibraryCategories: ['Voz, Áudio & Música'],
  },
  {
    intentLabel: 'Criação de Sites e Páginas Web',
    triggers: ['criar site', 'site', 'sites', 'pagina', 'web', 'html', 'landing', 'loja virtual', 'portfolio', 'blog'],
    expandedTerms: ['site', 'web', 'html', 'interface', 'layout', 'design', 'frontend', 'landing', 'ui', 'seo'],
    boostCategories: ['Design', 'Programação', 'Marketing'],
    boostLibraryCategories: ['Programação & Engenharia de Software', 'Design 3D & Interfaces Multimodais'],
    boostModules: ['site-builder'],
    boostToolIds: ['064', '065', '068', '081', '058', '060'],
  },
  {
    intentLabel: 'Criação de Jogos',
    triggers: ['criar jogo', 'jogo', 'jogos', 'game', 'games', 'jogar', 'arcade', 'jogo 3d', 'game 3d', 'personagem', 'fase'],
    expandedTerms: ['jogo', 'game', 'html5', 'codigo', '3d', 'animacao', 'roteiro', 'personagem'],
    boostCategories: ['Programação', 'Design'],
    boostLibraryCategories: ['Design 3D & Interfaces Multimodais', 'Programação & Engenharia de Software'],
    boostModules: ['game-builder'],
  },
  {
    intentLabel: 'Programação e Código',
    triggers: ['programar', 'codigo', 'programacao', 'python', 'javascript', 'react', 'app', 'aplicativo', 'software', 'api', 'sql', 'debug', 'refatorar'],
    expandedTerms: ['codigo', 'programacao', 'software', 'arquitetura', 'api', 'debug', 'clean', 'dev', 'cursor', 'copilot'],
    boostCategories: ['Programação', 'Dados'],
    boostLibraryCategories: ['Programação & Engenharia de Software'],
  },
  {
    intentLabel: 'Estudos, Escola e Idiomas',
    triggers: ['estudar', 'estudo', 'estudos', 'escola', 'faculdade', 'prova', 'enem', 'redacao', 'resumo', 'resumir', 'ingles', 'traduzir', 'tradutor', 'idioma', 'matematica', 'ciencia', 'aprender', 'professor'],
    expandedTerms: ['educacao', 'estudo', 'tutor', 'quiz', 'flashcard', 'redacao', 'tradutor', 'idioma', 'pesquisa', 'resumo'],
    boostCategories: ['Educação', 'Conversacional', 'Escrita'],
    boostLibraryCategories: ['Educação, Pesquisa & Ciência', 'Chatbots & Assistentes Conversacionais'],
  },
  {
    intentLabel: 'Marketing, Vendas e Negócios',
    triggers: ['vender', 'vendas', 'marketing', 'anuncio', 'trafego', 'instagram', 'post', 'copy', 'dinheiro', 'financas', 'empresa', 'negocio', 'cliente', 'lucro', 'seo', 'planilha', 'excel'],
    expandedTerms: ['marketing', 'vendas', 'copy', 'seo', 'negocios', 'financas', 'anuncio', 'estrategia', 'dados'],
    boostCategories: ['Marketing', 'Vendas', 'Negócios', 'Financeira', 'Dados'],
    boostLibraryCategories: ['Redação, Marketing & SEO', 'Negócios, Finanças & Análise'],
  },
  {
    intentLabel: 'Escrita, Textos e Produtividade',
    triggers: ['escrever', 'texto', 'artigo', 'livro', 'email', 'carta', 'curriculo', 'entrevista', 'rotina', 'organizar', 'produtividade', 'agenda', 'reuniao'],
    expandedTerms: ['escrita', 'texto', 'produtividade', 'email', 'curriculo', 'entrevista', 'resumo', 'automacao'],
    boostCategories: ['Escrita', 'Produtividade', 'RH'],
    boostLibraryCategories: ['Produtividade & Automação', 'Redação, Marketing & SEO'],
  },
  {
    intentLabel: 'Segurança Digital e Antivírus',
    triggers: ['seguranca', 'virus', 'antivirus', 'golpe', 'phishing', 'link', 'suspeito', 'senha', 'proteger', 'privacidade', 'lgpd'],
    expandedTerms: ['seguranca', 'phishing', 'link', 'antivirus', 'senha', 'protecao', 'auditoria', 'scanner'],
    boostCategories: ['Segurança', 'Jurídico'],
    boostLibraryCategories: ['Produtividade & Automação'],
    boostModules: ['security-scanner'],
  },
  {
    intentLabel: 'Saúde, Bem-Estar e Jurídico',
    triggers: ['saude', 'treino', 'dieta', 'medico', 'exercicio', 'sono', 'contrato', 'advogado', 'lei', 'juridico', 'processo'],
    expandedTerms: ['saude', 'treino', 'bem-estar', 'juridico', 'contrato', 'lei', 'clausula'],
    boostCategories: ['Saúde', 'Jurídico'],
    boostLibraryCategories: ['Educação, Pesquisa & Ciência'],
  },
];

const STOP_WORDS = new Set([
  'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'de', 'do', 'da', 'dos', 'das',
  'em', 'no', 'na', 'nos', 'nas', 'para', 'pra', 'pro', 'por', 'com', 'sem', 'que', 'qui',
  'quero', 'preciso', 'encontrar', 'achar', 'buscar', 'procurar', 'onde', 'tem', 'qual',
  'quais', 'como', 'fazer', 'usar', 'me', 'ensina', 'ensinar', 'robo', 'robos', 'ia', 'ias',
  'ferramenta', 'ferramentas', 'aqui', 'nesse', 'neste', 'app', 'aplicativo', 'voce', 'vc',
  'pode', 'ajudar', 'ajuda', 'favor', 'meu', 'minha', 'cria', 'criar', 'gera', 'gerar', 'faz',
  'e', 'ou', 'se', 'mais', 'muito', 'tudo', 'sobre', 'algum', 'alguma', 'melhor',
]);

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s#-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isGeneralTutorialQuery(normQuery: string): boolean {
  if (!normQuery) return true;
  const generalPatterns = [
    'como usar',
    'ensina tudo',
    'ensinar tudo',
    'como funciona',
    'o que tem',
    'o que voce faz',
    'guia completo',
    'por onde comecar',
    'ajuda geral',
    'tutorial',
    'todas as ias',
    'todas ias',
  ];
  return generalPatterns.some((p) => normQuery.includes(p));
}

/**
 * Pesquisa instantânea em TODAS as IAs do aplicativo:
 * - 100 Robôs internos (TOOLS_DATA)
 * - 100 IAs da Biblioteca Oficial (getStoredLibraryTools)
 * - Todos os módulos nativos (Criador de Sites, Jogos, Antivírus #079, etc.)
 */
export function searchAllNexusAIs(rawQuery: string): SupportSearchResult {
  const query = rawQuery.trim();
  const normQuery = normalizeText(query);
  const allLibraryTools = getStoredLibraryTools();
  const totalConnectedCount = TOOLS_DATA.length + allLibraryTools.length + BUILTIN_MODULES.length;

  const rawTokens = normQuery.split(' ').filter((t) => t.length >= 2);
  const contentTokens = rawTokens.filter((t) => !STOP_WORDS.has(t));
  const searchTokens = contentTokens.length > 0 ? contentTokens : rawTokens;

  // Detecta e ranqueia grupos semânticos/sinônimos por especificidade (evita que "pesquisar/buscar" sobrescreva intenções específicas como foto, vídeo, obra ou site)
  const scoredGroups = SYNONYM_GROUPS.map((g) => {
    let groupScore = 0;
    for (const trig of g.triggers) {
      const nTrig = normalizeText(trig);
      const isMultiWord = nTrig.includes(' ');
      if (normQuery === nTrig) {
        groupScore += isMultiWord ? 90 : 55;
      } else if (isMultiWord && normQuery.includes(nTrig)) {
        groupScore += 65;
      } else if (!isMultiWord && rawTokens.includes(nTrig)) {
        groupScore += 32;
      } else if (!isMultiWord && searchTokens.some((tok) => tok.length >= 4 && nTrig.startsWith(tok))) {
        groupScore += 14;
      }
    }
    if (groupScore > 0 && !g.isGenericSearch) {
      groupScore += 28;
    }
    return { group: g, score: groupScore };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const hasSpecificGroup = scoredGroups.some((item) => !item.group.isGenericSearch);
  const effectiveGroups = hasSpecificGroup
    ? scoredGroups.filter((item) => !item.group.isGenericSearch).slice(0, 2)
    : scoredGroups.slice(0, 1);
  const matchedGroups = effectiveGroups.map((item) => item.group);

  const expandedTerms = new Set<string>(searchTokens);
  const boostedCategories = new Set<string>();
  const boostedLibCategories = new Set<string>();
  const boostedModuleIds = new Set<BuiltinModuleId>();
  const boostedToolIdRank = new Map<string, number>();

  // Aplica boost principal do grupo vencedor (e termos expandidos do secundário se muito próximo)
  effectiveGroups.forEach(({ group: g }, gIdx) => {
    g.expandedTerms.forEach((t) => expandedTerms.add(normalizeText(t)));
    if (gIdx === 0) {
      g.boostCategories.forEach((c) => boostedCategories.add(normalizeText(c)));
      g.boostLibraryCategories.forEach((c) => boostedLibCategories.add(normalizeText(c)));
      g.boostModules?.forEach((m) => boostedModuleIds.add(m));
      g.boostToolIds?.forEach((tid, idx) => {
        if (!boostedToolIdRank.has(tid)) {
          boostedToolIdRank.set(tid, 60 - idx * 4);
        }
      });
    }
  });

  // Se for pedido geral ("ensinar tudo" / "como usar"), retorna guia geral completo
  const isGeneral = isGeneralTutorialQuery(normQuery) && matchedGroups.length === 0;

  if (isGeneral) {
    const topModules = BUILTIN_MODULES.filter((m) =>
      ['tools-catalog', 'ai-library', 'site-builder', 'game-builder', 'security-scanner'].includes(m.id)
    );
    const featuredTools = TOOLS_DATA.filter((t) => [8, 1, 15, 22, 60, 79].includes(t.number));
    const featuredLibrary = allLibraryTools.filter((l) => [1, 11, 21, 31, 51, 2].includes(l.number)).slice(0, 6);

    const spokenAnswer =
      `Olá! Eu sou a IA de Suporte conectada às ${totalConnectedCount} inteligências do IA NEXUS. ` +
      `Você pode me perguntar ou falar no microfone qualquer coisa que queira fazer, como Pesquisar, Criar Vídeo, Projeto de Obra ou Criar Site. ` +
      `Eu encontro na hora as ferramentas certas entre as 100 do catálogo, respondo por voz e destaco cada uma em ciano para você abrir com um toque.`;

    const instantGuide =
      `Estou conectada a **todas as ${totalConnectedCount} IAs e módulos** do IA NEXUS! Veja como aproveitar tudo em 3 passos simples:\n\n` +
      `1. **Peça por voz ou texto:** use os botões **Pesquisar**, **Criar Vídeo**, **Projeto de Obra**, **Criar Site** ou digite qualquer IA.\n` +
      `2. **Copie ou ouça a resposta:** use os botões **Copiar** e **Voz** direto na resposta.\n` +
      `3. **Vá direto ao catálogo destacado:** clique em qualquer atalho abaixo para ir e destacar em ciano (#00ffff) as ferramentas certas entre as 100 do catálogo!`;

    return {
      query,
      intentLabel: 'Guia Completo do Ecossistema IA NEXUS',
      spokenAnswer,
      instantGuide,
      modules: topModules,
      internalTools: featuredTools,
      libraryTools: featuredLibrary,
      totalConnectedCount,
    };
  }

  // Pontuação dos Módulos Nativos
  const scoredModules = BUILTIN_MODULES.map((mod) => {
    let score = boostedModuleIds.has(mod.id) ? 35 : 0;
    const hay = normalizeText(`${mod.title} ${mod.subtitle} ${mod.keywords.join(' ')}`);
    for (const kw of mod.keywords) {
      const nkw = normalizeText(kw);
      if (normQuery.includes(nkw)) score += 20;
    }
    for (const tok of expandedTerms) {
      if (tok.length >= 3 && hay.includes(tok)) score += 6;
    }
    return { mod, score };
  })
    .filter((item) => item.score >= 16)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.mod);

  // Pontuação dos 100 Robôs Internos (TOOLS_DATA)
  const scoredInternal = TOOLS_DATA.map((tool) => {
    let score = boostedToolIdRank.get(tool.id) || 0;
    const normName = normalizeText(tool.name);
    const normCat = normalizeText(tool.category);
    const normTag = normalizeText(tool.tagline);
    const normDesc = normalizeText(tool.description);
    const normCaps = normalizeText(tool.capabilities.join(' '));
    const normNum = String(tool.number);

    if (boostedCategories.has(normCat)) score += 26;
    if (normQuery.includes(normName)) score += 75;
    if (normQuery.includes(`#${normNum}`) || normQuery.includes(`#${tool.id}`) || normQuery === tool.id || normQuery === normNum) {
      score += 70;
    }

    for (const tok of searchTokens) {
      if (normName.includes(tok)) score += 26;
      if (normCat.includes(tok)) score += 20;
      if (normTag.includes(tok)) score += 14;
      if (normDesc.includes(tok)) score += 10;
      if (normCaps.includes(tok)) score += 10;
    }

    for (const tok of expandedTerms) {
      if (tok.length < 3) continue;
      if (normName.includes(tok)) score += 12;
      if (normCat.includes(tok)) score += 10;
      if (normTag.includes(tok)) score += 6;
      if (normDesc.includes(tok)) score += 4;
      if (normCaps.includes(tok)) score += 4;
    }

    return { tool, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((item) => item.tool);

  // Pontuação das 100 IAs da Biblioteca Oficial (AI_LIBRARY_DATA)
  const scoredLibrary = allLibraryTools
    .map((lib) => {
      let score = 0;
      const normName = normalizeText(lib.name);
      const normCat = normalizeText(lib.category);
      const normTag = normalizeText(lib.tagline);
      const normDesc = normalizeText(lib.description);
      const normFeats = normalizeText(lib.features.join(' '));

      if (boostedLibCategories.has(normCat)) score += 28;
      if (normQuery.includes(normName)) score += 60;

      for (const tok of searchTokens) {
        if (normName.includes(tok)) score += 26;
        if (normCat.includes(tok)) score += 18;
        if (normTag.includes(tok)) score += 14;
        if (normDesc.includes(tok)) score += 10;
        if (normFeats.includes(tok)) score += 10;
      }

      for (const tok of expandedTerms) {
        if (tok.length < 3) continue;
        if (normName.includes(tok)) score += 12;
        if (normCat.includes(tok)) score += 9;
        if (normTag.includes(tok)) score += 6;
        if (normDesc.includes(tok)) score += 4;
        if (normFeats.includes(tok)) score += 4;
      }

      return { lib, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((item) => item.lib);

  const intentLabel = matchedGroups[0]?.intentLabel || `Pesquisa: "${query}"`;

  // Monta resposta falada imediata e guia passo a passo conectado às IAs reais encontradas
  const topRobot = scoredInternal[0];
  const secondRobot = scoredInternal[1];
  const topLib = scoredLibrary[0];
  const secondLib = scoredLibrary[1];
  const topMod = scoredModules[0];

  const spokenParts: string[] = [];
  if (intentLabel === 'Projeto de Obra, Arquitetura e Reforma') {
    spokenParts.push(
      `Preparei o roteiro completo para seu Projeto de Obra! ` +
        `1) Estruture a planta e espaços com a ferramenta #68 LayoutGrid Modeler e visualize em 3D com a #14 Product Mockup 3D; ` +
        `2) Monte o orçamento de materiais e fluxo de caixa com a #34 NexusFin Flow; ` +
        `3) Organize o cronograma de etapas na #88 Eisenhower Matrix AI e revise o contrato de obra na #94 ContractClause Auditor. ` +
        `Toque nos atalhos abaixo para destacar todas elas em ciano no catálogo.`
    );
  } else if (intentLabel === 'Criação e Edição de Vídeos') {
    spokenParts.push(
      `Encontrei o estúdio completo para Criar Vídeo entre as 100 ferramentas! ` +
        `Comece pelo roteiro na #15 CineScript AI ou gancho viral na #16 HookViral Reels, planeje as cenas na #17 Storyboard Visualizer e finalize títulos e legendas na #18 VideoTitle Master e #19 AutoCaption Formatter. ` +
        `Toque nos botões de atalho abaixo para ir direto e destacar essas ferramentas em ciano no catálogo.`
    );
  } else if (intentLabel === 'Criação de Sites e Páginas Web') {
    spokenParts.push(
      `Tudo pronto para Criar seu Site agora! ` +
        `Você pode gerar o HTML completo grátis direto no Criador de Sites IA ou combinar as ferramentas do catálogo: #64 DesignSystem Architect para o visual, #65 UX Flow Optimizer para navegação, #58 CopyNexus Master para textos persuasivos, #60 SEO Semantic Architect para ranquear no Google e #81 CleanCode Architect para o código. ` +
        `Clique nos atalhos abaixo para destacar todas em ciano no catálogo.`
    );
  } else if (intentLabel === 'Pesquisa Inteligente e Descoberta de IAs') {
    spokenParts.push(
      `Pesquisa pronta no NEXUS AI 100! ` +
        `Para pesquisar qualquer assunto com profundidade, destaquei as ferramentas #01 Nexus Core Chat, #56 Competitor Intel Pro, #40 Feynman Mentor e #69 DataNexus SQL Architect. ` +
        `Digite o nome ou função de qualquer IA para eu encontrar e destacar em ciano no catálogo das 100 ferramentas.`
    );
  } else if (topMod || topRobot || topLib) {
    spokenParts.push(`Encontrei as melhores ferramentas para "${query}"!`);
    if (topMod) {
      spokenParts.push(`Aqui mesmo no app você pode usar o ${topMod.title}: ${topMod.howToUse}`);
    }
    if (topRobot) {
      const extraRobot = secondRobot ? ` e a #${secondRobot.number} ${secondRobot.name}` : '';
      spokenParts.push(
        `No catálogo de 100 ferramentas, recomendo a #${topRobot.number} ${topRobot.name}${extraRobot}. Clique nos atalhos abaixo para ir direto e destacar em ciano no catálogo.`
      );
    }
    if (topLib) {
      const extraLib = secondLib ? ` e ${secondLib.name}` : '';
      spokenParts.push(
        `Na Biblioteca Oficial você também conta com ${topLib.name}${extraLib}.`
      );
    }
  } else {
    spokenParts.push(
      `Pesquisei em todas as ${totalConnectedCount} inteligências para "${query}". ` +
        `Você pode conversar direto no Chat Nexus ou clicar nos atalhos para explorar o catálogo completo de 100 ferramentas.`
    );
  }

  const guideLines: string[] = [];
  guideLines.push(`### ${intentLabel}`);
  if (topMod) {
    guideLines.push(`- **Atalho Direto no App:** **${topMod.title}** — ${topMod.howToUse}`);
  }
  if (scoredInternal.length > 0) {
    const names = scoredInternal
      .slice(0, 4)
      .map((t) => `**#${String(t.number).padStart(2, '0')} ${t.name}** (${t.category})`)
      .join(', ');
    guideLines.push(`- **Ferramentas correspondentes (Catálogo 100):** ${names}.`);
    guideLines.push(
      `- **Atalho em Ciano (#00ffff):** clique em qualquer ferramenta abaixo para ir direto ao catálogo com destaque em ciano ou abrir imediatamente.`
    );
  }
  if (scoredLibrary.length > 0) {
    const libNames = scoredLibrary
      .slice(0, 3)
      .map((l) => `**${l.name}** (${l.pricingLabel})`)
      .join(', ');
    guideLines.push(`- **IAs da Biblioteca Oficial:** ${libNames}.`);
  }
  if (!topMod && scoredInternal.length === 0 && scoredLibrary.length === 0) {
    guideLines.push(
      `Tente digitar o nome ou função de uma IA, como *"Pesquisar"*, *"Criar Vídeo"*, *"Projeto de Obra"*, *"Criar Site"* ou *"Criar Foto"*.`
    );
  }

  // Fallback úteis se não houve correspondência exata
  const finalModules =
    scoredModules.length > 0
      ? scoredModules
      : scoredInternal.length === 0 && scoredLibrary.length === 0
        ? BUILTIN_MODULES.filter((m) => ['chat', 'tools-catalog', 'ai-library'].includes(m.id))
        : [];

  return {
    query,
    intentLabel,
    spokenAnswer: spokenParts.join(' '),
    instantGuide: guideLines.join('\n'),
    modules: finalModules,
    internalTools: scoredInternal,
    libraryTools: scoredLibrary,
    totalConnectedCount,
  };
}

/**
 * Enriquece a resposta de ensino passo a passo usando Pollinations AI gratuita (sem chave),
 * já sabendo exatamente quais robôs e IAs reais existem no IA NEXUS.
 */
export async function fetchSupportAITeaching(search: SupportSearchResult): Promise<string> {
  const robotsSummary = search.internalTools
    .slice(0, 4)
    .map((t) => `#${t.number} ${t.name} (${t.category}): ${t.tagline}`)
    .join('; ');
  const librarySummary = search.libraryTools
    .slice(0, 4)
    .map((l) => `${l.name} (${l.category}, ${l.pricingLabel}): ${l.tagline}`)
    .join('; ');
  const modulesSummary = search.modules
    .slice(0, 3)
    .map((m) => `${m.title}: ${m.subtitle}`)
    .join('; ');

  const prompt =
    `Você é a IA de Suporte Oficial do aplicativo IA NEXUS, conectada a todas as 100 ferramentas internas, 100 IAs da biblioteca e módulos do app. ` +
    `O usuário perguntou: "${search.query}".\n` +
    (modulesSummary ? `Módulos do app encontrados: ${modulesSummary}.\n` : '') +
    (robotsSummary ? `Robôs internos encontrados: ${robotsSummary}.\n` : '') +
    (librarySummary ? `IAs da biblioteca encontradas: ${librarySummary}.\n` : '') +
    `Responda em português brasileiro, de forma amigável, direta e didática (máximo 6 linhas curtas), ensinando passo a passo como o usuário faz o que pediu usando essas IAs que já aparecem nos botões abaixo na tela.`;

  const rawText = await fetchPollinationsText(prompt, 12000);
  const cleaned = rawText.trim();
  // Evita exibir páginas HTML de erro caso o serviço público retorne gateway error
  if (!cleaned || /^<!doctype|^<html|502 Bad Gateway|503 Service/i.test(cleaned)) {
    throw new Error('Resposta externa inválida');
  }
  return cleaned;
}
