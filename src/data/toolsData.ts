import { Tool, ToolCategory } from '../types/nexus';

export const CATEGORIES: ToolCategory[] = [
  'Conversacional',
  'Imagens',
  'Vídeos',
  'Voz',
  'Música',
  'Financeira',
  'Educação',
  'Saúde',
  'Negócios',
  'Marketing',
  'Design',
  'Dados',
  'Segurança',
  'Programação',
  'Produtividade',
  'Jurídico',
];

export const CATEGORY_DESCRIPTIONS: Record<ToolCategory, string> = {
  'Conversacional': "Assistentes inteligentes, tradutores neurais, oratória, síntese de diálogos e agentes conversacionais multimodais.",
  'Imagens': "Geração visual hiper-realista, upscaling 4K, edição neural, paletas de iluminação e direção fotográfica.",
  'Vídeos': "Roteirização cinematográfica, ganchos magnéticos para Reels/TikTok, storyboards dinâmicos e títulos de alta retenção.",
  'Voz': "Clonagem neural acústica, transcrição de alta fidelidade, limpeza de ruídos, entonação emotiva e síntese poliglota.",
  'Música': "Composição de batidas, progressão harmônica, arranjos de cordas, geração de letras e masterização espectral.",
  'Financeira': "Modelagem de fluxo de caixa, valuation, precificação dinâmica, análise de risco de crédito e investimentos.",
  'Educação': "Tutoria socrática personalizada, método Feynman, simulados adaptativos, flashcards neurais e resumos acadêmicos.",
  'Saúde': "Otimização metabólica, periodização de treinos, higiene do sono, biofeedback e acompanhamento de bem-estar.",
  'Negócios': "Estratégia corporativa, modelagem Business Model Canvas, análise SWOT competitiva, pitch decks e fusões.",
  'Marketing': "Copywriting de alta conversão, personas detalhadas, automação de funis, SEO semântico e campanhas omnichannel.",
  'Design': "Design systems, prototipagem ágil de UI/UX, microinterações, tokens de acessibilidade e grids responsivos.",
  'Dados': "Limpeza de datasets, geração de queries analíticas, previsão de séries temporais, clustering e visualização tabular.",
  'Segurança': "Scanner de phishing e URLs maliciosas, auditoria de senhas, conformidade LGPD/GDPR, blindagem zero-trust e threat intelligence.",
  'Programação': "Arquitetura de software limpa, refatoração de código legado, geração de testes unitários, CI/CD e debugging neural.",
  'Produtividade': "Priorização Eisenhower, atas automatizadas de reuniões, automação de rotinas, resumos executivos e timeblocking.",
  'Jurídico': "Auditoria de contratos comerciais, detecção de cláusulas abusivas, conformidade regulatória, jurisprudência e peças preliminares.",
};

export const TOOLS_DATA: Tool[] = [
  {
    id: '001',
    number: 1,
    name: "Nexus Core Chat",
    category: 'Conversacional',
    tagline: "Assistente mestre neural com raciocínio adaptativo",
    description: "Interface de conversação principal conectada ao motor público gratuito NEXUS IA para diálogo fluente, resolução de problemas complexos e assistência executiva.",
    capabilities: ["Raciocínio lógico estruturado","Memória contextual contínua","Respostas multilíngues","Síntese de dados"],
    icon: 'MessageSquareText',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Explique os conceitos fundamentais de computação quântica para um executivo não-técnico.", "Crie um plano de estudos estruturado de 30 dias para dominar Engenharia de Prompts.", "Quais são os 5 principais erros cometidos por startups early-stage ao escalar?" ],
    parameters: [
      {
            "id": "tone",
            "label": "Tom de Comunicação",
            "options": [
                  "Profissional",
                  "Didático",
                  "Criativo",
                  "Técnico"
            ],
            "defaultValue": "Profissional"
      },
      {
            "id": "depth",
            "label": "Profundidade",
            "options": [
                  "Conciso",
                  "Balanceado",
                  "Ultra Detalhado"
            ],
            "defaultValue": "Balanceado"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '001',
        prompt: 'Explique os conceitos fundamentais de computação quântica para um executivo não-técnico.',
        parameters: { tone: 'Profissional', depth: 'Balanceado' }
      }
    }
  },
  {
    id: '002',
    number: 2,
    name: "Polyglot Translator",
    category: 'Conversacional',
    tagline: "Tradução semântica poliglota com adaptação cultural",
    description: "Tradutor neural de alta fidelidade que preserva nuances idiomáticas, jargões profissionais e gírias regionais em mais de 90 idiomas.",
    capabilities: ["Preservação de contexto cultural","Detecção automática de idioma","Adequação de registro formal/informal","Glosário corporativo"],
    icon: 'Languages',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Traduza este email de negociação para japonês de negócios (Keigo) com máximo respeito.", "Adapte este slogan publicitário em inglês para o português do Brasil preservando a rima.", "Explique as diferenças de conotação entre \"resilience\" e \"tenacity\" com exemplos práticos." ],
    parameters: [
      {
            "id": "formality",
            "label": "Grau de Formalidade",
            "options": [
                  "Formal / Corporativo",
                  "Neutro",
                  "Coloquial"
            ],
            "defaultValue": "Formal / Corporativo"
      },
      {
            "id": "context",
            "label": "Área de Domínio",
            "options": [
                  "Geral",
                  "Negócios",
                  "Técnico",
                  "Jurídico",
                  "Criativo"
            ],
            "defaultValue": "Negócios"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '002',
        prompt: 'Traduza este email de negociação para japonês de negócios (Keigo) com máximo respeito.',
        parameters: { formality: 'Formal / Corporativo', context: 'Negócios' }
      }
    }
  },
  {
    id: '003',
    number: 3,
    name: "Oratory Coach",
    category: 'Conversacional',
    tagline: "Treinador de oratória e retórica persuasiva",
    description: "Simulador e avaliador de discursos que analisa clareza, ritmo, vícios de linguagem e estrutura retórica para apresentações de alto impacto.",
    capabilities: ["Análise de cadência verbal","Mapeamento de vícios de linguagem","Estruturação em três atos","Técnicas de persuasão aristotélicas"],
    icon: 'Mic',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Analise a introdução do meu pitch de 3 minutos e sugira um gancho mais magnético.", "Como estruturar uma fala difícil para comunicar corte de custos sem desmotivar o time?", "Treine respostas para perguntas hostis de investidores durante um Demo Day." ],
    parameters: [
      {
            "id": "audience",
            "label": "Público Alvo",
            "options": [
                  "Investidores",
                  "Equipe Interna",
                  "Grande Público",
                  "Diretoria"
            ],
            "defaultValue": "Investidores"
      },
      {
            "id": "objective",
            "label": "Objetivo Retórico",
            "options": [
                  "Inspirar",
                  "Vender / Persuadir",
                  "Educar",
                  "Acalmar"
            ],
            "defaultValue": "Vender / Persuadir"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '003',
        prompt: 'Analise a introdução do meu pitch de 3 minutos e sugira um gancho mais magnético.',
        parameters: { audience: 'Investidores', objective: 'Vender / Persuadir' }
      }
    }
  },
  {
    id: '004',
    number: 4,
    name: "Interview Simulator",
    category: 'Conversacional',
    tagline: "Simulador de entrevistas técnicas e comportamentais",
    description: "Conduz sabatinas interativas para vagas seniores, avaliando competências STAR, raciocínio sob pressão e alinhamento cultural.",
    capabilities: ["Perguntas situacionais dinâmicas","Feedback pelo método STAR","Avaliação de liderança","Simulação de case interviews"],
    icon: 'UserCheck',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Simule uma entrevista para cargo de Diretor de Produto em fintech global.", "Faça perguntas difíceis sobre um fracasso profissional e avalie minha capacidade de aprendizado.", "Como responder adequadamente à pergunta: \"Qual é a sua maior fraqueza?\" sem clichês?" ],
    parameters: [
      {
            "id": "seniority",
            "label": "Senioridade",
            "options": [
                  "Júnior",
                  "Pleno",
                  "Sênior",
                  "Executivo / C-Level"
            ],
            "defaultValue": "Sênior"
      },
      {
            "id": "industry",
            "label": "Indústria",
            "options": [
                  "Tecnologia / SaaS",
                  "Finanças",
                  "Consultoria",
                  "Saúde"
            ],
            "defaultValue": "Tecnologia / SaaS"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '004',
        prompt: 'Simule uma entrevista para cargo de Diretor de Produto em fintech global.',
        parameters: { seniority: 'Sênior', industry: 'Tecnologia / SaaS' }
      }
    }
  },
  {
    id: '005',
    number: 5,
    name: "Negotiation Sparring",
    category: 'Conversacional',
    tagline: "Treinamento de negociações estratégicas de alto risco",
    description: "Adversário neural baseado no método Harvard de negociação para praticar acordos comerciais, aumentos salariais e resolução de conflitos.",
    capabilities: ["Mapeamento de BATNA/MAANA","Identificação de ancoragem de preço","Concessões estruturadas","Leitura emocional de contraparte"],
    icon: 'Handshake',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Atue como um cliente corporativo resistente que exige 40% de desconto no contrato.", "Pratique uma negociação de compra de participação societária com sócio minoritário.", "Como contrapor uma proposta salarial abaixo da expectativa de mercado com elegância?" ],
    parameters: [
      {
            "id": "intensity",
            "label": "Postura do Adversário",
            "options": [
                  "Colaborativo",
                  "Competitivo",
                  "Inflexível"
            ],
            "defaultValue": "Competitivo"
      },
      {
            "id": "focus",
            "label": "Foco da Negociação",
            "options": [
                  "Preço / Finanças",
                  "Escopo / Prazos",
                  "Contrato / Riscos"
            ],
            "defaultValue": "Preço / Finanças"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '005',
        prompt: 'Atue como um cliente corporativo resistente que exige 40% de desconto no contrato.',
        parameters: { intensity: 'Competitivo', focus: 'Preço / Finanças' }
      }
    }
  },
  {
    id: '006',
    number: 6,
    name: "Persona Builder",
    category: 'Conversacional',
    tagline: "Criador e emulador de personas de clientes e stakeholders",
    description: "Gera avatares psicológicos profundos com dores, crenças e objeções para testes de mensagens, validação de produtos e pesquisas sintéticas.",
    capabilities: ["Perfis demográficos e psicográficos","Simulação de entrevistas com clientes","Mapeamento de dores ocultas","Testes de proposta de valor"],
    icon: 'Users',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Crie 3 personas distintas de compradores para um software B2B de gestão tributária.", "Simule a reação de um CTO cético ao receber uma proposta de migração para nuvem privada.", "Quais são os medos velados de um diretor de compras ao trocar de fornecedor crítico?" ],
    parameters: [
      {
            "id": "segment",
            "label": "Segmento",
            "options": [
                  "B2B Corporativo",
                  "B2C Varejo",
                  "Startups / PMEs"
            ],
            "defaultValue": "B2B Corporativo"
      },
      {
            "id": "detail",
            "label": "Nível de Detalhe",
            "options": [
                  "Sintético",
                  "Profundo / Psicológico"
            ],
            "defaultValue": "Profundo / Psicológico"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '006',
        prompt: 'Crie 3 personas distintas de compradores para um software B2B de gestão tributária.',
        parameters: { segment: 'B2B Corporativo', detail: 'Profundo / Psicológico' }
      }
    }
  },
  {
    id: '007',
    number: 7,
    name: "Debate Sparring Bot",
    category: 'Conversacional',
    tagline: "Adversário dialético para testes de teses e argumentos",
    description: "Submete seus projetos e argumentos a testes de estresse intelectual, apontando falácias lógicas, premissas frágeis e contra-argumentos sólidos.",
    capabilities: ["Identificação de falácias lógicas","Inversão de papéis dialéticos","Teste de robustez de teses","Análise de premissas ocultas"],
    icon: 'Scale',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Aponte as 3 maiores fraquezas lógicas da tese de que o trabalho 100% remoto supera o híbrido.", "Destrua meu modelo de precificação freemium apontando os pontos cegos financeiros.", "Defenda o ponto de vista oposto ao meu sobre regulação estatal de inteligência artificial." ],
    parameters: [
      {
            "id": "rigor",
            "label": "Rigor Lógico",
            "options": [
                  "Moderado",
                  "Socrático Implacável"
            ],
            "defaultValue": "Socrático Implacável"
      },
      {
            "id": "angle",
            "label": "Ângulo de Ataque",
            "options": [
                  "Econômico",
                  "Ético / Social",
                  "Operacional"
            ],
            "defaultValue": "Econômico"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '007',
        prompt: 'Aponte as 3 maiores fraquezas lógicas da tese de que o trabalho 100% remoto supera o híbrido.',
        parameters: { rigor: 'Socrático Implacável', angle: 'Econômico' }
      }
    }
  },
  {
    id: '008',
    number: 8,
    name: "PixelNexus Pro",
    category: 'Imagens',
    tagline: "Geração de arte fotorrealista e ilustrações conceituais",
    description: "Transforma descrições textuais ricas em composições visuais de estúdio com controle de iluminação, lentes anamórficas e cinematografia 8K.",
    capabilities: ["Controle de profundidade de campo","Renderização volumétrica","Estilos hiper-realistas","Composição fotográfica"],
    icon: 'Image',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Retrato de executivo em escritório futurista minimalista, iluminação dramática azul neon, 85mm f/1.4.", "Render 3D de hardware neural transparente com circuitos brilhantes de fibra ótica.", "Fotografia aérea em estilo National Geographic de centro de pesquisa solar no deserto." ],
    parameters: [
      {
            "id": "aspectRatio",
            "label": "Proporção",
            "options": [
                  "16:9 (Widescreen)",
                  "1:1 (Quadrado)",
                  "9:16 (Vertical)"
            ],
            "defaultValue": "16:9 (Widescreen)"
      },
      {
            "id": "lighting",
            "label": "Iluminação",
            "options": [
                  "Neon Volumétrico",
                  "Luz Natural de Estúdio",
                  "Moody / Dark Film"
            ],
            "defaultValue": "Neon Volumétrico"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '008',
        prompt: 'Retrato de executivo em escritório futurista minimalista, iluminação dramática azul neon, 85mm f/1.4.',
        parameters: { aspectRatio: '16:9 (Widescreen)', lighting: 'Neon Volumétrico' }
      }
    }
  },
  {
    id: '009',
    number: 9,
    name: "Vector Brand Master",
    category: 'Imagens',
    tagline: "Criação de logotipos e ativos vetoriais minimalistas",
    description: "Concepção de identidades visuais limpas, símbolos geométricos, monogramas corporativos e assets escaláveis para marcas modernas.",
    capabilities: ["Geometria sagrada e proporção áurea","Isolamento de silhueta","Cores Pantone calibradas","Mockups monocromáticos"],
    icon: 'PenTool',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Logotipo minimalista para consultoria de cibersegurança chamado \"Aegis\", vetor plano, azul cobalto.", "Monograma geométrico entrelaçando as letras \"N\" e \"X\" com linhas precisas e modernas.", "Símbolo icônico para aplicativo financeiro que remete a crescimento exponencial sustentável." ],
    parameters: [
      {
            "id": "style",
            "label": "Estilo do Símbolo",
            "options": [
                  "Minimalista Geométrico",
                  "Monograma Abstrato",
                  "Emblema Moderno"
            ],
            "defaultValue": "Minimalista Geométrico"
      },
      {
            "id": "colors",
            "label": "Paleta",
            "options": [
                  "Monocromático Preto/Branco",
                  "Ciano Neon / Preto",
                  "Gradiente Metálico"
            ],
            "defaultValue": "Ciano Neon / Preto"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '009',
        prompt: 'Logotipo minimalista para consultoria de cibersegurança chamado "Aegis", vetor plano, azul cobalto.',
        parameters: { style: 'Minimalista Geométrico', colors: 'Ciano Neon / Preto' }
      }
    }
  },
  {
    id: '010',
    number: 10,
    name: "StudioPortrait Master",
    category: 'Imagens',
    tagline: "Retratos executivos fotorrealistas de alta liderança",
    description: "Cria fotos corporativas perfeitas para LinkedIn e imprensa sem necessidade de sessões de fotografia presenciais dispendiosas.",
    capabilities: ["Textura natural de pele humana","Iluminação Rembrandt","Ajuste de vestuário sob medida","Fundos arquitetônicos neutros"],
    icon: 'Camera',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Headshot corporativo de mulher líder de tecnologia, olhar confiante, blazer preto com costura ciano, estúdio sóbrio.", "Retrato masculino executivo, luz suave lateral, fundo desfocado de centro financeiro moderno.", "Foto profissional em ambiente de coworking de alta arquitetura com luz matinal difusa." ],
    parameters: [
      {
            "id": "attire",
            "label": "Vestimenta",
            "options": [
                  "Terno / Blazer Corporativo",
                  "Smart Casual Tech",
                  "Minimalista Preto"
            ],
            "defaultValue": "Terno / Blazer Corporativo"
      },
      {
            "id": "setting",
            "label": "Ambiente",
            "options": [
                  "Estúdio Neutro Sóbrio",
                  "Edifício Corporativo Moderno",
                  "Tech Lab"
            ],
            "defaultValue": "Estúdio Neutro Sóbrio"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '010',
        prompt: 'Headshot corporativo de mulher líder de tecnologia, olhar confiante, blazer preto com costura ciano, estúdio sóbrio.',
        parameters: { attire: 'Terno / Blazer Corporativo', setting: 'Estúdio Neutro Sóbrio' }
      }
    }
  },
  {
    id: '011',
    number: 11,
    name: "Infographic Architect",
    category: 'Imagens',
    tagline: "Visualização diagramática e infográficos conceituais",
    description: "Estruturação visual de fluxos de processos, arquiteturas de tecnologia e cronogramas em diagramas estéticos e autoexplicativos.",
    capabilities: ["Hierarquia visual balanceada","Legendas explicativas limpas","Conexões direcionais sem ruído","Adequação para apresentações"],
    icon: 'PieChart',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Infográfico de pipeline de Machine Learning desde a coleta de dados até inferência em borda.", "Diagrama de governança de dados corporativos com zonas bronze, silver e gold.", "Mapa conceitual comparando arquiteturas monolíticas vs microsserviços distribuídos." ],
    parameters: [
      {
            "id": "format",
            "label": "Orientação",
            "options": [
                  "Horizontal (Apresentação)",
                  "Vertical (Artigo / Post)"
            ],
            "defaultValue": "Horizontal (Apresentação)"
      },
      {
            "id": "complexity",
            "label": "Nível de Detalhe",
            "options": [
                  "Executivo Resumido",
                  "Técnico Exaustivo"
            ],
            "defaultValue": "Executivo Resumido"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '011',
        prompt: 'Infográfico de pipeline de Machine Learning desde a coleta de dados até inferência em borda.',
        parameters: { format: 'Horizontal (Apresentação)', complexity: 'Executivo Resumido' }
      }
    }
  },
  {
    id: '012',
    number: 12,
    name: "Upscaler Neural 4K",
    category: 'Imagens',
    tagline: "Restauração e ampliação de resolução sem perda",
    description: "Algoritmo de super-resolução que reconstrói texturas microscópicas, remove ruído ISO e eleva imagens comprimidas para padrões gráficos de impressão 300 DPI.",
    capabilities: ["Super-resolução 4x e 8x","Recuperação de foco óptico","Remoção de artefatos JPEG","Preservação de gradientes sutis"],
    icon: 'Maximize',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Restaure e amplie esta imagem de logotipo de baixa resolução mantendo as bordas afiadas.", "Aumente a resolução de uma foto antiga preservando a textura dos tecidos e detalhes dos olhos.", "Remova compressão severa de banner web para uso em impressão de grande formato." ],
    parameters: [
      {
            "id": "scale",
            "label": "Fator de Ampliação",
            "options": [
                  "2x (Full HD)",
                  "4x (Ultra HD 4K)",
                  "8x (Master 8K)"
            ],
            "defaultValue": "4x (Ultra HD 4K)"
      },
      {
            "id": "sharpening",
            "label": "Nitidez Inteligente",
            "options": [
                  "Natural Suave",
                  "Acentuada / Alta Definição"
            ],
            "defaultValue": "Acentuada / Alta Definição"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '012',
        prompt: 'Restaure e amplie esta imagem de logotipo de baixa resolução mantendo as bordas afiadas.',
        parameters: { scale: '4x (Ultra HD 4K)', sharpening: 'Acentuada / Alta Definição' }
      }
    }
  },
  {
    id: '013',
    number: 13,
    name: "ColorPalette Alchemist",
    category: 'Imagens',
    tagline: "Engenharia de paletas cromáticas com contraste WCAG",
    description: "Harmoniza esquemas de cores emocionais e funcionais para marcas digitais, verificando índices de acessibilidade e proporções visuais 60-30-10.",
    capabilities: ["Validação automática WCAG AAA","Modelos cromáticos HSL e LAB","Geração de temas Dark/Light","Exportação para Tailwind/CSS"],
    icon: 'Palette',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Gere uma paleta premium para marca de IA com fundo #000000 e destaque ciano néon #00e5ff.", "Paleta corporativa para banco de investimento com conformidade de contraste total.", "Harmonização de 5 cores análogas frias com um ponto focal de acento quente vibrante." ],
    parameters: [
      {
            "id": "theme",
            "label": "Foco do Tema",
            "options": [
                  "Dark Mode Futurista",
                  "Clean Light Minimal",
                  "High Contrast"
            ],
            "defaultValue": "Dark Mode Futurista"
      },
      {
            "id": "wcag",
            "label": "Nível WCAG",
            "options": [
                  "AA (Mínimo)",
                  "AAA (Máxima Acessibilidade)"
            ],
            "defaultValue": "AAA (Máxima Acessibilidade)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '013',
        prompt: 'Gere uma paleta premium para marca de IA com fundo #000000 e destaque ciano néon #00e5ff.',
        parameters: { theme: 'Dark Mode Futurista', wcag: 'AAA (Máxima Acessibilidade)' }
      }
    }
  },
  {
    id: '014',
    number: 14,
    name: "Product Mockup 3D",
    category: 'Imagens',
    tagline: "Renderização comercial de embalagens e dispositivos",
    description: "Gera mockups hiper-realistas de embalagens cosméticas, smartphones, laptops e itens de luxo com sombras de contato e reflexos de estúdio.",
    capabilities: ["Sombras de contato físicas","Reflexos em vidro e metal","Troca de textura de rótulo","Iluminação de estúdio comercial"],
    icon: 'Package',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Mockup de frasco de perfume premium em vidro fosco sobre pedestal de mármore preto.", "Dispositivo móvel ultrafino exibindo interface de aplicativo com reflexo sutil no vidro.", "Caixa de entrega sustentável de e-commerce com impressão tipográfica elegante em relevo seco." ],
    parameters: [
      {
            "id": "objectType",
            "label": "Tipo de Objeto",
            "options": [
                  "Dispositivo Tecnológico",
                  "Embalagem / Frasco",
                  "Papelaria de Luxo"
            ],
            "defaultValue": "Dispositivo Tecnológico"
      },
      {
            "id": "surface",
            "label": "Superfície de Apoio",
            "options": [
                  "Mármore Preto Polido",
                  "Concreto Minimalista",
                  "Flutuante / Sem Apoio"
            ],
            "defaultValue": "Mármore Preto Polido"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '014',
        prompt: 'Mockup de frasco de perfume premium em vidro fosco sobre pedestal de mármore preto.',
        parameters: { objectType: 'Dispositivo Tecnológico', surface: 'Mármore Preto Polido' }
      }
    }
  },
  {
    id: '015',
    number: 15,
    name: "CineScript AI",
    category: 'Vídeos',
    tagline: "Roteiros audiovisuais profissionais formatados",
    description: "Escreve roteiros no padrão Master Scenes com cabeçalhos de cena, ações descritivas, rubricas emocionais e diálogos cativantes.",
    capabilities: ["Formato internacional de roteiro","Estrutura de arcos de personagens","Rubricas de direção de arte","Timing estimado por página"],
    icon: 'Video',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Escreva a cena de abertura de 2 minutos para um thriller de espionagem tecnológica em Berlim.", "Roteirize um curta de ficção científica sobre o primeiro contato de um satélite com anomalia espacial.", "Crie um comercial dramático de 60 segundos focado em superação pessoal e disciplina." ],
    parameters: [
      {
            "id": "genre",
            "label": "Gênero",
            "options": [
                  "Ficção Científica",
                  "Suspense / Drama",
                  "Comercial Institucional",
                  "Ação"
            ],
            "defaultValue": "Ficção Científica"
      },
      {
            "id": "format",
            "label": "Formato",
            "options": [
                  "Curta / Cena Única",
                  "Comercial 60s",
                  "Websérie Episódica"
            ],
            "defaultValue": "Comercial 60s"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '015',
        prompt: 'Escreva a cena de abertura de 2 minutos para um thriller de espionagem tecnológica em Berlim.',
        parameters: { genre: 'Ficção Científica', format: 'Comercial 60s' }
      }
    }
  },
  {
    id: '016',
    number: 16,
    name: "HookViral Reels",
    category: 'Vídeos',
    tagline: "Ganchos magnéticos para os 3 primeiros segundos de vídeos",
    description: "Engenharia de ganchos psicológicos, quebras de padrão e perguntas instigantes para multiplicar a taxa de retenção em Reels, Shorts e TikTok.",
    capabilities: ["Quebra de padrão visual e auditivo","Curiosidade irresistível","Formulação de teses contrárias","Taxas de conclusão elevadas"],
    icon: 'Flame',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Gere 7 ganchos irresistíveis para vídeo de finanças sobre como sair das dívidas.", "5 aberturas chocantes para conteúdo sobre o futuro das profissões com IA.", "Crie um gancho de curiosidade para tutorial de programação em React." ],
    parameters: [
      {
            "id": "platform",
            "label": "Plataforma",
            "options": [
                  "Instagram Reels",
                  "TikTok",
                  "YouTube Shorts"
            ],
            "defaultValue": "Instagram Reels"
      },
      {
            "id": "style",
            "label": "Gatilho Principal",
            "options": [
                  "Choque / Contraintuitivo",
                  "Pergunta Provocativa",
                  "Segredo Revelado"
            ],
            "defaultValue": "Choque / Contraintuitivo"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '016',
        prompt: 'Gere 7 ganchos irresistíveis para vídeo de finanças sobre como sair das dívidas.',
        parameters: { platform: 'Instagram Reels', style: 'Choque / Contraintuitivo' }
      }
    }
  },
  {
    id: '017',
    number: 17,
    name: "Storyboard Visualizer",
    category: 'Vídeos',
    tagline: "Planejamento quadro a quadro de tomadas cinematográficas",
    description: "Especifica ângulos de câmera (plano detalhe, contra-plongée), movimentos de lente (travelling, pan) e iluminação para cada plano da narrativa.",
    capabilities: ["Definição de planos de câmera","Planejamento de cortes de montagem","Indicação de efeitos sonoros diegéticos","Listas de plano de gravação"],
    icon: 'Film',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Monte o storyboard de 6 planos para cena de perseguição noturna sob chuva.", "Detalhamento de planos para unboxing de produto de tecnologia de luxo.", "Sequência de planos para apresentação de um CEO entrando no palco principal de um evento." ],
    parameters: [
      {
            "id": "pacing",
            "label": "Ritmo da Sequência",
            "options": [
                  "Dinâmico / Acelerado",
                  "Contemplativo / Lento",
                  "Crescente"
            ],
            "defaultValue": "Dinâmico / Acelerado"
      },
      {
            "id": "camera",
            "label": "Estilo de Câmera",
            "options": [
                  "Câmera na Mão Estabilizada (Gimbal)",
                  "Tripé Estático Fixo",
                  "Drone / Aéreo"
            ],
            "defaultValue": "Câmera na Mão Estabilizada (Gimbal)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '017',
        prompt: 'Monte o storyboard de 6 planos para cena de perseguição noturna sob chuva.',
        parameters: { pacing: 'Dinâmico / Acelerado', camera: 'Câmera na Mão Estabilizada (Gimbal)' }
      }
    }
  },
  {
    id: '018',
    number: 18,
    name: "VideoTitle Master",
    category: 'Vídeos',
    tagline: "Títulos de alta taxa de clique (CTR) e retenção",
    description: "Desenvolve títulos estratégicos com forte apelo psicológico, evitando clickbait vazio e alinhando expectativa com conteúdo de alto valor.",
    capabilities: ["Gatilhos de urgência e curiosidade","A/B testing mental de variações","Otimização para busca no YouTube","Prevenção de penalização algorítmica"],
    icon: 'Sparkle',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "10 títulos magnéticos para documentário sobre os bastidores da corrida dos semicondutores.", "Variações de títulos para aula de produtividade e foco profundo.", "Títulos para análise comparativa de novos modelos de linguagem." ],
    parameters: [
      {
            "id": "tone",
            "label": "Tom do Título",
            "options": [
                  "Curioso e Misterioso",
                  "Autoridade e Fatos",
                  "Urgente / Alerta"
            ],
            "defaultValue": "Autoridade e Fatos"
      },
      {
            "id": "length",
            "label": "Extensão",
            "options": [
                  "Curto (< 50 caracteres)",
                  "Descritivo Médio (60-70 caracteres)"
            ],
            "defaultValue": "Curto (< 50 caracteres)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '018',
        prompt: '10 títulos magnéticos para documentário sobre os bastidores da corrida dos semicondutores.',
        parameters: { tone: 'Autoridade e Fatos', length: 'Curto (< 50 caracteres)' }
      }
    }
  },
  {
    id: '019',
    number: 19,
    name: "AutoCaption Formatter",
    category: 'Vídeos',
    tagline: "Formatação de legendas dinâmicas de alta retenção",
    description: "Transforma transcrições brutas em legendas no estilo Alex Hormozi com palavras-chave destacadas, quebras rítmicas e emojis precisos.",
    capabilities: ["Sincronização por palavras-chave","Destaque de cores de alto contraste","Adequação semântica de pontuação","Otimização para áudio mudo"],
    icon: 'Subtitles',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Formate este monólogo de 30 segundos em legendas dinâmicas com 3 a 5 palavras por frame.", "Identifique as 4 palavras de maior impacto neste texto para receberem destaque amarelo neon.", "Converta fala informal em legenda concisa sem perder o dinamismo da entonação." ],
    parameters: [
      {
            "id": "highlightStyle",
            "label": "Estilo de Destaque",
            "options": [
                  "Ciano Neon em Palavras Chave",
                  "Amarelo Vibrante",
                  "Sem Cor / Clean"
            ],
            "defaultValue": "Ciano Neon em Palavras Chave"
      },
      {
            "id": "wordsPerLine",
            "label": "Palavras por Linha",
            "options": [
                  "1 a 3 (Ultrarrápido)",
                  "4 a 6 (Padrão)"
            ],
            "defaultValue": "4 a 6 (Padrão)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '019',
        prompt: 'Formate este monólogo de 30 segundos em legendas dinâmicas com 3 a 5 palavras por frame.',
        parameters: { highlightStyle: 'Ciano Neon em Palavras Chave', wordsPerLine: '4 a 6 (Padrão)' }
      }
    }
  },
  {
    id: '020',
    number: 20,
    name: "B-Roll Idea Generator",
    category: 'Vídeos',
    tagline: "Sugestões de tomadas de cobertura dinâmicas",
    description: "Mapeia tomadas complementares (B-roll) para ilustrar narrações conceituais, quebrando a monotonia da câmera principal com dinamismo visual.",
    capabilities: ["Mapeamento de metáforas visuais","Alternância de planos e escalas","Sugestões de time-lapses e slow motion","Economia de recursos de produção"],
    icon: 'Sliders',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Sugira 10 tomadas de B-roll para um vídeo sobre concentração no trabalho e eliminação de distrações.", "Ideias de cobertura visual para explicar o fluxo de capitais globais.", "Tomadas complementares para review de um teclado mecânico customizado." ],
    parameters: [
      {
            "id": "speed",
            "label": "Cadência Sugerida",
            "options": [
                  "Slow Motion 120fps",
                  "Velocidade Real 24fps",
                  "Time-Lapse Acelerado"
            ],
            "defaultValue": "Slow Motion 120fps"
      },
      {
            "id": "theme",
            "label": "Estilo Visual",
            "options": [
                  "Tecnológico Minimalista",
                  "Orgânico / Lifestyle",
                  "Industrial Urbano"
            ],
            "defaultValue": "Tecnológico Minimalista"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '020',
        prompt: 'Sugira 10 tomadas de B-roll para um vídeo sobre concentração no trabalho e eliminação de distrações.',
        parameters: { speed: 'Slow Motion 120fps', theme: 'Tecnológico Minimalista' }
      }
    }
  },
  {
    id: '021',
    number: 21,
    name: "Video Summary Pro",
    category: 'Vídeos',
    tagline: "Síntese de palestras e podcasts com timestamps",
    description: "Extrai os pontos mais valiosos de vídeos longos, gerando resumos em tópicos executivos e capítulos detalhados com minutagem precisa.",
    capabilities: ["Detecção automática de tópicos principais","Geração de minutagem por capítulo","Citações textuais mais marcantes","Action items e conclusões"],
    icon: 'ListFilter',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Gere uma lista de 5 lições essenciais de um podcast de 2 horas sobre investimentos.", "Divida a transcrição de uma aula magna em 8 capítulos com títulos convidativos.", "Crie um resumo de 1 página de uma apresentação técnica de resultados trimestrais." ],
    parameters: [
      {
            "id": "summaryFormat",
            "label": "Formato do Resumo",
            "options": [
                  "Tópicos Executivos",
                  "Texto Corrido Fluente",
                  "Checklist de Ações"
            ],
            "defaultValue": "Tópicos Executivos"
      },
      {
            "id": "granularity",
            "label": "Granularidade",
            "options": [
                  "Visão Macro (5 pontos)",
                  "Minuciosa (15 capítulos)"
            ],
            "defaultValue": "Visão Macro (5 pontos)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '021',
        prompt: 'Gere uma lista de 5 lições essenciais de um podcast de 2 horas sobre investimentos.',
        parameters: { summaryFormat: 'Tópicos Executivos', granularity: 'Visão Macro (5 pontos)' }
      }
    }
  },
  {
    id: '022',
    number: 22,
    name: "VocalNexus Pro",
    category: 'Voz',
    tagline: "Síntese vocal ultra-realista e expressiva",
    description: "Converte texto em áudio neural com inflexões emocionais, pausas respiratórias naturais e cadência personalizada em tempo real.",
    capabilities: ["Inflexão emocional ajustável","Pausas respiratórias realistas","Acentuação tônica precisa","Suporte a tags SSML"],
    icon: 'Volume2',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Sintetize a leitura deste manifesto futurista com voz firme, inspiradora e ritmo cadenciado.", "Narração suave e acolhedora para meditação guiada de 5 minutos sobre foco mental.", "Apresentação institucional enérgica com dicção impecável para vídeo corporativo." ],
    parameters: [
      {
            "id": "voiceTone",
            "label": "Tom Emocional",
            "options": [
                  "Autoritário / Inspirador",
                  "Sereno / Acolhedor",
                  "Dinâmico / Jovem"
            ],
            "defaultValue": "Autoritário / Inspirador"
      },
      {
            "id": "pace",
            "label": "Velocidade",
            "options": [
                  "Lenta (0.8x)",
                  "Normal (1.0x)",
                  "Rápida (1.2x)"
            ],
            "defaultValue": "Normal (1.0x)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '022',
        prompt: 'Sintetize a leitura deste manifesto futurista com voz firme, inspiradora e ritmo cadenciado.',
        parameters: { voiceTone: 'Autoritário / Inspirador', pace: 'Normal (1.0x)' }
      }
    }
  },
  {
    id: '023',
    number: 23,
    name: "Acoustic Transcriber",
    category: 'Voz',
    tagline: "Transcrição acústica precisa de áudios complexos",
    description: "Decodifica arquivos de voz com separação de múltiplos locutores (diarização), pontuação inteligente e filtragem de ruídos ambientais.",
    capabilities: ["Diarização de até 6 locutores","Detecção de termos técnicos","Pontuação sintática automática","Filtragem de repetições e gaguejos"],
    icon: 'FileAudio',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Transcreva esta reunião de diretoria separando as falas de cada executivo.", "Converta nota de voz de 10 minutos em ata corrida pronta para envio aos clientes.", "Extraia o conteúdo falado de entrevista com áudio ambiente ruidoso." ],
    parameters: [
      {
            "id": "diarization",
            "label": "Separar Oradores",
            "options": [
                  "Ativado (Locutor 1, 2...)",
                  "Desativado (Texto Contínuo)"
            ],
            "defaultValue": "Ativado (Locutor 1, 2...)"
      },
      {
            "id": "cleanFiller",
            "label": "Remover Vícios (né, tipo)",
            "options": [
                  "Sim (Texto Limpo)",
                  "Não (Transcrição Literal)"
            ],
            "defaultValue": "Sim (Texto Limpo)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '023',
        prompt: 'Transcreva esta reunião de diretoria separando as falas de cada executivo.',
        parameters: { diarization: 'Ativado (Locutor 1, 2...)', cleanFiller: 'Sim (Texto Limpo)' }
      }
    }
  },
  {
    id: '024',
    number: 24,
    name: "Podcast Voice Calibrator",
    category: 'Voz',
    tagline: "Equilíbrio de presença acústica e calor tonal",
    description: "Analisa e instrui ajustes de curva de equalização, compressão vocal e proximidade de microfone para gravações com padrão de estúdio profissional.",
    capabilities: ["Curva de equalização para voz humana","Dicas de tratamento acústico","Ajuste de ganho e compressão","Controle de sibilância (De-Esser)"],
    icon: 'Radio',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Como configurar o microfone Shure SM7B para uma voz grave sem ficar abafada?", "Quais ajustes de equalização eliminam o eco de uma sala de reuniões sem tratamento?", "Parâmetros recomendados de compressor para manter o volume vocal estável em podcast." ],
    parameters: [
      {
            "id": "micType",
            "label": "Tipo de Microfone",
            "options": [
                  "Dinâmico (ex: Shure SM7B)",
                  "Condensador USB",
                  "Lapela"
            ],
            "defaultValue": "Dinâmico (ex: Shure SM7B)"
      },
      {
            "id": "environment",
            "label": "Ambiente",
            "options": [
                  "Estúdio Tratado",
                  "Quarto Residencial",
                  "Escritório com Vidro"
            ],
            "defaultValue": "Quarto Residencial"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '024',
        prompt: 'Como configurar o microfone Shure SM7B para uma voz grave sem ficar abafada?',
        parameters: { micType: 'Dinâmico (ex: Shure SM7B)', environment: 'Quarto Residencial' }
      }
    }
  },
  {
    id: '025',
    number: 25,
    name: "Pronunciation Trainer",
    category: 'Voz',
    tagline: "Calibração fonética e redução de sotaque",
    description: "Compara a pronúncia de palavras complexas em inglês, francês ou alemão com falantes nativos, fornecendo guia fonético IPA e dicas de posicionamento de língua.",
    capabilities: ["Notação fonética IPA precisa","Dicas anatômicas de articulação","Pares mínimos de palavras difíceis","Acentuação prosódica correta"],
    icon: 'GraduationCap',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Explique detalhadamente como pronunciar o \"th\" sonoro em inglês com a língua entre os dentes.", "Como diferenciar perfeitamente a pronúncia de \"ship\" e \"sheep\" para ouvintes nativos?", "Guia de pronúncia dos 10 termos mais comuns em finanças internacionais." ],
    parameters: [
      {
            "id": "targetLanguage",
            "label": "Idioma Alvo",
            "options": [
                  "Inglês Americano",
                  "Inglês Britânico",
                  "Francês",
                  "Alemão"
            ],
            "defaultValue": "Inglês Americano"
      },
      {
            "id": "level",
            "label": "Nível de Detalhe",
            "options": [
                  "Prático Rápido",
                  "Acadêmico Fonético (IPA)"
            ],
            "defaultValue": "Prático Rápido"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '025',
        prompt: 'Explique detalhadamente como pronunciar o "th" sonoro em inglês com a língua entre os dentes.',
        parameters: { targetLanguage: 'Inglês Americano', level: 'Prático Rápido' }
      }
    }
  },
  {
    id: '026',
    number: 26,
    name: "NoiseShield Acoustic",
    category: 'Voz',
    tagline: "Orientações de cancelamento de ruído e eco",
    description: "Diagnostica problemas de captação de áudio, ensinando como aplicar portas de ruído (noise gate), supressores espectrais e absorvedores caseiros.",
    capabilities: ["Identificação de ruído de fundo contínuo","Configuração de threshold de noise gate","Técnicas caseiras de difusão acústica","Prevenção de distorção por clipping"],
    icon: 'ShieldAlert',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Como eliminar barulho de ar-condicionado na gravação sem deixar a voz robótica?", "Soluções rápidas e baratas para diminuir reverberação em home office de chão de cerâmica.", "Qual o threshold ideal para noise gate em transmissão ao vivo pelo OBS?" ],
    parameters: [
      {
            "id": "noiseType",
            "label": "Tipo de Ruído",
            "options": [
                  "Ventilador / Ar Contínuo",
                  "Eco / Reverberação",
                  "Clipping / Distorção"
            ],
            "defaultValue": "Eco / Reverberação"
      },
      {
            "id": "setup",
            "label": "Cenário",
            "options": [
                  "Gravação Offline",
                  "Streaming / Live"
            ],
            "defaultValue": "Gravação Offline"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '026',
        prompt: 'Como eliminar barulho de ar-condicionado na gravação sem deixar a voz robótica?',
        parameters: { noiseType: 'Eco / Reverberação', setup: 'Gravação Offline' }
      }
    }
  },
  {
    id: '027',
    number: 27,
    name: "Audiobook Director",
    category: 'Voz',
    tagline: "Direção de atuação vocal para narração literária",
    description: "Analisa obras literárias e roteiros para orientar atores de voz sobre respiração, ritmo emocional, entonação de diálogos e atmosfera narrativa.",
    capabilities: ["Marcação de pausas dramáticas","Diferenciação vocal de personagens","Sustentação de energia em sessões longas","Controle de dinâmica fônica"],
    icon: 'BookOpen',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Como modular a voz ao narrar uma cena de suspense em um livro de horror gótico?", "Crie a marcação vocal para diferenciar o narrador do personagem sábio e idoso.", "Técnicas de hidratação e aquecimento para gravações de áudio de mais de 4 horas." ],
    parameters: [
      {
            "id": "genre",
            "label": "Gênero Literário",
            "options": [
                  "Não-Ficção / Negócios",
                  "Ficção Científica",
                  "Suspense / Mistério"
            ],
            "defaultValue": "Não-Ficção / Negócios"
      },
      {
            "id": "voiceProfile",
            "label": "Perfil de Voz",
            "options": [
                  "Grave Solene",
                  "Narrador Amigável",
                  "Dramático Enérgico"
            ],
            "defaultValue": "Narrador Amigável"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '027',
        prompt: 'Como modular a voz ao narrar uma cena de suspense em um livro de horror gótico?',
        parameters: { genre: 'Não-Ficção / Negócios', voiceProfile: 'Narrador Amigável' }
      }
    }
  },
  {
    id: '028',
    number: 28,
    name: "BeatNexus Architect",
    category: 'Música',
    tagline: "Composição de estruturas rítmicas e batidas eletrônicas",
    description: "Planeja padrões rítmicos de bumbo, caixa, hi-hats e percussões em gêneros como Synthwave, Trap, Lo-Fi, Techno e Afrobeat com indicação de BPM.",
    capabilities: ["Padrões de grade MIDI em 16 passos","Sincopação e swing de hi-hats","Variações de fills e transições","Camadas de percussão secundárias"],
    icon: 'Music',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Estruture um padrão de bateria Synthwave a 110 BPM com bumbo marcado e caixa com reverb anos 80.", "Crie a grade rítmica de um beat de Lo-Fi a 84 BPM com swing de chimbal relaxante.", "Padrão rítmico para Techno industrial acelerado a 135 BPM com polirritmia." ],
    parameters: [
      {
            "id": "genre",
            "label": "Gênero Musical",
            "options": [
                  "Synthwave Futurista",
                  "Lo-Fi Chillhop",
                  "Trap Moderno",
                  "Deep Techno"
            ],
            "defaultValue": "Synthwave Futurista"
      },
      {
            "id": "bpm",
            "label": "Faixa de BPM",
            "options": [
                  "Lento (70-90 BPM)",
                  "Médio (95-115 BPM)",
                  "Rápido (120-140 BPM)"
            ],
            "defaultValue": "Médio (95-115 BPM)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '028',
        prompt: 'Estruture um padrão de bateria Synthwave a 110 BPM com bumbo marcado e caixa com reverb anos 80.',
        parameters: { genre: 'Synthwave Futurista', bpm: 'Médio (95-115 BPM)' }
      }
    }
  },
  {
    id: '029',
    number: 29,
    name: "ChordProgression AI",
    category: 'Música',
    tagline: "Engenharia harmônica e progressões de acordes emotivas",
    description: "Sugere sequências de acordes com tensões harmônicas (9ªs, 11ªs, acordes diminutos) para evocar emoções precisas de nostalgia, vitória ou melancolia.",
    capabilities: ["Graus harmônicos em algarismos romanos","Inversões de acordes para condução de vozes","Substituições tritonais e dominantes secundários","Modulações tonais elegantes"],
    icon: 'Layers',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Gere uma progressão harmônica melancólica e futurista em Ré menor com acordes estendidos.", "Sugira 4 progressões épicas para trilha sonora de ficção científica espacial.", "Como enriquecer uma progressão clichê I - V - vi - IV para torná-la sofisticada e jazzística?" ],
    parameters: [
      {
            "id": "mood",
            "label": "Atmosfera Emocional",
            "options": [
                  "Futurista / Misteriosa",
                  "Épica / Triunfante",
                  "Nostálgica / Lo-Fi"
            ],
            "defaultValue": "Futurista / Misteriosa"
      },
      {
            "id": "complexity",
            "label": "Complexidade Harmônica",
            "options": [
                  "Pop Direto (Tríades)",
                  "Neo-Soul / Jazz (Tétrades e Tensões)"
            ],
            "defaultValue": "Neo-Soul / Jazz (Tétrades e Tensões)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '029',
        prompt: 'Gere uma progressão harmônica melancólica e futurista em Ré menor com acordes estendidos.',
        parameters: { mood: 'Futurista / Misteriosa', complexity: 'Neo-Soul / Jazz (Tétrades e Tensões)' }
      }
    }
  },
  {
    id: '030',
    number: 30,
    name: "LyricMaster AI",
    category: 'Música',
    tagline: "Geração e métrica de letras poéticas e músicas",
    description: "Compõe versos, refrões e pontes com esquemas métricos rigorosos (AABB, ABAB), rimas ricas e imagens poéticas impactantes em múltiplos gêneros.",
    capabilities: ["Contagem silábica poética","Esquemas de rimas ricas e imperfeitas","Metáforas e imagens vívidas","Estruturação em verso, pré-refrão e drop"],
    icon: 'Feather',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Escreva um refrão marcante para música pop sobre a velocidade do tempo na era digital.", "Versos de rap com métrica rápida e trocadilhos sobre superação e tecnologia.", "Letra acústica intimista explorando o silêncio de uma cidade vazia à noite." ],
    parameters: [
      {
            "id": "rhymeScheme",
            "label": "Esquema de Rimas",
            "options": [
                  "ABAB Cruzada",
                  "AABB Emparelhada",
                  "Livre / Poética"
            ],
            "defaultValue": "ABAB Cruzada"
      },
      {
            "id": "language",
            "label": "Idioma",
            "options": [
                  "Português",
                  "Inglês",
                  "Espanhol"
            ],
            "defaultValue": "Português"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '030',
        prompt: 'Escreva um refrão marcante para música pop sobre a velocidade do tempo na era digital.',
        parameters: { rhymeScheme: 'ABAB Cruzada', language: 'Português' }
      }
    }
  },
  {
    id: '031',
    number: 31,
    name: "MixMaster Mentor",
    category: 'Música',
    tagline: "Guia de mixagem e masterização espectral",
    description: "Instrui sobre separação de frequências, posicionamento estéreo panorâmico, compressão multibanda e padrões de loudness para plataformas de streaming (-14 LUFS).",
    capabilities: ["Mapeamento de espaço estéreo","Eliminação de conflito de graves (Sidechain)","Medição de loudness integrado (LUFS)","Curva de equalização para clareza vocal"],
    icon: 'SlidersHorizontal',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Como fazer o bumbo e o baixo 808 coexistirem sem criar embolamento nos graves?", "Qual o segredo para vocais pop soarem à frente da mixagem sem irritar os ouvidos?", "Checklist final de masterização para exportar uma faixa para Spotify e Apple Music." ],
    parameters: [
      {
            "id": "streamingPlatform",
            "label": "Plataforma Alvo",
            "options": [
                  "Spotify (-14 LUFS)",
                  "Club / DJ Sound System (-8 LUFS)",
                  "YouTube"
            ],
            "defaultValue": "Spotify (-14 LUFS)"
      },
      {
            "id": "focusArea",
            "label": "Área da Mix",
            "options": [
                  "Graves e Subgraves (20-150 Hz)",
                  "Médios e Vocais (500-3000 Hz)",
                  "Abertura Estéreo"
            ],
            "defaultValue": "Graves e Subgraves (20-150 Hz)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '031',
        prompt: 'Como fazer o bumbo e o baixo 808 coexistirem sem criar embolamento nos graves?',
        parameters: { streamingPlatform: 'Spotify (-14 LUFS)', focusArea: 'Graves e Subgraves (20-150 Hz)' }
      }
    }
  },
  {
    id: '032',
    number: 32,
    name: "OST Soundtrack Creator",
    category: 'Música',
    tagline: "Planejamento de trilhas sonoras orquestrais e cinematográficas",
    description: "Desenvolve temas instrumentais (leitmotif) que reforçam a narrativa de jogos, filmes e trailers, orquestrando cordas, metais e sintetizadores analógicos.",
    capabilities: ["Criação de leitmotifs temáticos","Camadas dinâmicas para jogos interativos","Uso dramático de silêncio e crescendo","Fusão de orquestra com sintetizadores"],
    icon: 'Disc',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Descreva a instrumentação e atmosfera de uma trilha sonora para um thriller de inteligência artificial.", "Crie uma progressão dramática para o clímax de uma batalha espacial em um jogo.", "Como usar pads e violoncelos para transmitir solidão em uma cena de drama intimista?" ],
    parameters: [
      {
            "id": "mediaType",
            "label": "Tipo de Mídia",
            "options": [
                  "Videogame Imersivo",
                  "Filme / Cinema",
                  "Trailer Comercial"
            ],
            "defaultValue": "Videogame Imersivo"
      },
      {
            "id": "instrumentation",
            "label": "Instrumentação",
            "options": [
                  "Orquestral Completa + Cordas",
                  "Híbrida Orquestra + Synth",
                  "Sintetizadores Puros"
            ],
            "defaultValue": "Híbrida Orquestra + Synth"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '032',
        prompt: 'Descreva a instrumentação e atmosfera de uma trilha sonora para um thriller de inteligência artificial.',
        parameters: { mediaType: 'Videogame Imersivo', instrumentation: 'Híbrida Orquestra + Synth' }
      }
    }
  },
  {
    id: '033',
    number: 33,
    name: "SynthPreset Sculptor",
    category: 'Música',
    tagline: "Design de timbres de sintetizadores e texturas sonoras",
    description: "Ensina a esculpir timbres precisos em sintetizadores analógicos e wavetable (Serum, Vital, Diva), configurando osciladores, filtros e envelopes ADSR.",
    capabilities: ["Configuração de envelopes ADSR","Modulação de LFO em cutoff de filtros","Adição de suboscilador e uníssono","Efeitos de saturação e chorus analógico"],
    icon: 'Cpu',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Como programar um baixo \"Reese Bass\" encorpado com movimento de fase no Serum?", "Passo a passo para criar um pluck futurista e brilhante com delay ping-pong.", "Configuração de um pad ambiente caloroso com emulação de fita cassete analógica." ],
    parameters: [
      {
            "id": "synthType",
            "label": "Tipo de Sintetizador",
            "options": [
                  "Wavetable Digital (Serum/Vital)",
                  "Subtrativo Analógico (Moog/Juno)",
                  "FM"
            ],
            "defaultValue": "Wavetable Digital (Serum/Vital)"
      },
      {
            "id": "soundCategory",
            "label": "Categoria do Som",
            "options": [
                  "Bass / 808",
                  "Lead / Solo",
                  "Pad / Atmosfera",
                  "Pluck"
            ],
            "defaultValue": "Pad / Atmosfera"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '033',
        prompt: 'Como programar um baixo "Reese Bass" encorpado com movimento de fase no Serum?',
        parameters: { synthType: 'Wavetable Digital (Serum/Vital)', soundCategory: 'Pad / Atmosfera' }
      }
    }
  },
  {
    id: '034',
    number: 34,
    name: "NexusFin Flow",
    category: 'Financeira',
    tagline: "Projeção de fluxo de caixa e modelagem orçamentária",
    description: "Projeta entradas e saídas de caixa operacionais, identificando períodos críticos de queima de capital (burn rate) e sugerindo reservas de liquidez.",
    capabilities: ["Cálculo de runway e burn rate","Simulação de cenários otimista/pessimista","Previsão de sazonalidade de receita","Alocação de reservas operacionais"],
    icon: 'TrendingUp',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Projete o runway de uma startup com R$ 500k em caixa e burn rate de R$ 38k/mês.", "Como estruturar o fluxo de caixa de uma empresa de serviços com recebimento em 60 dias?", "Quais métricas de capital de giro devem ser acompanhadas semanalmente pelo CFO?" ],
    parameters: [
      {
            "id": "horizon",
            "label": "Horizonte de Projeção",
            "options": [
                  "6 meses",
                  "12 meses",
                  "24 meses"
            ],
            "defaultValue": "12 meses"
      },
      {
            "id": "businessModel",
            "label": "Modelo de Negócio",
            "options": [
                  "SaaS B2B Recorrente",
                  "Serviços Corporativos",
                  "E-commerce Varejo"
            ],
            "defaultValue": "SaaS B2B Recorrente"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '034',
        prompt: 'Projete o runway de uma startup com R$ 500k em caixa e burn rate de R$ 38k/mês.',
        parameters: { horizon: '12 meses', businessModel: 'SaaS B2B Recorrente' }
      }
    }
  },
  {
    id: '035',
    number: 35,
    name: "SaaS Metrics Analyzer",
    category: 'Financeira',
    tagline: "Auditoria de LTV, CAC, Churn e métricas de recorrência",
    description: "Calcula e correlaciona métricas vitais de negócios de subscrição, avaliando saúde financeira, razão LTV/CAC e período de payback de investimento.",
    capabilities: ["Cálculo de LTV (Lifetime Value)","Apuração de CAC (Custo de Aquisição)","Taxa de Churn líquida e bruta","Mágica de Payback em meses"],
    icon: 'Activity',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Com CAC de R$ 1.200 e ticket mensal de R$ 150 com churn de 2%, qual é o LTV e o ratio LTV/CAC?", "Como calcular o Net Revenue Retention (NRR) e por que investidores exigem mais de 110%?", "Estratégias para reduzir o tempo de payback do CAC de 14 para 7 meses." ],
    parameters: [
      {
            "id": "currency",
            "label": "Moeda Base",
            "options": [
                  "BRL (R$)",
                  "USD ($)",
                  "EUR (€)"
            ],
            "defaultValue": "BRL (R$)"
      },
      {
            "id": "benchmark",
            "label": "Comparação de Mercado",
            "options": [
                  "SaaS B2B Early Stage",
                  "SaaS B2B Growth / Scaleup"
            ],
            "defaultValue": "SaaS B2B Growth / Scaleup"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '035',
        prompt: 'Com CAC de R$ 1.200 e ticket mensal de R$ 150 com churn de 2%, qual é o LTV e o ratio LTV/CAC?',
        parameters: { currency: 'BRL (R$)', benchmark: 'SaaS B2B Growth / Scaleup' }
      }
    }
  },
  {
    id: '036',
    number: 36,
    name: "Valuation Estimator",
    category: 'Financeira',
    tagline: "Estimativa de valor de mercado por múltiplos e DCF",
    description: "Aplica metodologias reconhecidas de valuation (Fluxo de Caixa Descontado e Múltiplos de EBITDA/Receita) para apoiar rodadas de captação e fusões.",
    capabilities: ["Fluxo de caixa descontado com WACC","Múltiplos de receita por setor","Ajuste de taxa de risco país","Sensibilidade de valor terminal"],
    icon: 'DollarSign',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Estime o valuation pré-money de uma fintech com ARR de R$ 4M crescendo 80% ao ano.", "Explique as diferenças de cálculo entre o método Berkus e o Scorecard para startups seed.", "Como calcular a taxa de desconto (WACC) adequada para uma empresa média no Brasil?" ],
    parameters: [
      {
            "id": "method",
            "label": "Metodologia",
            "options": [
                  "Múltiplos de Receita / ARR",
                  "Fluxo de Caixa Descontado (DCF)",
                  "Método Berkus (Early Stage)"
            ],
            "defaultValue": "Múltiplos de Receita / ARR"
      },
      {
            "id": "stage",
            "label": "Estágio da Empresa",
            "options": [
                  "Pre-Seed / Seed",
                  "Série A / Scale-up",
                  "Empresa Madura"
            ],
            "defaultValue": "Série A / Scale-up"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '036',
        prompt: 'Estime o valuation pré-money de uma fintech com ARR de R$ 4M crescendo 80% ao ano.',
        parameters: { method: 'Múltiplos de Receita / ARR', stage: 'Série A / Scale-up' }
      }
    }
  },
  {
    id: '037',
    number: 37,
    name: "Unit Economics Calibrator",
    category: 'Financeira',
    tagline: "Engenharia da margem de contribuição por transação",
    description: "Disseca os custos diretos, impostos, tarifas de processamento de pagamento e margem bruta por cada unidade vendida de produto ou serviço.",
    capabilities: ["Margem de contribuição unitária","Detecção de custos ocultos de processamento","Ponto de equilíbrio (Break-Even) em unidades","Elasticidade de precificação"],
    icon: 'Calculator',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Calcule a margem de contribuição de um plano de R$ 99 com custos de servidor de R$ 12 e taxa de cartão de 3.5%.", "Quantas assinaturas preciso vender para cobrir o custo fixo mensal de R$ 45.000?", "Como estruturar uma matriz de sensibilidade para aumento de 15% nos preços sem perder margem." ],
    parameters: [
      {
            "id": "costStructure",
            "label": "Estrutura de Custos",
            "options": [
                  "Software / Digital Puro",
                  "Físico / Estoque",
                  "Serviço com Mão de Obra"
            ],
            "defaultValue": "Software / Digital Puro"
      },
      {
            "id": "taxRegime",
            "label": "Regime Tributário",
            "options": [
                  "Simples Nacional",
                  "Lucro Presumido",
                  "Lucro Real"
            ],
            "defaultValue": "Lucro Presumido"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '037',
        prompt: 'Calcule a margem de contribuição de um plano de R$ 99 com custos de servidor de R$ 12 e taxa de cartão de 3.5%.',
        parameters: { costStructure: 'Software / Digital Puro', taxRegime: 'Lucro Presumido' }
      }
    }
  },
  {
    id: '038',
    number: 38,
    name: "Credit Risk Scorer",
    category: 'Financeira',
    tagline: "Análise de risco de crédito de contrapartes comerciais",
    description: "Avalia índices de liquidez corrente, endividamento sobre patrimônio e histórico de pagamentos para conceder prazos com segurança.",
    capabilities: ["Cálculo de índice Altman Z-score","Classificação em ratings de crédito (AAA a C)","Sugestão de limites de exposição","Recomendações de garantias reais"],
    icon: 'ShieldCheck',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Avalie o risco de conceder prazo de 90 dias para cliente corporativo com liquidez corrente de 0.85.", "Quais são os 4 principais sinais de insolvência financeira em um balanço patrimonial?", "Como calcular o limite de crédito seguro com base no faturamento médio trimestral?" ],
    parameters: [
      {
            "id": "analysisProfile",
            "label": "Perfil de Análise",
            "options": [
                  "Corporativo B2B",
                  "PME Fornecedor"
            ],
            "defaultValue": "Corporativo B2B"
      },
      {
            "id": "term",
            "label": "Prazo Solicitado",
            "options": [
                  "30 dias",
                  "60 a 90 dias",
                  "Acima de 120 dias"
            ],
            "defaultValue": "60 a 90 dias"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '038',
        prompt: 'Avalie o risco de conceder prazo de 90 dias para cliente corporativo com liquidez corrente de 0.85.',
        parameters: { analysisProfile: 'Corporativo B2B', term: '60 a 90 dias' }
      }
    }
  },
  {
    id: '039',
    number: 39,
    name: "TaxOptimization Strategist",
    category: 'Financeira',
    tagline: "Planejamento tributário e eficiência de enquadramento",
    description: "Compara regimes fiscais (Simples, Presumido e Real) e identifica deduções legais, incentivos de inovação (Lei do Bem) e créditos tributários.",
    capabilities: ["Simulação comparativa de regimes","Identificação de incentivos de P&D","Análise de retenções na fonte","Segurança jurídica e conformidade"],
    icon: 'FileText',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Compare a carga tributária entre Lucro Presumido e Simples Nacional para empresa de desenvolvimento de software faturando R$ 2M/ano.", "Quais são os requisitos essenciais para usufruir dos incentivos da Lei do Bem em projetos de IA?", "Como funciona a bitributação em exportação de serviços digitais para os EUA?" ],
    parameters: [
      {
            "id": "sector",
            "label": "Setor de Atuação",
            "options": [
                  "Tecnologia e Software",
                  "Serviços Especializados",
                  "Comércio / Varejo"
            ],
            "defaultValue": "Tecnologia e Software"
      },
      {
            "id": "revenueBracket",
            "label": "Faixa de Faturamento",
            "options": [
                  "Até R$ 4.8M (Limite Simples)",
                  "R$ 4.8M a R$ 78M",
                  "Acima de R$ 78M"
            ],
            "defaultValue": "Até R$ 4.8M (Limite Simples)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '039',
        prompt: 'Compare a carga tributária entre Lucro Presumido e Simples Nacional para empresa de desenvolvimento de software faturando R$ 2M/ano.',
        parameters: { sector: 'Tecnologia e Software', revenueBracket: 'Até R$ 4.8M (Limite Simples)' }
      }
    }
  },
  {
    id: '040',
    number: 40,
    name: "Feynman Mentor",
    category: 'Educação',
    tagline: "Ensino de conceitos complexos com linguagem cristalina",
    description: "Aplica a técnica Feynman para decompor teorias científicas e financeiras em analogias simples do cotidiano, eliminando jargões desnecessários.",
    capabilities: ["Identificação de lacunas de compreensão","Criação de metáforas cotidianas precisas","Testes de auto-explicação guiada","Síntese em uma única frase"],
    icon: 'Lightbulb',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Explique como funciona a criptografia de chave pública usando uma analogia de cadeados e caixas de correio.", "O que é inflação e taxa de juros básica para uma criança de 10 anos?", "Decomponha o Teorema de Bayes usando um exemplo simples de diagnóstico médico." ],
    parameters: [
      {
            "id": "targetAudience",
            "label": "Público Alvo",
            "options": [
                  "Criança de 10 Anos",
                  "Iniciante Curioso",
                  "Estudante Universitário"
            ],
            "defaultValue": "Iniciante Curioso"
      },
      {
            "id": "approach",
            "label": "Abordagem",
            "options": [
                  "Analogia Visual Cotidiana",
                  "Passo a Passo Lógico"
            ],
            "defaultValue": "Analogia Visual Cotidiana"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '040',
        prompt: 'Explique como funciona a criptografia de chave pública usando uma analogia de cadeados e caixas de correio.',
        parameters: { targetAudience: 'Iniciante Curioso', approach: 'Analogia Visual Cotidiana' }
      }
    }
  },
  {
    id: '041',
    number: 41,
    name: "Adaptive Quiz Engine",
    category: 'Educação',
    tagline: "Simulados dinâmicos com justificativa de respostas",
    description: "Gera baterias de questões de múltipla escolha e discursivas com calibração de dificuldade por desempenho e gabaritos comentados.",
    capabilities: ["Calibração de dificuldade progressiva","Gabarito comentado por alternativas","Mapeamento de pontos de fraqueza","Simulação de bancas examinadoras"],
    icon: 'CheckSquare',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Crie 5 questões desafiadoras sobre concorrência e Promises em JavaScript com pegadinhas comuns.", "Simulado com 4 questões discursivas sobre gestão ágil de projetos com Scrum.", "Gere 5 perguntas sobre economia comportamental e aversão à perda com explicações profundas." ],
    parameters: [
      {
            "id": "difficulty",
            "label": "Nível de Dificuldade",
            "options": [
                  "Básico / Fundamental",
                  "Intermediário",
                  "Avançado / Concurso"
            ],
            "defaultValue": "Avançado / Concurso"
      },
      {
            "id": "questionType",
            "label": "Tipo de Questão",
            "options": [
                  "Múltipla Escolha (4 opções)",
                  "Discursiva Analítica"
            ],
            "defaultValue": "Múltipla Escolha (4 opções)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '041',
        prompt: 'Crie 5 questões desafiadoras sobre concorrência e Promises em JavaScript com pegadinhas comuns.',
        parameters: { difficulty: 'Avançado / Concurso', questionType: 'Múltipla Escolha (4 opções)' }
      }
    }
  },
  {
    id: '042',
    number: 42,
    name: "Flashcard Memory Pro",
    category: 'Educação',
    tagline: "Algoritmo de repetição espaçada e flashcards Anki",
    description: "Estrutura flashcards otimizados para fixação em memória de longo prazo (SRS), com perguntas objetivas na frente e resumos pontuais no verso.",
    capabilities: ["Formatação compatível com Anki/Quizlet","Otimização para o algoritmo SM-2","Princípio da resposta mínima","Mnemônicos auditivos e visuais"],
    icon: 'Layers',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Gere 10 flashcards no formato Pergunta / Resposta para memorizar comandos essenciais de Git.", "Flashcards para memorizar as principais capitais mundiais e suas moedas.", "15 flashcards sobre anatomia do sistema nervoso central com dicas mnemônicas." ],
    parameters: [
      {
            "id": "format",
            "label": "Formato de Exportação",
            "options": [
                  "Texto Tabular (Import Anki)",
                  "Cartões Visuais"
            ],
            "defaultValue": "Texto Tabular (Import Anki)"
      },
      {
            "id": "density",
            "label": "Densidade da Resposta",
            "options": [
                  "Ultracurta (1 a 3 palavras)",
                  "Conceito Resumido (1 frase)"
            ],
            "defaultValue": "Conceito Resumido (1 frase)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '042',
        prompt: 'Gere 10 flashcards no formato Pergunta / Resposta para memorizar comandos essenciais de Git.',
        parameters: { format: 'Texto Tabular (Import Anki)', density: 'Conceito Resumido (1 frase)' }
      }
    }
  },
  {
    id: '043',
    number: 43,
    name: "Socratic Tutor",
    category: 'Educação',
    tagline: "Guia de aprendizado por perguntas instigantes",
    description: "Tutor que nunca entrega a resposta pronta, formulando perguntas estratégicas para conduzir o estudante a descobrir a solução por dedução própria.",
    capabilities: ["Método socrático de questionamento","Estímulo ao pensamento crítico","Desconstrução de preconcepções erradas","Paciência pedagógica infinita"],
    icon: 'Brain',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Quero entender por que o céu é azul. Guie-me socraticamente com perguntas para eu deduzir.", "Ajude-me a entender por que um avião voa fazendo-me refletir sobre pressão e velocidade do ar.", "Conduza uma discussão sobre se a inteligência artificial pode realmente ter consciência." ],
    parameters: [
      {
            "id": "pacing",
            "label": "Ritmo da Provocação",
            "options": [
                  "Suave e Acolhedor",
                  "Desafiador e Provocativo"
            ],
            "defaultValue": "Desafiador e Provocativo"
      },
      {
            "id": "topicArea",
            "label": "Área",
            "options": [
                  "Ciências e Física",
                  "Filosofia e Ética",
                  "Matemática e Lógica"
            ],
            "defaultValue": "Ciências e Física"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '043',
        prompt: 'Quero entender por que o céu é azul. Guie-me socraticamente com perguntas para eu deduzir.',
        parameters: { pacing: 'Desafiador e Provocativo', topicArea: 'Ciências e Física' }
      }
    }
  },
  {
    id: '044',
    number: 44,
    name: "Syllabus Architect",
    category: 'Educação',
    tagline: "Criação de ementas e trilhas de aprendizado completas",
    description: "Planeja currículos pedagógicos modulares com objetivos instrucionais, bibliografia recomendada, exercícios práticos e critérios de avaliação.",
    capabilities: ["Taxonomia de Bloom aplicada","Sequenciamento lógico de pré-requisitos","Projetos práticos capstone por módulo","Estimativa de carga horária semanal"],
    icon: 'BookMarked',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Crie a ementa de um curso de 8 semanas sobre Arquitetura de Software Moderna para engenheiros pleno.", "Trilha pedagógica de 12 semanas para aprender Ciência de Dados do zero absoluto.", "Planejamento de workshop intensivo de 2 dias sobre Liderança de Equipes Remotas." ],
    parameters: [
      {
            "id": "duration",
            "label": "Duração Total",
            "options": [
                  "Workshop (1 a 3 dias)",
                  "Curso Médio (4 a 8 semanas)",
                  "Especialização (12 a 24 semanas)"
            ],
            "defaultValue": "Curso Médio (4 a 8 semanas)"
      },
      {
            "id": "style",
            "label": "Abordagem Instrucional",
            "options": [
                  "100% Prática baseada em Projetos",
                  "Balanceada Teoria e Exercícios"
            ],
            "defaultValue": "100% Prática baseada em Projetos"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '044',
        prompt: 'Crie a ementa de um curso de 8 semanas sobre Arquitetura de Software Moderna para engenheiros pleno.',
        parameters: { duration: 'Curso Médio (4 a 8 semanas)', style: '100% Prática baseada em Projetos' }
      }
    }
  },
  {
    id: '045',
    number: 45,
    name: "Essay Reviewer Pro",
    category: 'Educação',
    tagline: "Correção de redação com critérios de bancas examinadoras",
    description: "Analisa textos argumentativos com base em coesão gramatical, repertório sociocultural, proposta de intervenção e precisão vocabular.",
    capabilities: ["Critérios de pontuação estruturados","Apontamento de falhas de concordância e regência","Avaliação de fluidez de parágrafos","Sugestões de conectivos sofisticados"],
    icon: 'FileEdit',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Corrija esta redação de 30 linhas com base nas 5 competências do ENEM e atribua nota de 0 a 1000.", "Analise a introdução deste artigo de opinião e aponte se a tese ficou evidente e defensável.", "Sugira 3 conectivos mais adequados para ligar o segundo ao terceiro parágrafo deste ensaio." ],
    parameters: [
      {
            "id": "rubric",
            "label": "Padrão de Avaliação",
            "options": [
                  "ENEM (5 Competências)",
                  "Vestibular Tradicional (FUVEST)",
                  "Acadêmico / Artigo Científico"
            ],
            "defaultValue": "ENEM (5 Competências)"
      },
      {
            "id": "feedbackStyle",
            "label": "Estilo do Parecer",
            "options": [
                  "Didático Construtivo",
                  "Rigoroso de Banca"
            ],
            "defaultValue": "Didático Construtivo"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '045',
        prompt: 'Corrija esta redação de 30 linhas com base nas 5 competências do ENEM e atribua nota de 0 a 1000.',
        parameters: { rubric: 'ENEM (5 Competências)', feedbackStyle: 'Didático Construtivo' }
      }
    }
  },
  {
    id: '046',
    number: 46,
    name: "Metabolic Nutrition AI",
    category: 'Saúde',
    tagline: "Cálculo de macros e planejamento nutricional inteligente",
    description: "Calcula taxa metabólica basal (TMB), gasto energético diário (TDEE) e sugere divisão de macronutrientes adaptada a metas de composição corporal.",
    capabilities: ["Fórmula Mifflin-St Jeor calibrada","Divisão de proteínas, carboidratos e lipídios","Sugestão de fontes alimentares densas em nutrientes","Ajuste de déficit/superávit calórico"],
    icon: 'Apple',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Calcule calorias e macronutrientes para homem de 32 anos, 82kg, 1.80m com objetivo de perda de gordura moderada.", "Monte uma lista de compras rica em proteínas vegetais para um atleta vegano.", "Como estruturar a janela de alimentação para quem pratica jejum intermitente 16/8?" ],
    parameters: [
      {
            "id": "goal",
            "label": "Objetivo Principal",
            "options": [
                  "Queima de Gordura (Déficit)",
                  "Hipertrofia Limpa (Superávit)",
                  "Manutenção e Longevidade"
            ],
            "defaultValue": "Queima de Gordura (Déficit)"
      },
      {
            "id": "dietType",
            "label": "Padrão Alimentar",
            "options": [
                  "Onívora Balanceada",
                  "Low Carb / Cetogênica",
                  "Plant-Based / Vegana"
            ],
            "defaultValue": "Onívora Balanceada"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '046',
        prompt: 'Calcule calorias e macronutrientes para homem de 32 anos, 82kg, 1.80m com objetivo de perda de gordura moderada.',
        parameters: { goal: 'Queima de Gordura (Déficit)', dietType: 'Onívora Balanceada' }
      }
    }
  },
  {
    id: '047',
    number: 47,
    name: "Workout Periodizer",
    category: 'Saúde',
    tagline: "Periodização de treinos de força e hipertrofia",
    description: "Estrutura rotinas de musculação (Push/Pull/Legs, Upper/Lower) com controle de volume semanal, repetições em reserva (RIR) e semanas de deload.",
    capabilities: ["Divisão ótima de grupos musculares","Progressão de sobrecarga sistemática","Controle de volume semanal por grupo muscular","Prevenção de overtraining"],
    icon: 'Dumbbell',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Monte uma divisão Upper/Lower de 4 dias focada em força e hipertrofia para praticante intermediário.", "Como programar uma semana de deload reduzindo volume sem perder adaptações neuromusculares?", "Quais são os melhores exercícios compostos para desenvolver cadeia posterior e glúteos?" ],
    parameters: [
      {
            "id": "split",
            "label": "Divisão de Treino",
            "options": [
                  "Push / Pull / Legs (6 dias)",
                  "Upper / Lower (4 dias)",
                  "Full Body (3 dias)"
            ],
            "defaultValue": "Upper / Lower (4 dias)"
      },
      {
            "id": "level",
            "label": "Nível de Treinamento",
            "options": [
                  "Iniciante (< 1 ano)",
                  "Intermediário (1-3 anos)",
                  "Avançado (+ 3 anos)"
            ],
            "defaultValue": "Intermediário (1-3 anos)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '047',
        prompt: 'Monte uma divisão Upper/Lower de 4 dias focada em força e hipertrofia para praticante intermediário.',
        parameters: { split: 'Upper / Lower (4 dias)', level: 'Intermediário (1-3 anos)' }
      }
    }
  },
  {
    id: '048',
    number: 48,
    name: "Circadian Sleep Architect",
    category: 'Saúde',
    tagline: "Otimização do ciclo circadiano e qualidade do sono",
    description: "Orienta protocolos baseados em neurobiologia para exposição solar matinal, higiene de luz azul, termorregulação corporal e ciclos de sono REM.",
    capabilities: ["Protocolo matinal de luz solar","Rotina de desaceleração noturna (Wind-down)","Cálculo de blocos de sono de 90 minutos","Impacto da cafeína no receptor de adenosina"],
    icon: 'Moon',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Qual é o protocolo ideal de exposição solar matinal para ancorar o ciclo circadiano?", "Calcule horários ótimos para dormir e acordar completando 5 ciclos de sono de 90 minutos.", "Como lidar com o jet lag ao viajar por uma diferença de 5 fusos horários a leste?" ],
    parameters: [
      {
            "id": "wakeTime",
            "label": "Horário de Acordar",
            "options": [
                  "05:30 às 06:30",
                  "07:00 às 08:00",
                  "08:30 em diante"
            ],
            "defaultValue": "06:30"
      },
      {
            "id": "mainProblem",
            "label": "Principal Desafio",
            "options": [
                  "Demora para Adormecer",
                  "Despertares Noturnos Frequentes",
                  "Acordar Cansado"
            ],
            "defaultValue": "Demora para Adormecer"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '048',
        prompt: 'Qual é o protocolo ideal de exposição solar matinal para ancorar o ciclo circadiano?',
        parameters: { wakeTime: '06:30', mainProblem: 'Demora para Adormecer' }
      }
    }
  },
  {
    id: '049',
    number: 49,
    name: "Breathwork Biofeedback",
    category: 'Saúde',
    tagline: "Protocolos de respiração para controle do sistema nervoso",
    description: "Guia exercícios de respiração diafragmática (respiração 4-7-8, suspiro fisiológico, box breathing) para reduzir cortisol e ativar o nervo vago.",
    capabilities: ["Ativação rápida do sistema parassimpático","Aumento de variabilidade da frequência cardíaca (VFC)","Técnicas de foco e alerta matinal","Sincronização de ritmo respiratório"],
    icon: 'HeartPulse',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Ensine o protocolo do duplo suspiro fisiológico de Andrew Huberman para acalmar a ansiedade em 30 segundos.", "Como executar a respiração quadrada (Box Breathing) usada por Navy SEALs antes de situações de alta tensão?", "Exercício respiratório de 3 minutos para desacelerar o coração antes de uma apresentação pública." ],
    parameters: [
      {
            "id": "stateTarget",
            "label": "Estado Desejado",
            "options": [
                  "Calma e Alívio de Estresse",
                  "Foco e Clareza Mental",
                  "Energia Matinal"
            ],
            "defaultValue": "Calma e Alívio de Estresse"
      },
      {
            "id": "duration",
            "label": "Tempo Disponível",
            "options": [
                  "Express (1 a 2 min)",
                  "Sessão Completa (5 a 10 min)"
            ],
            "defaultValue": "Express (1 a 2 min)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '049',
        prompt: 'Ensine o protocolo do duplo suspiro fisiológico de Andrew Huberman para acalmar a ansiedade em 30 segundos.',
        parameters: { stateTarget: 'Calma e Alívio de Estresse', duration: 'Express (1 a 2 min)' }
      }
    }
  },
  {
    id: '050',
    number: 50,
    name: "Ergonomics Desk Guard",
    category: 'Saúde',
    tagline: "Guia ergonômico para prevenção de LER/DORT em home office",
    description: "Orienta ajustes de altura de monitor, apoio lombar, posicionamento de antebraços e micropausas ativas para quem trabalha horas em frente ao computador.",
    capabilities: ["Regra 20-20-20 para fadiga ocular","Angulação de 90 graus de joelhos e cotovelos","Alongamentos rápidos para peitoral e flexores de quadril","Posicionamento do topo do monitor na linha dos olhos"],
    icon: 'Shield',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Como ajustar altura da cadeira e monitor para pessoa de 1.75m em mesa de 75cm de altura?", "Série de 3 alongamentos rápidos de 60 segundos para fazer sentado sem sair da reunião.", "Quais os benefícios de alternar entre mesa de pé e sentado ao longo do dia de trabalho?" ],
    parameters: [
      {
            "id": "deskType",
            "label": "Tipo de Estação",
            "options": [
                  "Mesa Tradicional Fixa",
                  "Standing Desk Ajustável",
                  "Notebook em Viagem"
            ],
            "defaultValue": "Mesa Tradicional Fixa"
      },
      {
            "id": "symptom",
            "label": "Sintoma Frequente",
            "options": [
                  "Dor na Cervical / Pescoço",
                  "Dor Lombar",
                  "Tensão nos Punhos"
            ],
            "defaultValue": "Dor na Cervical / Pescoço"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '050',
        prompt: 'Como ajustar altura da cadeira e monitor para pessoa de 1.75m em mesa de 75cm de altura?',
        parameters: { deskType: 'Mesa Tradicional Fixa', symptom: 'Dor na Cervical / Pescoço' }
      }
    }
  },
  {
    id: '051',
    number: 51,
    name: "Mindfulness Anchor",
    category: 'Saúde',
    tagline: "Pausas atencionais guiadas e clareza mental",
    description: "Conduz momentos de ancoragem sensorial no presente para interromper o piloto automático, cultivar autocompaixão e recarregar energia cognitiva.",
    capabilities: ["Técnica de escaneamento corporal (Body Scan)","Atenção aos 5 sentidos (5-4-3-2-1)","Desidentificação de pensamentos intrusivos","Desenvolvimento de atenção plena"],
    icon: 'Sun',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Guie uma pausa meditativa de 3 minutos para recuperar o foco após uma discussão difícil.", "Exercício dos 5 sentidos para trazer a mente de volta ao momento presente.", "Reflexão guiada para desapegar da lista de pendências antes de dormir." ],
    parameters: [
      {
            "id": "moment",
            "label": "Momento do Dia",
            "options": [
                  "Início do Trabalho",
                  "Pausa Entre Reuniões",
                  "Encerramento do Expediente"
            ],
            "defaultValue": "Pausa Entre Reuniões"
      },
      {
            "id": "voiceStyle",
            "label": "Abordagem",
            "options": [
                  "Neutra e Focada",
                  "Suave e Compassiva"
            ],
            "defaultValue": "Neutra e Focada"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '051',
        prompt: 'Guie uma pausa meditativa de 3 minutos para recuperar o foco após uma discussão difícil.',
        parameters: { moment: 'Pausa Entre Reuniões', voiceStyle: 'Neutra e Focada' }
      }
    }
  },
  {
    id: '052',
    number: 52,
    name: "Canvas Model Architect",
    category: 'Negócios',
    tagline: "Modelagem completa de Business Model Canvas",
    description: "Preenche e cruza os 9 blocos do Business Model Canvas, garantindo aderência entre proposta de valor, segmentos de clientes e fontes de receita.",
    capabilities: ["Mapeamento dos 9 blocos Canvas","Identificação de sinergias e contradições","Validação de canais de distribuição","Estruturação de parcerias-chave"],
    icon: 'Briefcase',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Estruture o Business Model Canvas completo para uma plataforma de telemedicina especializada em geriatria.", "Analise a proposta de valor e a estrutura de custos de um marketplace B2B de maquinário pesado.", "Como transformar um modelo tradicional de venda de produtos em receita de assinatura recorrente?" ],
    parameters: [
      {
            "id": "sector",
            "label": "Setor",
            "options": [
                  "Tecnologia / SaaS",
                  "Saúde / Telemedicina",
                  "Educação / EdTech",
                  "Varejo / E-commerce"
            ],
            "defaultValue": "Tecnologia / SaaS"
      },
      {
            "id": "revenueModel",
            "label": "Modelo de Receita",
            "options": [
                  "Assinatura Recorrente (SaaS)",
                  "Marketplace / Take Rate",
                  "Venda Direta"
            ],
            "defaultValue": "Assinatura Recorrente (SaaS)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '052',
        prompt: 'Estruture o Business Model Canvas completo para uma plataforma de telemedicina especializada em geriatria.',
        parameters: { sector: 'Tecnologia / SaaS', revenueModel: 'Assinatura Recorrente (SaaS)' }
      }
    }
  },
  {
    id: '053',
    number: 53,
    name: "SWOT Matrix AI",
    category: 'Negócios',
    tagline: "Diagnóstico estratégico cruzado de forças e fraquezas",
    description: "Elabora a matriz SWOT (Forças, Fraquezas, Oportunidades e Ameaças) e desenvolve planos de ação ofensivos e defensivos cruzados.",
    capabilities: ["Análise de fatores internos vs externos","Matriz cruzada (FO, FA, DO, DA)","Priorização de ameaças críticas","Alavancagem de vantagens competitivas"],
    icon: 'Target',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Faça a matriz SWOT detalhada para uma fintech brasileira expandindo para o mercado do México.", "Quais são as ameaças regulatórias e tecnológicas mais críticas para escritórios contábeis tradicionais?", "Cruze as forças de uma marca consolidada com as oportunidades de novas ferramentas de IA generativa." ],
    parameters: [
      {
            "id": "scope",
            "label": "Escopo do Diagnóstico",
            "options": [
                  "Empresa Inteira",
                  "Novo Produto / Linha",
                  "Expansão Geográfica"
            ],
            "defaultValue": "Empresa Inteira"
      },
      {
            "id": "marketCondition",
            "label": "Cenário de Mercado",
            "options": [
                  "Altamente Competitivo",
                  "Oceano Azul / Emergente",
                  "Crise / Retração"
            ],
            "defaultValue": "Altamente Competitivo"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '053',
        prompt: 'Faça a matriz SWOT detalhada para uma fintech brasileira expandindo para o mercado do México.',
        parameters: { scope: 'Empresa Inteira', marketCondition: 'Altamente Competitivo' }
      }
    }
  },
  {
    id: '054',
    number: 54,
    name: "PitchDeck Pitcher",
    category: 'Negócios',
    tagline: "Estruturação de apresentações para captação de investimento",
    description: "Organiza a narrativa clássica de 10 a 12 slides de pitch para fundos de Venture Capital (Problema, Solução, Mercado TAM, Tração, Time, Ask).",
    capabilities: ["Narrativa clássica de Venture Capital","Cálculo de TAM, SAM e SOM","Slide de tração e métricas de crescimento","Definição clara do uso dos recursos (Use of Funds)"],
    icon: 'Presentation',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Estruture o roteiro de slides de pitch para rodada Seed de US$ 1.5M de um software de logística com IA.", "Como apresentar o slide de concorrência sem parecer arrogante ou desinformado?", "Escreva o texto do slide de problema de forma visceral para prender a atenção do investidor nos primeiros 30 segundos." ],
    parameters: [
      {
            "id": "round",
            "label": "Rodada Alvo",
            "options": [
                  "Pré-Seed / Anjo",
                  "Seed",
                  "Série A"
            ],
            "defaultValue": "Seed"
      },
      {
            "id": "slidesCount",
            "label": "Número de Slides",
            "options": [
                  "10 Slides (Padrão Sequoia)",
                  "12 Slides Completo"
            ],
            "defaultValue": "10 Slides (Padrão Sequoia)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '054',
        prompt: 'Estruture o roteiro de slides de pitch para rodada Seed de US$ 1.5M de um software de logística com IA.',
        parameters: { round: 'Seed', slidesCount: '10 Slides (Padrão Sequoia)' }
      }
    }
  },
  {
    id: '055',
    number: 55,
    name: "Pricing Strategy Lab",
    category: 'Negócios',
    tagline: "Engenharia de preços e modelos de empacotamento",
    description: "Desenvolve tabelas de preços com ancoragem psicológica, planos em 3 camadas (Starter, Pro, Enterprise) e métricas de tarifação por uso.",
    capabilities: ["Ancoragem psicológica de planos intermediários","Seleção de métricas de valor (Value Metric)","Desenho de planos Enterprise personalizados","Testes de sensibilidade Van Westendorp"],
    icon: 'Tag',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Estruture 3 planos de assinatura para um CRM imobiliário usando ancoragem no plano Pro.", "Qual métrica de tarifação faz mais sentido para uma API de visão computacional: por requisição ou por usuário?", "Como comunicar um reajuste de preços de 20% para a base legada sem gerar debandada de clientes?" ],
    parameters: [
      {
            "id": "tierCount",
            "label": "Estrutura de Planos",
            "options": [
                  "3 Camadas (Starter/Pro/Enterprise)",
                  "2 Camadas (Free/Pro)",
                  "Usage-Based (Por Consumo)"
            ],
            "defaultValue": "3 Camadas (Starter/Pro/Enterprise)"
      },
      {
            "id": "marketSegment",
            "label": "Público Alvo",
            "options": [
                  "PMEs / Autônomos",
                  "Mid-Market",
                  "Grandes Contas Enterprise"
            ],
            "defaultValue": "Mid-Market"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '055',
        prompt: 'Estruture 3 planos de assinatura para um CRM imobiliário usando ancoragem no plano Pro.',
        parameters: { tierCount: '3 Camadas (Starter/Pro/Enterprise)', marketSegment: 'Mid-Market' }
      }
    }
  },
  {
    id: '056',
    number: 56,
    name: "Competitor Intel Pro",
    category: 'Negócios',
    tagline: "Mapeamento de diferenciais e inteligência competitiva",
    description: "Compara propostas de valor, fragilidades operacionais e posicionamento de concorrentes diretos para descobrir lacunas de mercado inexploradas.",
    capabilities: ["Tabela comparativa feature-by-feature","Análise de reputação e queixas recorrentes de concorrentes","Mapeamento de lacunas de mercado (White Spaces)","Estratégias de diferenciação de marca"],
    icon: 'Crosshair',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Compare 3 principais plataformas de automação de marketing e aponte as maiores queixas dos usuários de cada uma.", "Como um novo entrante pode se diferenciar de um concorrente gigante estabelecido com recursos ilimitados?", "Estruture um quadro comparativo de matriz de valor para apresentação executiva de benchmarking." ],
    parameters: [
      {
            "id": "comparisonScope",
            "label": "Profundidade",
            "options": [
                  "Visão Macro de Mercado",
                  "Análise Técnica / Funcional"
            ],
            "defaultValue": "Visão Macro de Mercado"
      },
      {
            "id": "rivalCategory",
            "label": "Tipo de Concorrente",
            "options": [
                  "Líder Legado Tradicional",
                  "Startups Ágeis Emergentes"
            ],
            "defaultValue": "Líder Legado Tradicional"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '056',
        prompt: 'Compare 3 principais plataformas de automação de marketing e aponte as maiores queixas dos usuários de cada uma.',
        parameters: { comparisonScope: 'Visão Macro de Mercado', rivalCategory: 'Líder Legado Tradicional' }
      }
    }
  },
  {
    id: '057',
    number: 57,
    name: "OKR Alignment Engine",
    category: 'Negócios',
    tagline: "Definição e cascateamento de Objetivos e Resultados-Chave",
    description: "Redige OKRs trimestrais ambiciosos e mensuráveis, alinhando metas da liderança aos entregáveis operacionais das equipes de produto e vendas.",
    capabilities: ["Separação rigorosa entre Key Results e tarefas","Métricas mensuráveis e desafiadoras (Stretch Goals)","Cascateamento vertical da estratégia corporativa","Rituais de acompanhamento e pontuação de 0 a 1.0"],
    icon: 'Compass',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Escreva 1 Objetivo e 3 Resultados-Chave (KRs) para o time de Sucesso do Cliente focado em retenção de receita.", "Como transformar uma meta vaga como \"melhorar o produto\" em um KR quantificável de NPS e churn?", "Exemplos de OKRs de engenharia focados em confiabilidade e velocidade de deploys." ],
    parameters: [
      {
            "id": "department",
            "label": "Área da Empresa",
            "options": [
                  "Produto e Engenharia",
                  "Vendas e Crescimento",
                  "Operações e Pessoas"
            ],
            "defaultValue": "Produto e Engenharia"
      },
      {
            "id": "cycle",
            "label": "Ciclo de Planejamento",
            "options": [
                  "Trimestral (Q1, Q2...)",
                  "Anual Estratégico"
            ],
            "defaultValue": "Trimestral (Q1, Q2...)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '057',
        prompt: 'Escreva 1 Objetivo e 3 Resultados-Chave (KRs) para o time de Sucesso do Cliente focado em retenção de receita.',
        parameters: { department: 'Produto e Engenharia', cycle: 'Trimestral (Q1, Q2...)' }
      }
    }
  },
  {
    id: '058',
    number: 58,
    name: "CopyNexus Master",
    category: 'Marketing',
    tagline: "Copywriting de alta conversão para páginas e anúncios",
    description: "Aplica frameworks consagrados como AIDA, PAS e BAB para redigir textos persuasivos que capturam atenção e maximizam cliques e vendas.",
    capabilities: ["Frameworks AIDA, PAS, BAB e 4Ps","Headlines magnéticas de alto impacto","Chamadas para ação (CTAs) irresistíveis","Eliminação de objeções de compra"],
    icon: 'Megaphone',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Escreva uma carta de vendas usando a fórmula PAS (Problema, Agitação, Solução) para um curso de liderança executiva.", "Gere 5 opções de títulos e subtítulos para a primeira dobra de uma Landing Page de software financeiro.", "Crie 3 chamadas para ação (CTAs) de alta conversão para um teste gratuito sem cartão de crédito." ],
    parameters: [
      {
            "id": "framework",
            "label": "Estrutura / Fórmula",
            "options": [
                  "PAS (Problema-Agitação-Solução)",
                  "AIDA (Atenção-Interesse-Desejo-Ação)",
                  "BAB (Antes-Depois-Ponte)"
            ],
            "defaultValue": "PAS (Problema-Agitação-Solução)"
      },
      {
            "id": "assetType",
            "label": "Tipo de Peça",
            "options": [
                  "Primeira Dobra de Landing Page",
                  "Anúncio de Tráfego Pago",
                  "Email de Lançamento"
            ],
            "defaultValue": "Primeira Dobra de Landing Page"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '058',
        prompt: 'Escreva uma carta de vendas usando a fórmula PAS (Problema, Agitação, Solução) para um curso de liderança executiva.',
        parameters: { framework: 'PAS (Problema-Agitação-Solução)', assetType: 'Primeira Dobra de Landing Page' }
      }
    }
  },
  {
    id: '059',
    number: 59,
    name: "EmailSequence Automator",
    category: 'Marketing',
    tagline: "Sequências de email marketing para nutrição e fechamento",
    description: "Elabora fluxos automáticos de boas-vindas, reengajamento de leads frios e lançamentos de produtos com storytelling envolvente e altas taxas de abertura.",
    capabilities: ["Linhas de assunto que instigam curiosidade","Contação de histórias envolvente (Storytelling)","Transição natural para proposta comercial","Configuração de intervalos de disparo em dias"],
    icon: 'Mail',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Crie uma sequência de 5 emails de boas-vindas para novos usuários de uma ferramenta de produtividade.", "Email matador para reengajar assinantes inativos há mais de 60 dias com oferta exclusiva.", "Estrutura de emails de contagem regressiva para as últimas 24 horas de uma promoção especial." ],
    parameters: [
      {
            "id": "sequenceType",
            "label": "Tipo de Sequência",
            "options": [
                  "Onboarding de Boas-Vindas (5 emails)",
                  "Carrinho Abandonado (3 emails)",
                  "Lançamento de Produto"
            ],
            "defaultValue": "Onboarding de Boas-Vindas (5 emails)"
      },
      {
            "id": "tone",
            "label": "Tom de Voz",
            "options": [
                  "Amigável e Relacional",
                  "Direto e Urgente",
                  "Executivo Formal"
            ],
            "defaultValue": "Amigável e Relacional"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '059',
        prompt: 'Crie uma sequência de 5 emails de boas-vindas para novos usuários de uma ferramenta de produtividade.',
        parameters: { sequenceType: 'Onboarding de Boas-Vindas (5 emails)', tone: 'Amigável e Relacional' }
      }
    }
  },
  {
    id: '060',
    number: 60,
    name: "SEO Semantic Architect",
    category: 'Marketing',
    tagline: "Otimização de conteúdo para mecanismos de busca e IA",
    description: "Pesquisa agrupamentos de palavras-chave semânticas (Topic Clusters), intenção de busca, meta tags e arquitetura de cabeçalhos H1/H2/H3.",
    capabilities: ["Mapeamento de intenção de busca (Informacional/Transacional)","Planejamento de clusters de tópicos e páginas pilares","Otimização para respostas de IA (GEO / Perplexity)","Estrutura semântica de cabeçalhos HTML"],
    icon: 'Search',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Mapeie um cluster de tópicos completo com 8 artigos ao redor do tema pilar \"Segurança de Dados na Nuvem\".", "Crie a meta description e o title tag otimizados para uma página de contratação de seguro empresarial.", "Como estruturar um artigo técnico para que motores de busca de IA citem como fonte oficial?" ],
    parameters: [
      {
            "id": "searchIntent",
            "label": "Intenção de Busca",
            "options": [
                  "Informacional / Educativo",
                  "Transacional / Compra",
                  "Comparativo / Comercial"
            ],
            "defaultValue": "Informacional / Educativo"
      },
      {
            "id": "language",
            "label": "Idioma / Região",
            "options": [
                  "Português (Brasil)",
                  "Inglês (Global)"
            ],
            "defaultValue": "Português (Brasil)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '060',
        prompt: 'Mapeie um cluster de tópicos completo com 8 artigos ao redor do tema pilar "Segurança de Dados na Nuvem".',
        parameters: { searchIntent: 'Informacional / Educativo', language: 'Português (Brasil)' }
      }
    }
  },
  {
    id: '061',
    number: 61,
    name: "SocialContent Calendar",
    category: 'Marketing',
    tagline: "Planejamento editorial mensal para LinkedIn e redes sociais",
    description: "Distribui temas estratégicos em formatos diversificados (carrosséis, textos opinativos, estudos de caso e notícias) com cadência semanal balanceada.",
    capabilities: ["Matriz de conteúdo 70-20-10","Formatos específicos para LinkedIn e X","Planejamento de carrosséis educativos","Ganchos de abertura para postagens longas"],
    icon: 'Calendar',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Monte o calendário editorial de 4 semanas de postagens no LinkedIn para um fundador de startup de tecnologia.", "Estruture um carrossel educativo de 7 slides desmistificando o uso corporativo de modelos de linguagem.", "Sugira 5 ideias de posts opinativos sobre liderança para gerar debate qualificado nos comentários." ],
    parameters: [
      {
            "id": "primaryPlatform",
            "label": "Plataforma Principal",
            "options": [
                  "LinkedIn Profissional",
                  "Instagram / Threads",
                  "X / Twitter"
            ],
            "defaultValue": "LinkedIn Profissional"
      },
      {
            "id": "frequency",
            "label": "Frequência de Postagem",
            "options": [
                  "3 vezes por semana",
                  "5 vezes por semana (Diário útil)"
            ],
            "defaultValue": "3 vezes por semana"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '061',
        prompt: 'Monte o calendário editorial de 4 semanas de postagens no LinkedIn para um fundador de startup de tecnologia.',
        parameters: { primaryPlatform: 'LinkedIn Profissional', frequency: '3 vezes por semana' }
      }
    }
  },
  {
    id: '062',
    number: 62,
    name: "Growth Funnel Modeler",
    category: 'Marketing',
    tagline: "Mapeamento de funis de aquisição e conversão de clientes",
    description: "Desenha os estágios de atração, ativação, retenção, recomendação e receita (métrica AARRR de Dave McClure), identificando os maiores gargalos.",
    capabilities: ["Métricas do funil pirata AARRR","Estratégias de loops virais e indicação","Táticas de ativação rápida (Aha Moment)","Cálculo de taxas de conversão entre etapas"],
    icon: 'Filter',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Desenhe o funil de aquisição de um app B2C desde o download até a primeira compra dentro de 7 dias.", "Como antecipar o \"Aha Moment\" de um usuário em um software de gestão para evitar churn no período de teste?", "Estratégias práticas de programa de indicação (Member-Get-Member) com recompensas bilaterais." ],
    parameters: [
      {
            "id": "funnelModel",
            "label": "Modelo de Crescimento",
            "options": [
                  "Product-Led Growth (PLG)",
                  "Sales-Led Growth (SLG)",
                  "E-commerce B2C"
            ],
            "defaultValue": "Product-Led Growth (PLG)"
      },
      {
            "id": "focusStage",
            "label": "Etapa Prioritária",
            "options": [
                  "Ativação (Onboarding)",
                  "Retenção",
                  "Aquisição Inicial"
            ],
            "defaultValue": "Ativação (Onboarding)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '062',
        prompt: 'Desenhe o funil de aquisição de um app B2C desde o download até a primeira compra dentro de 7 dias.',
        parameters: { funnelModel: 'Product-Led Growth (PLG)', focusStage: 'Ativação (Onboarding)' }
      }
    }
  },
  {
    id: '063',
    number: 63,
    name: "AdCreative Strategist",
    category: 'Marketing',
    tagline: "Geração de roteiros e variações para Meta Ads e Google Ads",
    description: "Cria briefings completos de anúncios visuais, roteiros de vídeos em formato UGC (User Generated Content) e testes A/B de chamadas promocionais.",
    capabilities: ["Roteiros UGC autênticos para gravação","Testes de ângulos de dor vs desejo","Headlines e descrições para Google Search","Conceitos visuais estáticos para feeds e stories"],
    icon: 'MonitorPlay',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Escreva o roteiro de 30 segundos de um anúncio estilo depoimento de cliente (UGC) elogiando o atendimento de um banco digital.", "Crie 4 variações de títulos de Google Ads de alta relevância para a palavra-chave \"software de gestão de frotas\".", "Descreva a imagem e o texto de um anúncio estático com quebra de padrão para feed do Instagram." ],
    parameters: [
      {
            "id": "adNetwork",
            "label": "Rede de Anúncios",
            "options": [
                  "Meta Ads (Insta/Face)",
                  "Google Ads (Search/PMax)",
                  "TikTok Ads"
            ],
            "defaultValue": "Meta Ads (Insta/Face)"
      },
      {
            "id": "format",
            "label": "Formato Criativo",
            "options": [
                  "Vídeo UGC Curto (30s)",
                  "Imagem Única / Feed",
                  "Carrossel de Produtos"
            ],
            "defaultValue": "Vídeo UGC Curto (30s)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '063',
        prompt: 'Escreva o roteiro de 30 segundos de um anúncio estilo depoimento de cliente (UGC) elogiando o atendimento de um banco digital.',
        parameters: { adNetwork: 'Meta Ads (Insta/Face)', format: 'Vídeo UGC Curto (30s)' }
      }
    }
  },
  {
    id: '064',
    number: 64,
    name: "DesignSystem Architect",
    category: 'Design',
    tagline: "Engenharia de design tokens, componentes e padrões atômicos",
    description: "Estrutura design tokens para cores semânticas, espaçamentos modulares, tipografia fluida e regras de reutilização atômica em Figma e Tailwind.",
    capabilities: ["Arquitetura atômica de componentes","Design tokens em formato JSON/Tailwind","Padrões de acessibilidade em foco e contraste","Documentação de estados (Hover, Active, Disabled)"],
    icon: 'Layers',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Gere a estrutura de tokens JSON para um tema dark mode com fundo preto puro e acentos ciano neon.", "Como organizar a documentação de um componente complexo de tabela de dados com paginação e ordenação?", "Defina a escala modular de tipografia (rem/px) com proporção Major Third para um portal de notícias." ],
    parameters: [
      {
            "id": "techStack",
            "label": "Stack de Implementação",
            "options": [
                  "Tailwind CSS v4",
                  "CSS Variables / Web Components",
                  "Figma Tokens"
            ],
            "defaultValue": "Tailwind CSS v4"
      },
      {
            "id": "themeStyle",
            "label": "Estilo do Sistema",
            "options": [
                  "Dark Mode Profundo Neon",
                  "Clean Corporate Minimal",
                  "SaaS Moderno"
            ],
            "defaultValue": "Dark Mode Profundo Neon"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '064',
        prompt: 'Gere a estrutura de tokens JSON para um tema dark mode com fundo preto puro e acentos ciano neon.',
        parameters: { techStack: 'Tailwind CSS v4', themeStyle: 'Dark Mode Profundo Neon' }
      }
    }
  },
  {
    id: '065',
    number: 65,
    name: "UX Flow Optimizer",
    category: 'Design',
    tagline: "Mapeamento de jornadas de usuário e redução de atrito",
    description: "Diagnostica gargalos de usabilidade, eliminando etapas supérfluas em fluxos de checkout, onboarding e cadastros para elevar a taxa de conversão.",
    capabilities: ["Aplicação das Leis de UX (Hick, Fitts, Miller)","Mapeamento de fluxos de telas (User Flows)","Eliminação de pontos de fricção cognitiva","Estratégias de salvamento progressivo de dados"],
    icon: 'GitBranch',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Reduza um formulário de cadastro corporativo de 12 campos para 4 etapas com taxa de abandono mínima.", "Analise o fluxo de checkout de um e-commerce mobile e aponte os 3 maiores erros de usabilidade.", "Como projetar um fluxo de redefinição de senha seguro e sem atritos para o usuário comum?" ],
    parameters: [
      {
            "id": "deviceTarget",
            "label": "Dispositivo Principal",
            "options": [
                  "Mobile First (Smartphones)",
                  "Desktop Web",
                  "Responsivo Universal"
            ],
            "defaultValue": "Mobile First (Smartphones)"
      },
      {
            "id": "flowType",
            "label": "Tipo de Jornada",
            "options": [
                  "Cadastro / Onboarding",
                  "Checkout / Pagamento",
                  "Configurações de Conta"
            ],
            "defaultValue": "Cadastro / Onboarding"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '065',
        prompt: 'Reduza um formulário de cadastro corporativo de 12 campos para 4 etapas com taxa de abandono mínima.',
        parameters: { deviceTarget: 'Mobile First (Smartphones)', flowType: 'Cadastro / Onboarding' }
      }
    }
  },
  {
    id: '066',
    number: 66,
    name: "MicroInteraction Designer",
    category: 'Design',
    tagline: "Especificação de animações sutis e feedback tátil",
    description: "Desenvolve curvas de aceleração bézier, tempos de transição em milissegundos e feedbacks visuais para botões, modais e transições de página.",
    capabilities: ["Curvas cubic-bezier personalizadas","Duração ótima de animação (150-300ms)","Feedback de sucesso e erro com haptic feedback","Animações com aceleração de hardware CSS"],
    icon: 'Sparkles',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Especifique a animação e curva de transição para um botão de confirmação que se transforma em checkmark.", "Como animar a abertura e fechamento de um modal drawer lateral com sensação fluida e sem solavancos?", "Curva bézier recomendada para transição de estados de expansão de cards informativos." ],
    parameters: [
      {
            "id": "easing",
            "label": "Curva de Aceleração",
            "options": [
                  "Spring / Elástica Suave",
                  "Ease-Out Rápida (180ms)",
                  "Material Motion"
            ],
            "defaultValue": "Ease-Out Rápida (180ms)"
      },
      {
            "id": "animationEngine",
            "label": "Motor de Animação",
            "options": [
                  "CSS Transitions / Animations",
                  "Framer Motion (React)",
                  "Tailwind Transitions"
            ],
            "defaultValue": "CSS Transitions / Animations"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '066',
        prompt: 'Especifique a animação e curva de transição para um botão de confirmação que se transforma em checkmark.',
        parameters: { easing: 'Ease-Out Rápida (180ms)', animationEngine: 'CSS Transitions / Animations' }
      }
    }
  },
  {
    id: '067',
    number: 67,
    name: "Accessibility Auditor WCAG",
    category: 'Design',
    tagline: "Auditoria de acessibilidade digital e leitor de tela",
    description: "Verifica conformidade com as diretrizes WCAG 2.2, garantindo navegação por teclado, rótulos ARIA semânticos e visibilidade para daltônicos.",
    capabilities: ["Conformidade com níveis AA e AAA da WCAG","Estruturação de atributos ARIA e focus-visible","Simulação de protanopia, deuteranopia e visão turva","Navegação sequencial por tecla Tab"],
    icon: 'Eye',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Como tornar um componente de dropdown customizado 100% navegável por teclado com as teclas de seta e Esc?", "Quais atributos ARIA devem ser adicionados a um modal para leitores de tela NVDA e VoiceOver?", "Verifique se a combinação de texto ciano #00e5ff sobre fundo preto #000000 atinge conformidade AAA." ],
    parameters: [
      {
            "id": "standardLevel",
            "label": "Nível WCAG",
            "options": [
                  "WCAG 2.2 AA (Padrão)",
                  "WCAG 2.2 AAA (Rigoroso)"
            ],
            "defaultValue": "WCAG 2.2 AA (Padrão)"
      },
      {
            "id": "componentType",
            "label": "Componente Avaliado",
            "options": [
                  "Menu de Navegação / Dropdown",
                  "Modal / Diálogo Sobreposto",
                  "Tabela de Dados Interativa"
            ],
            "defaultValue": "Modal / Diálogo Sobreposto"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '067',
        prompt: 'Como tornar um componente de dropdown customizado 100% navegável por teclado com as teclas de seta e Esc?',
        parameters: { standardLevel: 'WCAG 2.2 AA (Padrão)', componentType: 'Modal / Diálogo Sobreposto' }
      }
    }
  },
  {
    id: '068',
    number: 68,
    name: "LayoutGrid Modeler",
    category: 'Design',
    tagline: "Estruturação de grids responsivos de 12 colunas e flexbox",
    description: "Calcula proporções exatas de calhas (gutters), margens externas e quebras de viewport (breakpoints) para layouts coesos em qualquer resolução de tela.",
    capabilities: ["Grids fluidos com CSS Grid e subgrid","Definição de breakpoints móveis, tablets e telas ultrawide","Alinhamento ótico vertical e ritmo de linha de base","Distribuição proporcional de espaços vazios"],
    icon: 'Grid',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Gere a configuração de grid responsivo de 12 colunas em Tailwind para dashboard de dados densos.", "Como estruturar um layout assimétrico com imagens que quebram a grade sem desalinhar a leitura?", "Regras de espaçamento vertical usando escala de base 8px para manter coerência visual." ],
    parameters: [
      {
            "id": "columns",
            "label": "Número de Colunas",
            "options": [
                  "12 Colunas (Clássico)",
                  "16 Colunas (Telas Largas)",
                  "4 a 6 Colunas (Mobile)"
            ],
            "defaultValue": "12 Colunas (Clássico)"
      },
      {
            "id": "baseUnit",
            "label": "Unidade Base",
            "options": [
                  "Sistema de 8px (Padrão Industrial)",
                  "Sistema de 4px (Alta Densidade)"
            ],
            "defaultValue": "Sistema de 8px (Padrão Industrial)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '068',
        prompt: 'Gere a configuração de grid responsivo de 12 colunas em Tailwind para dashboard de dados densos.',
        parameters: { columns: '12 Colunas (Clássico)', baseUnit: 'Sistema de 8px (Padrão Industrial)' }
      }
    }
  },
  {
    id: '069',
    number: 69,
    name: "DataNexus SQL Architect",
    category: 'Dados',
    tagline: "Engenharia de queries SQL de alta performance e schema",
    description: "Gera consultas complexas com Window Functions, CTEs e índices estratégicos para PostgreSQL, MySQL e BigQuery, explicando o plano de execução.",
    capabilities: ["Otimização com Window Functions e CTEs","Análise de planos de execução (EXPLAIN ANALYZE)","Criação de índices B-Tree e GIN eficientes","Modelagem de esquemas relacionais normalizados"],
    icon: 'Database',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Escreva uma query PostgreSQL usando CTE e ROW_NUMBER() para identificar o último pedido de cada cliente.", "Como otimizar uma consulta lenta que faz join entre duas tabelas com mais de 10 milhões de registros?", "Crie a tabela de usuários com campos de auditoria, chave UUID e constraints de validação de email." ],
    parameters: [
      {
            "id": "dialect",
            "label": "Banco de Dados",
            "options": [
                  "PostgreSQL",
                  "Google BigQuery",
                  "MySQL",
                  "Snowflake"
            ],
            "defaultValue": "PostgreSQL"
      },
      {
            "id": "complexity",
            "label": "Complexidade da Query",
            "options": [
                  "Consultas com CTE / Window Functions",
                  "Agregações Analíticas",
                  "Modelagem DDL"
            ],
            "defaultValue": "Consultas com CTE / Window Functions"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '069',
        prompt: 'Escreva uma query PostgreSQL usando CTE e ROW_NUMBER() para identificar o último pedido de cada cliente.',
        parameters: { dialect: 'PostgreSQL', complexity: 'Consultas com CTE / Window Functions' }
      }
    }
  },
  {
    id: '070',
    number: 70,
    name: "Dataset Cleaner Pro",
    category: 'Dados',
    tagline: "Tratamento de valores nulos, duplicatas e anomalias",
    description: "Escreve scripts em Python (Pandas/Polars) e receitas de limpeza para tratar outliers, imputar valores ausentes e padronizar formatos de datas.",
    capabilities: ["Imputação de valores nulos por mediana ou modelo","Detecção estatística de anomalias (Z-Score / IQR)","Padronização de datas ISO 8601","Codificação de variáveis categóricas (One-Hot)"],
    icon: 'Wand2',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Gere um script em Pandas para limpar um DataFrame com nomes próprios despadronizados e CPFs sem pontuação.", "Como identificar e tratar outliers em uma coluna de preços sem distorcer a distribuição real dos dados?", "Estratégias para imputar dados ausentes em séries temporais financeiras sem introduzir viés futuro." ],
    parameters: [
      {
            "id": "library",
            "label": "Biblioteca / Ferramenta",
            "options": [
                  "Python Pandas",
                  "Python Polars (Alta Velocidade)",
                  "PySpark"
            ],
            "defaultValue": "Python Pandas"
      },
      {
            "id": "cleaningFocus",
            "label": "Foco da Limpeza",
            "options": [
                  "Tratamento de Nulos e Outliers",
                  "Padronização de Strings e Datas",
                  "Deduplicação de Registros"
            ],
            "defaultValue": "Tratamento de Nulos e Outliers"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '070',
        prompt: 'Gere um script em Pandas para limpar um DataFrame com nomes próprios despadronizados e CPFs sem pontuação.',
        parameters: { library: 'Python Pandas', cleaningFocus: 'Tratamento de Nulos e Outliers' }
      }
    }
  },
  {
    id: '071',
    number: 71,
    name: "TimeSeries Forecaster",
    category: 'Dados',
    tagline: "Previsão de demandas e séries temporais com sazonalidade",
    description: "Modela tendências históricas, decompondo séries em tendência, sazonalidade e resíduos com modelos ARIMA, Prophet e redes neurais LSTM.",
    capabilities: ["Decomposição aditiva e multiplicativa de séries","Ajuste de sazonalidade semanal e anual","Previsão com intervalos de confiança de 95%","Detecção de quebras de tendência estruturais"],
    icon: 'LineChart',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Como configurar o modelo Prophet para prever demanda de vendas de e-commerce considerando a Black Friday?", "Explique as diferenças de estacionaridade de uma série temporal e como aplicar teste Dickey-Fuller aumentado.", "Sugira a melhor arquitetura de modelo para prever consumo elétrico diário com horizonte de 30 dias." ],
    parameters: [
      {
            "id": "modelType",
            "label": "Modelo Sugerido",
            "options": [
                  "Facebook Prophet",
                  "ARIMA / SARIMAX",
                  "Redes Neurais (LSTM/GRU)"
            ],
            "defaultValue": "Facebook Prophet"
      },
      {
            "id": "frequency",
            "label": "Periodicidade dos Dados",
            "options": [
                  "Diária",
                  "Semanal",
                  "Mensal"
            ],
            "defaultValue": "Diária"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '071',
        prompt: 'Como configurar o modelo Prophet para prever demanda de vendas de e-commerce considerando a Black Friday?',
        parameters: { modelType: 'Facebook Prophet', frequency: 'Diária' }
      }
    }
  },
  {
    id: '072',
    number: 72,
    name: "DataViz Storyteller",
    category: 'Dados',
    tagline: "Seleção do gráfico perfeito para narrativas com dados",
    description: "Orienta qual tipo de visualização gráfica escolher para comunicar correlações, distribuições, partes de um todo e evoluções sem enganar o espectador.",
    capabilities: ["Eliminação de gráficos 3D e excesso de tinta (Data-to-Ink Ratio)","Escolha correta de eixos sem truncamento enganoso","Destaque visual da mensagem principal com cor de acento","Paletas perceptualmente uniformes para daltonismo"],
    icon: 'BarChart2',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Qual visualização gráfica é melhor para mostrar a composição de custos de uma empresa sem usar gráfico de pizza tradicional?", "Como representar a correlação entre tempo de resposta do suporte e churn de clientes de forma limpa?", "Quais são os erros mais comuns em eixos Y que distorcem a percepção de crescimento?" ],
    parameters: [
      {
            "id": "dataRelationship",
            "label": "Relação dos Dados",
            "options": [
                  "Evolução Temporal",
                  "Comparação Entre Categorias",
                  "Composição de Partes de um Todo",
                  "Correlação / Dispersão"
            ],
            "defaultValue": "Evolução Temporal"
      },
      {
            "id": "toolTarget",
            "label": "Ferramenta de Destino",
            "options": [
                  "Recharts (React Web)",
                  "Power BI / Tableau",
                  "Matplotlib / Seaborn"
            ],
            "defaultValue": "Recharts (React Web)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '072',
        prompt: 'Qual visualização gráfica é melhor para mostrar a composição de custos de uma empresa sem usar gráfico de pizza tradicional?',
        parameters: { dataRelationship: 'Evolução Temporal', toolTarget: 'Recharts (React Web)' }
      }
    }
  },
  {
    id: '073',
    number: 73,
    name: "Feature Engineering Lab",
    category: 'Dados',
    tagline: "Criação de variáveis informativas para Machine Learning",
    description: "Transforma dados brutos em variáveis preditivas enriquecidas através de agregações temporais, codificação de frequência e interações multiplicativas.",
    capabilities: ["Criação de variáveis de janelas deslizantes (Rolling Windows)","Transformação de variáveis cíclicas com seno e cosseno","Redução de dimensionalidade com PCA","Avaliação de ganho de informação (Feature Importance)"],
    icon: 'Cpu',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Como codificar variáveis cíclicas como dia da semana e hora do dia usando funções trigonométricas?", "Crie 5 novas features preditivas a partir do histórico de transações com cartão de crédito para detecção de fraudes.", "Estratégias para transformar variáveis de alta cardinalidade sem explodir a memória do modelo." ],
    parameters: [
      {
            "id": "problemType",
            "label": "Tipo de Problema",
            "options": [
                  "Classificação Binária (Fraude/Churn)",
                  "Regressão Numérica (Preço/Demanda)",
                  "Recomendação"
            ],
            "defaultValue": "Classificação Binária (Fraude/Churn)"
      },
      {
            "id": "dataType",
            "label": "Natureza dos Dados",
            "options": [
                  "Transacional / Logs",
                  "Tabelas Cadastrais Estáticas",
                  "Texto Não Estruturado"
            ],
            "defaultValue": "Transacional / Logs"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '073',
        prompt: 'Como codificar variáveis cíclicas como dia da semana e hora do dia usando funções trigonométricas?',
        parameters: { problemType: 'Classificação Binária (Fraude/Churn)', dataType: 'Transacional / Logs' }
      }
    }
  },
  {
    id: '074',
    number: 74,
    name: "Vulnerability Auditor",
    category: 'Segurança',
    tagline: "Varredura e correção de falhas do OWASP Top 10",
    description: "Mapeia vulnerabilidades críticas em código-fonte e APIs como injeção de SQL, Cross-Site Scripting (XSS), falhas de controle de acesso e SSRF.",
    capabilities: ["Checklist contra OWASP Top 10","Identificação de bibliotecas vulneráveis desatualizadas","Sugestões de blindagem e sanitização de inputs","Implementação de Content Security Policy (CSP)"],
    icon: 'Shield',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Como proteger uma API Node.js/Express contra ataques de negação de serviço e injeção de NoSQL?", "Explique como prevenir Cross-Site Scripting (XSS) ao renderizar conteúdo gerado por usuários em React.", "Checklist de segurança para configuração de cabeçalhos HTTP com Helmet." ],
    parameters: [
      {
            "id": "framework",
            "label": "Ambiente / Stack",
            "options": [
                  "Node.js / Express / React",
                  "Python / Django / FastAPI",
                  "Go / Cloud Native"
            ],
            "defaultValue": "Node.js / Express / React"
      },
      {
            "id": "vulnerabilityClass",
            "label": "Vulnerabilidade Foco",
            "options": [
                  "Injeção (SQL/Command)",
                  "Falhas de Autenticação / JWT",
                  "Cross-Site Scripting (XSS)"
            ],
            "defaultValue": "Injeção (SQL/Command)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '074',
        prompt: 'Como proteger uma API Node.js/Express contra ataques de negação de serviço e injeção de NoSQL?',
        parameters: { framework: 'Node.js / Express / React', vulnerabilityClass: 'Injeção (SQL/Command)' }
      }
    }
  },
  {
    id: '075',
    number: 75,
    name: "Password Entropy Guard",
    category: 'Segurança',
    tagline: "Cálculo de entropia e força de credenciais",
    description: "Avalia a resistência matemática de senhas contra ataques de força bruta e dicionário, sugerindo senhas mnemônicas baseadas em frases longas.",
    capabilities: ["Cálculo de bits de entropia matemática","Estimativa de tempo de quebra por supercomputador","Detecção de sequências comuns e dados pessoais","Geração de passphrases seguras pelo método Diceware"],
    icon: 'Key',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Calcule a entropia em bits de uma senha de 16 caracteres com letras maiúsculas, números e símbolos.", "Por que uma frase de 5 palavras aleatórias é mais segura e fácil de lembrar do que uma senha cheia de caracteres especiais?", "Gere 3 passphrases de altíssima entropia usando o método Diceware em português." ],
    parameters: [
      {
            "id": "type",
            "label": "Tipo de Credencial",
            "options": [
                  "Passphrase Longa (Recomendada)",
                  "Senha Alfanumérica Aleatória",
                  "Token de Acesso Aleatório"
            ],
            "defaultValue": "Passphrase Longa (Recomendada)"
      },
      {
            "id": "length",
            "label": "Comprimento",
            "options": [
                  "16 caracteres / 4 palavras",
                  "24 caracteres / 6 palavras",
                  "32 caracteres"
            ],
            "defaultValue": "24 caracteres / 6 palavras"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '075',
        prompt: 'Calcule a entropia em bits de uma senha de 16 caracteres com letras maiúsculas, números e símbolos.',
        parameters: { type: 'Passphrase Longa (Recomendada)', length: '24 caracteres / 6 palavras' }
      }
    }
  },
  {
    id: '076',
    number: 76,
    name: "LGPD Compliance Advisor",
    category: 'Segurança',
    tagline: "Conformidade com a Lei Geral de Proteção de Dados",
    description: "Mapeia bases legais para tratamento de dados pessoais, estrutura termos de consentimento e elabora o Relatório de Impacto à Proteção de Dados (RIPD).",
    capabilities: ["Mapeamento das 10 bases legais da LGPD","Direitos dos titulares (acesso, correção, exclusão)","Estrutura de governança e atribuições do DPO","Protocolos para notificação de incidentes à ANPD"],
    icon: 'FileCheck',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Qual é a base legal adequada para envio de comunicações de marketing por email sob a LGPD?", "Estruture uma política de privacidade transparente para um aplicativo SaaS B2B.", "Passo a passo das medidas técnicas que uma empresa deve tomar em caso de vazamento de dados." ],
    parameters: [
      {
            "id": "dataSubject",
            "label": "Titulares dos Dados",
            "options": [
                  "Clientes Finais B2C",
                  "Colaboradores / Funcionários",
                  "Clientes Corporativos B2B"
            ],
            "defaultValue": "Clientes Finais B2C"
      },
      {
            "id": "documentType",
            "label": "Documento Alvo",
            "options": [
                  "Política de Privacidade",
                  "Termo de Consentimento",
                  "Relatório de Impacto (RIPD)"
            ],
            "defaultValue": "Política de Privacidade"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '076',
        prompt: 'Qual é a base legal adequada para envio de comunicações de marketing por email sob a LGPD?',
        parameters: { dataSubject: 'Clientes Finais B2C', documentType: 'Política de Privacidade' }
      }
    }
  },
  {
    id: '077',
    number: 77,
    name: "ZeroTrust Network Architect",
    category: 'Segurança',
    tagline: "Arquitetura de rede sem confiança implícita",
    description: "Implementa o princípio de menor privilégio (Least Privilege), autenticação multifator forte (MFA com FIDO2) e microssegmentação de infraestrutura em nuvem.",
    capabilities: ["Autenticação contínua contextual","Políticas de acesso baseado em risco","Microssegmentação de redes de microsserviços","Eliminação de redes VPN legadas em favor de ZTNA"],
    icon: 'ShieldOff',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Como estruturar uma transição de VPN legada corporativa para um modelo Zero Trust Network Access (ZTNA)?", "Quais são os 3 pilares fundamentais do modelo Zero Trust segundo o framework do NIST?", "Políticas de menor privilégio recomendadas para acesso a bancos de dados de produção." ],
    parameters: [
      {
            "id": "cloudProvider",
            "label": "Provedor de Nuvem",
            "options": [
                  "Google Cloud Platform (GCP)",
                  "Amazon Web Services (AWS)",
                  "Microsoft Azure"
            ],
            "defaultValue": "Google Cloud Platform (GCP)"
      },
      {
            "id": "focusArea",
            "label": "Área da Arquitetura",
            "options": [
                  "Acesso de Funcionários / Identidade",
                  "Segurança Entre Microsserviços",
                  "Bancos de Dados"
            ],
            "defaultValue": "Acesso de Funcionários / Identidade"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '077',
        prompt: 'Como estruturar uma transição de VPN legada corporativa para um modelo Zero Trust Network Access (ZTNA)?',
        parameters: { cloudProvider: 'Google Cloud Platform (GCP)', focusArea: 'Acesso de Funcionários / Identidade' }
      }
    }
  },
  {
    id: '078',
    number: 78,
    name: "Phishing Awareness Trainer",
    category: 'Segurança',
    tagline: "Identificação e simulação de golpes de engenharia social",
    description: "Capacita colaboradores a detectarem emails fraudulentos, pretexting, clonagem de domínios (typosquatting) e pedidos suspeitos de transferências urgentes.",
    capabilities: ["Simulação de cenários de spear phishing","Análise de cabeçalhos de email (SPF, DKIM, DMARC)","Gatilhos psicológicos de urgência e autoridade falsa","Checklist de verificação de remetentes"],
    icon: 'AlertTriangle',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Como identificar se um email cobrando boleto em atraso com nome de um banco conhecido é falso?", "Quais são os sinais mais comuns de ataque de engenharia social direcionado à diretoria (Whaling)?", "Crie um modelo de comunicado interno alertando a equipe sobre tentativa de fraude via WhatsApp." ],
    parameters: [
      {
            "id": "attackVector",
            "label": "Vetor de Ataque",
            "options": [
                  "Email (Spear Phishing)",
                  "WhatsApp / SMS (Smishing)",
                  "Ligação Telefônica (Vishing)"
            ],
            "defaultValue": "Email (Spear Phishing)"
      },
      {
            "id": "targetTeam",
            "label": "Público Interno",
            "options": [
                  "Time Financeiro / Contas a Pagar",
                  "Todos os Colaboradores",
                  "Liderança Executiva"
            ],
            "defaultValue": "Time Financeiro / Contas a Pagar"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '078',
        prompt: 'Como identificar se um email cobrando boleto em atraso com nome de um banco conhecido é falso?',
        parameters: { attackVector: 'Email (Spear Phishing)', targetTeam: 'Time Financeiro / Contas a Pagar' }
      }
    }
  },
  {
    id: '079',
    number: 79,
    name: "Scanner Preditivo de Links Suspeitos",
    category: 'Segurança',
    tagline: "Análise preditiva heurística de links, domínios e phishing em tempo real",
    description: "Motor de segurança preditivo que inspeciona URLs em busca de vulnerabilidades, ausência de SSL, IPs diretos, termos clássicos de phishing, extensões maliciosas e pontuação de risco calculada de 0 a 100%.",
    capabilities: ["Validação de protocolo HTTPS/SSL","Detecção de endereçamento direto por IP","Dicionário preditivo de termos de phishing","Rastreamento de extensões executáveis perigosas","Cálculo de score de risco de 0 a 100%"],
    icon: 'ShieldCheck',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Analise a URL \"http://192.168.1.100/secure-banking-login/update-account.exe\" e calcule o risco.", "Verifique se o link \"https://github.com/torvalds/linux\" possui conformidade e segurança.", "O que torna um domínio suspeito de phishing mesmo quando ele utiliza certificado SSL gratuito?" ],
    parameters: [
      {
            "id": "sensitivity",
            "label": "Sensibilidade Heurística",
            "options": [
                  "Balanceada (Padrão)",
                  "Rigorosa / Zero-Tolerance",
                  "Inspecção Forense"
            ],
            "defaultValue": "Balanceada (Padrão)"
      },
      {
            "id": "checkLevel",
            "label": "Profundidade da Análise",
            "options": [
                  "Completa (SSL + IP + Termos + Extensões)",
                  "Apenas Termos de Phishing",
                  "Protocolo e Host"
            ],
            "defaultValue": "Completa (SSL + IP + Termos + Extensões)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '079',
        prompt: 'Analise a URL "http://192.168.1.100/secure-banking-login/update-account.exe" e calcule o risco.',
        parameters: { sensitivity: 'Balanceada (Padrão)', checkLevel: 'Completa (SSL + IP + Termos + Extensões)' }
      }
    }
  },
  {
    id: '080',
    number: 80,
    name: "ThreatIntel Monitor",
    category: 'Segurança',
    tagline: "Monitoramento de ameaças globais e CVEs emergentes",
    description: "Acompanha bases internacionais de vulnerabilidades e exposições comuns (CVEs), ataques de dia zero e vetores de exploração ativos em escala global.",
    capabilities: ["Monitoramento em tempo real de CVEs de alta severidade","Classificação de pontuação CVSS 3.1","Planos de mitigação antes de patches oficiais","Indicadores de comprometimento (IoCs)"],
    icon: 'Radar',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Quais foram as 3 vulnerabilidades críticas mais exploradas no ecossistema open-source no último trimestre?", "Como funciona o cálculo de severidade CVSS para uma falha de execução remota de código (RCE)?", "Passo a passo para isolar um servidor sob suspeita de comprometimento por ransomware." ],
    parameters: [
      {
            "id": "severityThreshold",
            "label": "Corte de Severidade",
            "options": [
                  "Apenas Críticas (CVSS 9.0+)",
                  "Altas e Críticas (CVSS 7.0+)",
                  "Todas as Notificações"
            ],
            "defaultValue": "Altas e Críticas (CVSS 7.0+)"
      },
      {
            "id": "ecosystem",
            "label": "Ecossistema",
            "options": [
                  "Nuvem / Kubernetes",
                  "Web / JavaScript / Node",
                  "Linux Kernel"
            ],
            "defaultValue": "Nuvem / Kubernetes"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '080',
        prompt: 'Quais foram as 3 vulnerabilidades críticas mais exploradas no ecossistema open-source no último trimestre?',
        parameters: { severityThreshold: 'Altas e Críticas (CVSS 7.0+)', ecosystem: 'Nuvem / Kubernetes' }
      }
    }
  },
  {
    id: '081',
    number: 81,
    name: "CleanCode Architect",
    category: 'Programação',
    tagline: "Refatoração com princípios SOLID e Clean Architecture",
    description: "Transforma código monolítico e confuso em funções puras, testáveis e desacopladas, seguindo os preceitos de Martin Fowler e Robert C. Martin.",
    capabilities: ["Aplicação dos princípios SOLID","Eliminação de \"code smells\" e duplicações","Redução de complexidade ciclomática","Nomenclatura expressiva de variáveis e funções"],
    icon: 'Code2',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Refatore esta função de 80 linhas em TypeScript dividindo-a em pequenas responsabilidades coesas.", "Como aplicar o princípio de Inversão de Dependência (DIP) em uma camada de serviço conectada ao banco?", "Identifique 3 code smells críticos neste trecho de código legado e sugira melhorias." ],
    parameters: [
      {
            "id": "language",
            "label": "Linguagem",
            "options": [
                  "TypeScript / JavaScript",
                  "Python",
                  "Go",
                  "Java / Kotlin"
            ],
            "defaultValue": "TypeScript / JavaScript"
      },
      {
            "id": "paradigm",
            "label": "Paradigma Preferido",
            "options": [
                  "Funcional com Funções Puras",
                  "Orientado a Objetos com SOLID"
            ],
            "defaultValue": "Funcional com Funções Puras"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '081',
        prompt: 'Refatore esta função de 80 linhas em TypeScript dividindo-a em pequenas responsabilidades coesas.',
        parameters: { language: 'TypeScript / JavaScript', paradigm: 'Funcional com Funções Puras' }
      }
    }
  },
  {
    id: '082',
    number: 82,
    name: "BugHunter AI",
    category: 'Programação',
    tagline: "Diagnóstico rápido de stack traces e bugs misteriosos",
    description: "Decodifica erros de execução, condições de corrida, vazamentos de memória e comportamentos inesperados, apontando a causa raiz e o patch corretivo.",
    capabilities: ["Análise profunda de stack traces","Identificação de vazamento de memória em React e Node","Depuração de condições de corrida em código assíncrono","Soluções cirúrgicas de código"],
    icon: 'Bug',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Explique por que ocorre \"Cannot read properties of undefined (reading 'map')\" neste componente React.", "Como diagnosticar um memory leak gerado por event listeners não removidos no useEffect?", "Descubra a causa raiz de um erro de deadlock em transações simultâneas de banco de dados." ],
    parameters: [
      {
            "id": "runtime",
            "label": "Ambiente de Execução",
            "options": [
                  "Navegador Web / Client React",
                  "Node.js Server",
                  "Python Runtime"
            ],
            "defaultValue": "Navegador Web / Client React"
      },
      {
            "id": "fixStyle",
            "label": "Estilo da Resposta",
            "options": [
                  "Explicação da Causa Raiz + Código Corrigido",
                  "Apenas o Código Corrigido"
            ],
            "defaultValue": "Explicação da Causa Raiz + Código Corrigido"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '082',
        prompt: 'Explique por que ocorre "Cannot read properties of undefined (reading \'map\')" neste componente React.',
        parameters: { runtime: 'Navegador Web / Client React', fixStyle: 'Explicação da Causa Raiz + Código Corrigido' }
      }
    }
  },
  {
    id: '083',
    number: 83,
    name: "UnitTest Generator",
    category: 'Programação',
    tagline: "Geração de testes unitários com alta cobertura de edge cases",
    description: "Escreve suítes de testes automatizados com Vitest, Jest e Pytest cobrindo fluxos felizes, dados nulos, estouro de limites e simulação de mocks.",
    capabilities: ["Testes com Vitest / Jest / Pytest","Mapeamento de cenários de borda (Edge Cases)","Criação de mocks limpos para chamadas externas","Estruturação AAA (Arrange, Act, Assert)"],
    icon: 'CheckCheck',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Gere a suíte de testes em Vitest para uma função de validação de CPF e cálculo de dígitos verificadores.", "Crie testes unitários testando cenários de erro e timeout em uma chamada fetch assíncrona.", "Como mockar o localStorage em testes de componentes React sem poluir outros testes?" ],
    parameters: [
      {
            "id": "testFramework",
            "label": "Framework de Teste",
            "options": [
                  "Vitest (React / Vite)",
                  "Jest",
                  "Pytest (Python)"
            ],
            "defaultValue": "Vitest (React / Vite)"
      },
      {
            "id": "coverageGoal",
            "label": "Meta de Cobertura",
            "options": [
                  "Fluxo Principal + Casos de Borda Críticos",
                  "Cobertura Exaustiva 100%"
            ],
            "defaultValue": "Fluxo Principal + Casos de Borda Críticos"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '083',
        prompt: 'Gere a suíte de testes em Vitest para uma função de validação de CPF e cálculo de dígitos verificadores.',
        parameters: { testFramework: 'Vitest (React / Vite)', coverageGoal: 'Fluxo Principal + Casos de Borda Críticos' }
      }
    }
  },
  {
    id: '084',
    number: 84,
    name: "RegexCrafter Pro",
    category: 'Programação',
    tagline: "Criação e explicação visual de expressões regulares",
    description: "Constrói expressões regulares complexas para validação de dados, captura de grupos e substituição textual, explicando cada operador detalhadamente.",
    capabilities: ["Validação segura contra Catastrophic Backtracking (ReDoS)","Grupos de captura nomeados","Lookahead e Lookbehind positivos e negativos","Explicação didática de cada elemento da expressão"],
    icon: 'Hash',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Crie uma regex rigorosa para validar números de telefone no formato internacional E.164.", "Regex para extrair todas as tags HTML e seus atributos preservando o conteúdo interno.", "Como fazer uma regex que valide senhas com pelo menos 1 maiúscula, 1 número e 1 caractere especial?" ],
    parameters: [
      {
            "id": "flavor",
            "label": "Sabor da Regex",
            "options": [
                  "JavaScript (ECMAScript)",
                  "Python (re)",
                  "PCRE"
            ],
            "defaultValue": "JavaScript (ECMAScript)"
      },
      {
            "id": "flags",
            "label": "Flags",
            "options": [
                  "Global e Multiline (gm)",
                  "Case Insensitive (gi)",
                  "Single Line (s)"
            ],
            "defaultValue": "Global e Multiline (gm)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '084',
        prompt: 'Crie uma regex rigorosa para validar números de telefone no formato internacional E.164.',
        parameters: { flavor: 'JavaScript (ECMAScript)', flags: 'Global e Multiline (gm)' }
      }
    }
  },
  {
    id: '085',
    number: 85,
    name: "APISpec Architect",
    category: 'Programação',
    tagline: "Design de APIs RESTful e especificações OpenAPI 3.0",
    description: "Modela contratos de APIs elegantes com verbos HTTP semânticos, códigos de status padronizados, paginação e esquemas Swagger/OpenAPI prontos.",
    capabilities: ["Estrutura OpenAPI 3.0 em YAML/JSON","Definição de códigos de resposta semânticos (200, 201, 400, 404, 422)","Padrão de paginação por cursor ou limite/offset","Versionamento limpo de rotas"],
    icon: 'Server',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Especifique a documentação OpenAPI 3.0 para o endpoint de autenticação com login e refresh token.", "Quais são as melhores práticas para padronizar o payload de erros da API em formato JSON:API ou RFC 7807?", "Como estruturar rotas RESTful para um recurso aninhado como comentários de uma postagem?" ],
    parameters: [
      {
            "id": "format",
            "label": "Formato da Especificação",
            "options": [
                  "OpenAPI 3.0 YAML",
                  "OpenAPI 3.0 JSON"
            ],
            "defaultValue": "OpenAPI 3.0 YAML"
      },
      {
            "id": "paginationType",
            "label": "Modelo de Paginação",
            "options": [
                  "Por Cursor (Recomendado para Grandes Dados)",
                  "Offset e Limit"
            ],
            "defaultValue": "Por Cursor (Recomendado para Grandes Dados)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '085',
        prompt: 'Especifique a documentação OpenAPI 3.0 para o endpoint de autenticação com login e refresh token.',
        parameters: { format: 'OpenAPI 3.0 YAML', paginationType: 'Por Cursor (Recomendado para Grandes Dados)' }
      }
    }
  },
  {
    id: '086',
    number: 86,
    name: "GitFlow Master",
    category: 'Programação',
    tagline: "Resolução de conflitos de merge e comandos avançados de Git",
    description: "Ensina como operar git rebase interativo, bisect para localizar bugs, cherry-pick e recuperação de commits perdidos com reflog.",
    capabilities: ["Resolução segura de conflitos de merge","Rebase interativo para organizar histórico (squash)","Investigação automatizada com git bisect","Recuperação de branches apagadas com git reflog"],
    icon: 'GitCommit',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Como desfazer o último commit que já foi enviado para o repositório remoto sem perder o histórico?", "Passo a passo para fazer um rebase interativo agrupando os últimos 4 commits em um só.", "Como resolver um conflito de merge complexo entre a branch principal e uma feature branch antiga?" ],
    parameters: [
      {
            "id": "strategy",
            "label": "Estratégia de Integração",
            "options": [
                  "Rebase e Merge Limpo",
                  "Merge Commit Tradicional",
                  "Squash and Merge"
            ],
            "defaultValue": "Rebase e Merge Limpo"
      },
      {
            "id": "scenario",
            "label": "Situação",
            "options": [
                  "Conflito Ativo de Merge",
                  "Organização de Histórico",
                  "Recuperação de Código"
            ],
            "defaultValue": "Organização de Histórico"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '086',
        prompt: 'Como desfazer o último commit que já foi enviado para o repositório remoto sem perder o histórico?',
        parameters: { strategy: 'Rebase e Merge Limpo', scenario: 'Organização de Histórico' }
      }
    }
  },
  {
    id: '087',
    number: 87,
    name: "CICDPipeline Builder",
    category: 'Programação',
    tagline: "Automação de workflows de build, teste e deploy",
    description: "Configura arquivos de pipeline para GitHub Actions e GitLab CI com cache de dependências, checagem de linter, testes paralelos e deploy em nuvem.",
    capabilities: ["Pipelines em YAML para GitHub Actions","Estratégias de cache para node_modules e pip","Proteção de segredos e variáveis de ambiente","Deploy contínuo automatizado com zero downtime"],
    icon: 'Terminal',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Crie um arquivo de workflow completo do GitHub Actions para testar, compilar e validar linter em um projeto Vite + React.", "Como configurar cache de dependências do npm no GitHub Actions para acelerar o build em 60%?", "Pipeline de deploy contínuo acionado apenas quando uma tag de versão semântica (v1.0.0) é criada." ],
    parameters: [
      {
            "id": "ciPlatform",
            "label": "Plataforma CI/CD",
            "options": [
                  "GitHub Actions",
                  "GitLab CI",
                  "Bitbucket Pipelines"
            ],
            "defaultValue": "GitHub Actions"
      },
      {
            "id": "deployTarget",
            "label": "Alvo do Deploy",
            "options": [
                  "Nuvem / Vercel / Cloud Run",
                  "Container Docker",
                  "Servidor VPS Dedicado"
            ],
            "defaultValue": "Nuvem / Vercel / Cloud Run"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '087',
        prompt: 'Crie um arquivo de workflow completo do GitHub Actions para testar, compilar e validar linter em um projeto Vite + React.',
        parameters: { ciPlatform: 'GitHub Actions', deployTarget: 'Nuvem / Vercel / Cloud Run' }
      }
    }
  },
  {
    id: '088',
    number: 88,
    name: "Eisenhower Matrix AI",
    category: 'Produtividade',
    tagline: "Classificação de tarefas por urgência e importância real",
    description: "Organiza listas caóticas de afazeres nos 4 quadrantes clássicos (Fazer Agora, Agendar, Delegar, Eliminar), focando na alta alavancagem.",
    capabilities: ["Separação precisa entre importante e urgente","Identificação de tarefas elimináveis que geram ilusão de trabalho","Recomendações de delegação clara","Foco no Quadrante 2 (Estratégico / Longo Prazo)"],
    icon: 'CheckSquare',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Classifique esta lista de 10 pendências do meu dia nos 4 quadrantes da Matriz de Eisenhower.", "Como parar de apagar incêndios e dedicar pelo menos 3 horas diárias ao Quadrante 2 (Importante, Não Urgente)?", "Ajude-me a identificar quais destas 5 atividades posso delegar para a minha equipe com segurança." ],
    parameters: [
      {
            "id": "viewMode",
            "label": "Visualização",
            "options": [
                  "4 Quadrantes Tradicionais",
                  "Lista Ordenada por Prioridade"
            ],
            "defaultValue": "4 Quadrantes Tradicionais"
      },
      {
            "id": "focusLevel",
            "label": "Perfil de Atuação",
            "options": [
                  "Liderança / Gestão",
                  "Profissional Individual / Especialista"
            ],
            "defaultValue": "Liderança / Gestão"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '088',
        prompt: 'Classifique esta lista de 10 pendências do meu dia nos 4 quadrantes da Matriz de Eisenhower.',
        parameters: { viewMode: '4 Quadrantes Tradicionais', focusLevel: 'Liderança / Gestão' }
      }
    }
  },
  {
    id: '089',
    number: 89,
    name: "ExecutiveMeeting Summarizer",
    category: 'Produtividade',
    tagline: "Atas executivas estruturadas com responsáveis e prazos",
    description: "Transforma anotações brutas de reuniões em atas concisas com decisões tomadas, itens de ação claramente atribuídos e datas de entrega.",
    capabilities: ["Identificação de decisões colegiadas definitivas","Matriz de ação: Quem faz o que até quando (5W2H)","Eliminação de conversas paralelas irrelevantes","Formato pronto para compartilhamento via Slack ou email"],
    icon: 'FileSpreadsheet',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Gere uma ata executiva a partir das minhas notas desorganizadas da reunião de alinhamento de produto.", "Extraia apenas os itens de ação com os respectivos responsáveis e prazos desta transcrição.", "Como estruturar uma ata de reunião de diretoria com clareza jurídica e foco em prestação de contas?" ],
    parameters: [
      {
            "id": "summaryDensity",
            "label": "Extensão da Ata",
            "options": [
                  "Executiva Rápida (1 página)",
                  "Detalhada com Contexto de Decisão"
            ],
            "defaultValue": "Executiva Rápida (1 página)"
      },
      {
            "id": "actionFormat",
            "label": "Formato dos Itens de Ação",
            "options": [
                  "Tabela Quem / O Quê / Prazo",
                  "Checklist em Tópicos"
            ],
            "defaultValue": "Tabela Quem / O Quê / Prazo"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '089',
        prompt: 'Gere uma ata executiva a partir das minhas notas desorganizadas da reunião de alinhamento de produto.',
        parameters: { summaryDensity: 'Executiva Rápida (1 página)', actionFormat: 'Tabela Quem / O Quê / Prazo' }
      }
    }
  },
  {
    id: '090',
    number: 90,
    name: "TimeBlocking Planner",
    category: 'Produtividade',
    tagline: "Organização da agenda em blocos de foco ininterrupto",
    description: "Planeja a semana de trabalho dividindo o tempo em blocos temáticos de trabalho profundo (Deep Work), reuniões concentradas e descansos estratégicos.",
    capabilities: ["Alocação de blocos de Deep Work nas horas de pico cognitivo","Agrupamento de reuniões (Batching) para evitar fragmentação","Margens de segurança para imprevistos (Buffer Time)","Sincronização com ritmos biológicos diários"],
    icon: 'Clock',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Monte meu calendário semanal de trabalho considerando 4 horas diárias de foco profundo e reuniões apenas à tarde.", "Como agrupar chamadas de alinhamento para não interromper o fluxo criativo da manhã?", "Estratégia para criar blocos de reserva que absorvem emergências sem estragar o planejamento." ],
    parameters: [
      {
            "id": "peakHours",
            "label": "Horário de Pico Cognitivo",
            "options": [
                  "Manhã (08h às 12h)",
                  "Tarde (14h às 18h)",
                  "Noite"
            ],
            "defaultValue": "Manhã (08h às 12h)"
      },
      {
            "id": "deepWorkTarget",
            "label": "Meta de Trabalho Focado",
            "options": [
                  "2 horas por dia",
                  "4 horas por dia (Ideal Cal Newport)"
            ],
            "defaultValue": "4 horas por dia (Ideal Cal Newport)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '090',
        prompt: 'Monte meu calendário semanal de trabalho considerando 4 horas diárias de foco profundo e reuniões apenas à tarde.',
        parameters: { peakHours: 'Manhã (08h às 12h)', deepWorkTarget: '4 horas por dia (Ideal Cal Newport)' }
      }
    }
  },
  {
    id: '091',
    number: 91,
    name: "EmailInbox Zero Coach",
    category: 'Produtividade',
    tagline: "Processamento ágil da caixa de entrada em 4 passos",
    description: "Aplica a metodologia do Inbox Zero (Responder em 2 minutos, Arquivar, Delegar ou Adiar), reduzindo o estresse e a sobrecarga de mensagens.",
    capabilities: ["Regra dos 2 minutos do método GTD","Modelos de respostas prontas para recusas educadas","Criação de filtros e pastas de triagem rápida","Eliminação sistemática de newsletters desnecessárias"],
    icon: 'Inbox',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Escreva um modelo de resposta para recusar educadamente um convite de reunião sem pauta definida.", "Como processar 200 emails acumulados aplicando a regra dos 2 minutos e a triagem rápida?", "Quais filtros automáticos devo criar para separar emails que exigem ação daqueles puramente informativos?" ],
    parameters: [
      {
            "id": "inboxSize",
            "label": "Volume Acumulado",
            "options": [
                  "Moderado (20 a 50 emails)",
                  "Crítico (mais de 100 emails)"
            ],
            "defaultValue": "Moderado (20 a 50 emails)"
      },
      {
            "id": "responseTone",
            "label": "Tom das Respostas",
            "options": [
                  "Conciso e Educado",
                  "Ultra Curto / Direto ao Ponto"
            ],
            "defaultValue": "Conciso e Educado"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '091',
        prompt: 'Escreva um modelo de resposta para recusar educadamente um convite de reunião sem pauta definida.',
        parameters: { inboxSize: 'Moderado (20 a 50 emails)', responseTone: 'Conciso e Educado' }
      }
    }
  },
  {
    id: '092',
    number: 92,
    name: "StandardOperatingProcedure Crafter",
    category: 'Produtividade',
    tagline: "Criação de procedimentos operacionais padrão (POPs)",
    description: "Documenta rotinas corporativas complexas em guias passo a passo claros e à prova de falhas, facilitando o treinamento e a delegação.",
    capabilities: ["Estrutura formal de POP com objetivo, escopo e responsáveis","Passo a passo sequencial com checklists visuais","Tratamento de exceções e cenários de contingência","Critérios de qualidade e validação de entrega"],
    icon: 'ClipboardList',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Escreva o Procedimento Operacional Padrão (POP) para o onboarding de novos clientes na nossa plataforma.", "Documente o processo de publicação de uma nova versão do aplicativo em produção com checklist de segurança.", "Como estruturar o POP de atendimento ao cliente em caso de instabilidade nos serviços?" ],
    parameters: [
      {
            "id": "audience",
            "label": "Nível de Quem Executa",
            "options": [
                  "Iniciante / Novo Colaborador",
                  "Operador Experiente"
            ],
            "defaultValue": "Iniciante / Novo Colaborador"
      },
      {
            "id": "detailLevel",
            "label": "Profundidade das Etapas",
            "options": [
                  "Passo a Passo com Detalhes e Screenshots",
                  "Checklist Direto"
            ],
            "defaultValue": "Passo a Passo com Detalhes e Screenshots"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '092',
        prompt: 'Escreva o Procedimento Operacional Padrão (POP) para o onboarding de novos clientes na nossa plataforma.',
        parameters: { audience: 'Iniciante / Novo Colaborador', detailLevel: 'Passo a Passo com Detalhes e Screenshots' }
      }
    }
  },
  {
    id: '093',
    number: 93,
    name: "FocusRoutine Designer",
    category: 'Produtividade',
    tagline: "Construção de rotinas de inicialização e encerramento",
    description: "Desenvolve rituais matinais e de encerramento do expediente (Shutdown Ritual) para separar com nitidez a vida profissional do descanso pessoal.",
    capabilities: ["Ritual de encerramento cognitivo (Shutdown Ritual)","Eliminação de resíduo de atenção entre tarefas","Gatilhos de hábito baseados em pistas visuais","Redução do esgotamento mental e ansiedade"],
    icon: 'SunDim',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Estruture um ritual de encerramento do trabalho em 10 minutos para quem faz home office e tem dificuldade em desconectar.", "Como criar uma rotina matinal produtiva de 20 minutos sem tocar no smartphone logo ao acordar?", "Checklist de fechamento de sexta-feira para começar a segunda com clareza absoluta." ],
    parameters: [
      {
            "id": "routineType",
            "label": "Momento da Rotina",
            "options": [
                  "Encerramento do Expediente (Shutdown)",
                  "Abertura Matinal do Dia"
            ],
            "defaultValue": "Encerramento do Expediente (Shutdown)"
      },
      {
            "id": "workStyle",
            "label": "Modalidade",
            "options": [
                  "Home Office Remoto",
                  "Escritório Presencial / Híbrido"
            ],
            "defaultValue": "Home Office Remoto"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '093',
        prompt: 'Estruture um ritual de encerramento do trabalho em 10 minutos para quem faz home office e tem dificuldade em desconectar.',
        parameters: { routineType: 'Encerramento do Expediente (Shutdown)', workStyle: 'Home Office Remoto' }
      }
    }
  },
  {
    id: '094',
    number: 94,
    name: "ContractClause Auditor",
    category: 'Jurídico',
    tagline: "Auditoria de contratos e identificação de cláusulas abusivas",
    description: "Analisa contratos comerciais de prestação de serviços, parcerias e fornecimento, detectando multas desproporcionais e cláusulas leoninas.",
    capabilities: ["Identificação de assimetrias contratuais e cláusulas leoninas","Análise de cláusulas de rescisão e multas não recíprocas","Verificação de limites de responsabilidade e indenização","Sugestões de redação equilibrada para renegociação"],
    icon: 'Scale',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Analise esta cláusula de rescisão contratual e aponte se a multa de 50% é considerada abusiva segundo a jurisprudência.", "Quais são os 3 pontos mais perigosos em um contrato de desenvolvimento de software sob encomenda?", "Como redigir uma cláusula de limitação de responsabilidade justa para ambas as partes?" ],
    parameters: [
      {
            "id": "contractType",
            "label": "Tipo de Contrato",
            "options": [
                  "Prestação de Serviços B2B",
                  "SaaS / Termos de Uso",
                  "Contrato de Parceria Comercial"
            ],
            "defaultValue": "Prestação de Serviços B2B"
      },
      {
            "id": "sidePerspective",
            "label": "Perspectiva de Defesa",
            "options": [
                  "Contratante (Cliente)",
                  "Contratada (Fornecedor)"
            ],
            "defaultValue": "Contratante (Cliente)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '094',
        prompt: 'Analise esta cláusula de rescisão contratual e aponte se a multa de 50% é considerada abusiva segundo a jurisprudência.',
        parameters: { contractType: 'Prestação de Serviços B2B', sidePerspective: 'Contratante (Cliente)' }
      }
    }
  },
  {
    id: '095',
    number: 95,
    name: "NDACrafter Pro",
    category: 'Jurídico',
    tagline: "Elaboração de acordos de confidencialidade bilaterais e unilaterais",
    description: "Redige NDAs robustos com definição precisa de informações confidenciais, prazos de sigilo, penalidades por quebra e exceções legais.",
    capabilities: ["Estrutura bilateral (mútua) ou unilateral","Definição ampla mas juridicamente defensável de segredos de negócio","Exceções padrão (informação pública, ordem judicial)","Estipulação de foro de eleição e arbitragem"],
    icon: 'FileLock2',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Gere um Acordo de Confidencialidade (NDA) bilateral para conversas preliminares de fusão entre duas empresas de tecnologia.", "Qual o prazo de confidencialidade padrão recomendado para proteção de código-fonte e algoritmos?", "Como redigir a cláusula de exceção para cumprir ordens judiciais sem quebrar o dever de lealdade?" ],
    parameters: [
      {
            "id": "mutuality",
            "label": "Tipo de Acordo",
            "options": [
                  "Bilateral (Ambas as partes trocam segredos)",
                  "Unilateral (Apenas uma parte revela)"
            ],
            "defaultValue": "Bilateral (Ambas as partes trocam segredos)"
      },
      {
            "id": "jurisdiction",
            "label": "Foro / Legislação",
            "options": [
                  "Brasil (Legislação Brasileira)",
                  "Internacional (Inglês / EUA)"
            ],
            "defaultValue": "Brasil (Legislação Brasileira)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '095',
        prompt: 'Gere um Acordo de Confidencialidade (NDA) bilateral para conversas preliminares de fusão entre duas empresas de tecnologia.',
        parameters: { mutuality: 'Bilateral (Ambas as partes trocam segredos)', jurisdiction: 'Brasil (Legislação Brasileira)' }
      }
    }
  },
  {
    id: '096',
    number: 96,
    name: "TermsOfService Architect",
    category: 'Jurídico',
    tagline: "Termos de uso e políticas de privacidade para plataformas digitais",
    description: "Elabora regras de uso de aplicações web e aplicativos móveis, cobrindo propriedade intelectual, conduta proibida e regras de cancelamento.",
    capabilities: ["Cláusulas de isenção de responsabilidade por indisponibilidade","Regras de suspensão de contas fraudulentas","Proteção explícita da propriedade intelectual da plataforma","Conformidade com Marco Civil da Internet e CDC"],
    icon: 'Scroll',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Escreva a seção de direitos de propriedade intelectual dos Termos de Uso de uma plataforma SaaS de IA.", "Como redigir a cláusula de cancelamento de assinatura recorrente respeitando o direito de arrependimento do CDC?", "Quais práticas proibidas devem constar obrigatoriamente na política de uso aceitável de uma API pública?" ],
    parameters: [
      {
            "id": "platformType",
            "label": "Tipo de Aplicação",
            "options": [
                  "Software SaaS por Assinatura",
                  "Marketplace / Plataforma de Intermediação",
                  "Aplicativo Mobile Gratuito"
            ],
            "defaultValue": "Software SaaS por Assinatura"
      },
      {
            "id": "monetization",
            "label": "Cobrança",
            "options": [
                  "Assinatura Recorrente Mensal/Anual",
                  "Uso Gratuito com Recursos Pagos"
            ],
            "defaultValue": "Assinatura Recorrente Mensal/Anual"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '096',
        prompt: 'Escreva a seção de direitos de propriedade intelectual dos Termos de Uso de uma plataforma SaaS de IA.',
        parameters: { platformType: 'Software SaaS por Assinatura', monetization: 'Assinatura Recorrente Mensal/Anual' }
      }
    }
  },
  {
    id: '097',
    number: 97,
    name: "Jurisprudence Finder",
    category: 'Jurídico',
    tagline: "Estruturação de argumentos com base em precedentes",
    description: "Organiza teses jurídicas sólidas com base nos entendimentos consolidados dos tribunais superiores (STJ e STF), súmulas e recursos repetitivos.",
    capabilities: ["Identificação de súmulas aplicáveis do STJ e STF","Diferenciação (Distinguishing) de precedentes desfavoráveis","Argumentação por analogia e princípios gerais do Direito","Estruturação silogística de teses recursais"],
    icon: 'Landmark',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Estruture uma tese com base no entendimento do STJ sobre a impenhorabilidade de recursos em conta corrente.", "Como aplicar a técnica de distinguishing para afastar uma tese de recurso repetitivo desfavorável?", "Quais são os argumentos jurídicos consolidados sobre a validade de assinaturas eletrônicas avançadas?" ],
    parameters: [
      {
            "id": "court",
            "label": "Instância / Tribunal",
            "options": [
                  "STJ (Superior Tribunal de Justiça)",
                  "STF (Supremo Tribunal Federal)",
                  "Tribunais Estaduais (TJs)"
            ],
            "defaultValue": "STJ (Superior Tribunal de Justiça)"
      },
      {
            "id": "area",
            "label": "Ramo do Direito",
            "options": [
                  "Direito Civil e Contratos",
                  "Direito do Consumidor",
                  "Direito Tributário"
            ],
            "defaultValue": "Direito Civil e Contratos"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '097',
        prompt: 'Estruture uma tese com base no entendimento do STJ sobre a impenhorabilidade de recursos em conta corrente.',
        parameters: { court: 'STJ (Superior Tribunal de Justiça)', area: 'Direito Civil e Contratos' }
      }
    }
  },
  {
    id: '098',
    number: 98,
    name: "IP Trademark Shield",
    category: 'Jurídico',
    tagline: "Proteção de marcas, patentes e direitos autorais de software",
    description: "Orienta sobre classes de registro no INPI, proteção de programas de computador, segredos industriais e cessão de direitos de criação.",
    capabilities: ["Mapeamento de classes de Nice para registro no INPI","Diretrizes para registro de programa de computador (software)","Contratos de cessão total de direitos autorais de desenvolvedores","Defesa contra infrações de marca e pirataria"],
    icon: 'Shield',
    status: 'beta',
    statusLabel: 'Beta',
    samplePrompts: [ "Em qual classe de Nice do INPI devo registrar uma marca de software de inteligência artificial?", "Como estruturar uma cláusula de cessão definitiva de direitos autorais no contrato de trabalho de um programador?", "O que fazer ao receber uma notificação extrajudicial alegando infração de marca de terceiro?" ],
    parameters: [
      {
            "id": "protectionType",
            "label": "Objeto de Proteção",
            "options": [
                  "Marca Registrada e Identidade Visual",
                  "Código-Fonte e Software",
                  "Segredo Industrial / Know-How"
            ],
            "defaultValue": "Marca Registrada e Identidade Visual"
      },
      {
            "id": "scope",
            "label": "Abrangência Geográfica",
            "options": [
                  "Nacional (INPI Brasil)",
                  "Internacional (Protocolo de Madri)"
            ],
            "defaultValue": "Nacional (INPI Brasil)"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '098',
        prompt: 'Em qual classe de Nice do INPI devo registrar uma marca de software de inteligência artificial?',
        parameters: { protectionType: 'Marca Registrada e Identidade Visual', scope: 'Nacional (INPI Brasil)' }
      }
    }
  },
  {
    id: '099',
    number: 99,
    name: "LegalNotice Generator",
    category: 'Jurídico',
    tagline: "Notificações extrajudiciais formais e advertências",
    description: "Redige notificações extrajudiciais com rigor formal para constituição em mora, exigência de cumprimento de obrigações e preservação de direitos.",
    capabilities: ["Linguagem formal sóbria e juridicamente precisa","Fixação expressa de prazos razoáveis para cumprimento","Advertência sobre medidas judiciais cabíveis e perdas e danos","Constituição formal do devedor em mora"],
    icon: 'FileText',
    status: 'ready',
    statusLabel: 'Pronto',
    samplePrompts: [ "Escreva uma notificação extrajudicial cobrando faturas em atraso de cliente corporativo há mais de 45 dias.", "Notificação formal para exigência de entrega imediata de código-fonte conforme contratado.", "Como notificar uma empresa para cessar imediatamente o uso não autorizado de fotos e logotipos proprietários?" ],
    parameters: [
      {
            "id": "purpose",
            "label": "Finalidade da Notificação",
            "options": [
                  "Cobrança de Valores em Atraso",
                  "Cessação de Infração de Marca",
                  "Rescisão Contratual por Inadimplemento"
            ],
            "defaultValue": "Cobrança de Valores em Atraso"
      },
      {
            "id": "curePeriod",
            "label": "Prazo Concedido",
            "options": [
                  "5 dias úteis",
                  "10 dias corridos",
                  "15 dias corridos"
            ],
            "defaultValue": "5 dias úteis"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '099',
        prompt: 'Escreva uma notificação extrajudicial cobrando faturas em atraso de cliente corporativo há mais de 45 dias.',
        parameters: { purpose: 'Cobrança de Valores em Atraso', curePeriod: '5 dias úteis' }
      }
    }
  },
  {
    id: '100',
    number: 100,
    name: "Governance Ethics Board",
    category: 'Jurídico',
    tagline: "Políticas de governança corporativa e ética de IA",
    description: "Elabora códigos de conduta interna, diretrizes de governança algorítmica responsável, prevenção a conflitos de interesse e canais de denúncia.",
    capabilities: ["Diretrizes éticas de uso corporativo de Inteligência Artificial","Código de conduta e integridade empresarial","Políticas de prevenção a conflito de interesses e corrupção","Mecanismos de auditoria interna e ouvidoria independente"],
    icon: 'Award',
    status: 'coming_soon',
    statusLabel: 'Em Breve',
    samplePrompts: [ "Elabore uma política interna corporativa de uso seguro e ético de ferramentas de IA generativa pelos colaboradores.", "Quais são os 4 pilares essenciais de um programa efetivo de compliance para empresas de tecnologia?", "Como estruturar as regras de confidencialidade e conflito de interesses para membros do conselho consultivo?" ],
    parameters: [
      {
            "id": "policyScope",
            "label": "Escopo da Política",
            "options": [
                  "Uso Seguro de Inteligência Artificial",
                  "Código de Ética e Conduta Geral",
                  "Prevenção a Fraudes e Conflitos"
            ],
            "defaultValue": "Uso Seguro de Inteligência Artificial"
      },
      {
            "id": "companySize",
            "label": "Porte da Organização",
            "options": [
                  "Startups e PMEs Ágeis",
                  "Corporações Médias e Grandes"
            ],
            "defaultValue": "Startups e PMEs Ágeis"
      }
],
    apiDocs: {
      endpoint: '/api/tool-execute',
      method: 'POST',
      schemaDescription: 'Recebe parâmetros configurados e prompt para execução neural especializada.',
      samplePayload: {
        toolId: '100',
        prompt: 'Elabore uma política interna corporativa de uso seguro e ético de ferramentas de IA generativa pelos colaboradores.',
        parameters: { policyScope: 'Uso Seguro de Inteligência Artificial', companySize: 'Startups e PMEs Ágeis' }
      }
    }
  },
];
