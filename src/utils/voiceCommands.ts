/**
 * Voice Command Processing Engine for NEXUS AI 100
 * Detects keywords like "limpar chat", "abrir configurações", "enviar", etc.
 */

export type VoiceCommandType =
  | 'CLEAR_CHAT'
  | 'OPEN_SETTINGS'
  | 'CLOSE_CHAT'
  | 'SEND_MESSAGE'
  | 'SHOW_COMMANDS'
  | 'NAV_HOME'
  | 'NAV_TOOLS'
  | 'NAV_LIBRARY'
  | 'NAV_FAVORITES'
  | 'NAV_HISTORY'
  | 'NAV_TIMELINE'
  | 'OPEN_SECURITY_SCANNER'
  | 'NAV_PRICING';

export interface VoiceCommandDefinition {
  type: VoiceCommandType;
  label: string;
  description: string;
  keywords: string[];
  context: 'chat' | 'global' | 'both';
}

export interface VoiceCommandMatch {
  type: VoiceCommandType;
  label: string;
  feedbackMessage: string;
  matchedKeyword: string;
  originalTranscript: string;
}

/**
 * Normalizes speech text by converting to lowercase, removing accents and punctuation.
 */
export function normalizeVoiceText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics/accents
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'!]/g, '')
    .trim();
}

export const VOICE_COMMANDS: VoiceCommandDefinition[] = [
  {
    type: 'CLEAR_CHAT',
    label: 'Limpar Chat',
    description: 'Apaga todas as mensagens da conversa atual',
    keywords: [
      'limpar chat',
      'limpar o chat',
      'limpar conversa',
      'limpar a conversa',
      'limpar historico',
      'apagar mensagens',
      'apagar chat',
      'apagar conversa',
      'reiniciar conversa',
      'resetar chat',
      'zerar conversa',
      'apagar tudo',
    ],
    context: 'chat',
  },
  {
    type: 'OPEN_SETTINGS',
    label: 'Abrir Configurações',
    description: 'Abre o painel de configurações e preferências',
    keywords: [
      'abrir configuracoes',
      'abrir configuracao',
      'abrir ajustes',
      'abrir painel',
      'abrir preferencias',
      'configuracoes',
      'ajustes',
      'painel de configuracoes',
    ],
    context: 'both',
  },
  {
    type: 'SEND_MESSAGE',
    label: 'Enviar Mensagem',
    description: 'Envia o texto ditado para a Nexus',
    keywords: [
      'enviar mensagem',
      'enviar texto',
      'mandar mensagem',
      'enviar agora',
      'enviar',
    ],
    context: 'chat',
  },
  {
    type: 'CLOSE_CHAT',
    label: 'Fechar Chat',
    description: 'Fecha a janela de chat com a Nexus',
    keywords: [
      'fechar chat',
      'fechar conversa',
      'fechar janela',
      'sair do chat',
      'fechar a janela',
    ],
    context: 'chat',
  },
  {
    type: 'SHOW_COMMANDS',
    label: 'Ver Comandos',
    description: 'Exibe a lista de comandos de voz disponíveis',
    keywords: [
      'comandos de voz',
      'comandos',
      'ajuda de voz',
      'o que posso falar',
      'ver comandos',
      'listar comandos',
    ],
    context: 'both',
  },
  {
    type: 'NAV_HOME',
    label: 'Ir para Início',
    description: 'Navega para a tela inicial',
    keywords: ['ir para inicio', 'pagina inicial', 'voltar para inicio', 'abrir inicio', 'tela inicial'],
    context: 'global',
  },
  {
    type: 'NAV_TOOLS',
    label: 'Explorar 100 Ferramentas',
    description: 'Navega para a lista completa de ferramentas',
    keywords: ['abrir ferramentas', 'ver ferramentas', '100 ferramentas', 'explorar ferramentas', 'listar ferramentas'],
    context: 'global',
  },
  {
    type: 'NAV_LIBRARY',
    label: 'Biblioteca de IAs',
    description: 'Navega para a Biblioteca com 100 Ferramentas de IA Globais',
    keywords: [
      'abrir biblioteca',
      'ver biblioteca',
      'biblioteca de ia',
      'biblioteca de ias',
      'biblioteca',
      '100 ias',
      '100 ias globais',
      'biblioteca de ferramentas',
    ],
    context: 'global',
  },
  {
    type: 'NAV_FAVORITES',
    label: 'Ver Favoritos',
    description: 'Navega para a aba de ferramentas favoritas',
    keywords: ['abrir favoritos', 'ver favoritos', 'meus favoritos', 'mostrar favoritos', 'favoritos'],
    context: 'global',
  },
  {
    type: 'NAV_HISTORY',
    label: 'Ver Histórico',
    description: 'Navega para a aba de histórico de execuções',
    keywords: ['abrir historico', 'ver historico', 'meu historico', 'mostrar historico', 'historico'],
    context: 'global',
  },
  {
    type: 'NAV_TIMELINE',
    label: 'Evolução Temporal',
    description: 'Visualiza gráficos temporais de uso de categorias com Recharts',
    keywords: [
      'evolucao temporal',
      'analise temporal',
      'grafico de categorias',
      'estatisticas de uso',
      'metricas temporais',
      'graficos',
    ],
    context: 'both',
  },
  {
    type: 'OPEN_SECURITY_SCANNER',
    label: 'Scanner de Segurança',
    description: 'Abre o Scanner Preditivo de Links Suspeitos e Phishing (#079)',
    keywords: [
      'verificar link',
      'verificar a url',
      'verificar url',
      'seguranca digital',
      'seguranca',
      'scanner de links',
      'escanear link',
      'verificar seguranca',
      'scanner preditivo',
      'ferramenta 79',
      'ferramenta 079',
    ],
    context: 'both',
  },
  {
    type: 'NAV_PRICING',
    label: 'Ver Planos',
    description: 'Navega até a seção de Monetização e Planos de Subscrição',
    keywords: [
      'ver planos',
      'planos',
      'subscricao',
      'subscrição',
      'precos',
      'preços',
      'ver precos',
      'ver preços',
      'tabela de precos',
      'tabela de preços',
      'assinar',
      'assinatura',
      'planos nexus',
    ],
    context: 'both',
  },
];

/**
 * Checks a transcript against known voice command triggers.
 */
export function detectVoiceCommand(
  rawTranscript: string,
  context: 'chat' | 'global' = 'chat'
): VoiceCommandMatch | null {
  if (!rawTranscript || !rawTranscript.trim()) return null;

  const normalized = normalizeVoiceText(rawTranscript);

  for (const cmd of VOICE_COMMANDS) {
    if (cmd.context !== 'both' && cmd.context !== context) continue;

    for (const keyword of cmd.keywords) {
      const normKeyword = normalizeVoiceText(keyword);

      const isExact = normalized === normKeyword;
      const isPrefix = normalized.startsWith(normKeyword + ' ');
      const isSuffix = normalized.endsWith(' ' + normKeyword);
      const isContained = normalized.includes(normKeyword);

      if (isExact || isPrefix || isSuffix || isContained) {
        let feedbackMsg = '';
        switch (cmd.type) {
          case 'CLEAR_CHAT':
            feedbackMsg = 'Histórico da conversa limpo';
            break;
          case 'OPEN_SETTINGS':
            feedbackMsg = 'Painel de configurações aberto';
            break;
          case 'SEND_MESSAGE':
            feedbackMsg = 'Mensagem enviada para a Nexus';
            break;
          case 'CLOSE_CHAT':
            feedbackMsg = 'Janela de chat fechada';
            break;
          case 'SHOW_COMMANDS':
            feedbackMsg = 'Exibindo comandos de voz disponíveis';
            break;
          case 'NAV_HOME':
            feedbackMsg = 'Navegando para o Início';
            break;
          case 'NAV_TOOLS':
            feedbackMsg = 'Exibindo as 100 Ferramentas';
            break;
          case 'NAV_FAVORITES':
            feedbackMsg = 'Exibindo suas Ferramentas Favoritas';
            break;
          case 'NAV_HISTORY':
            feedbackMsg = 'Exibindo seu Histórico de Ferramentas';
            break;
          case 'NAV_TIMELINE':
            feedbackMsg = 'Exibindo evolução temporal de categorias com Recharts';
            break;
          case 'OPEN_SECURITY_SCANNER':
            feedbackMsg = 'Abrindo o Scanner Preditivo de Links Suspeitos (#079)';
            break;
          case 'NAV_PRICING':
            feedbackMsg = 'Navegando até a seção de Monetização e Planos';
            break;
        }

        return {
          type: cmd.type,
          label: cmd.label,
          feedbackMessage: feedbackMsg,
          matchedKeyword: keyword,
          originalTranscript: rawTranscript,
        };
      }
    }
  }

  return null;
}
