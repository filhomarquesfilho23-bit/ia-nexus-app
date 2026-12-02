/**
 * Utilitário de Voz do NEXUS (Web Speech Synthesis API - 100% nativo e gratuito).
 * Converte respostas Markdown em fala natural em Português do Brasil (pt-BR),
 * sem ler símbolos como #, *, `, URLs ou blocos de código gigantes.
 */

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stripMarkdownForSpeech(rawText: string, maxChars = 700): string {
  if (!rawText) return '';

  let clean = rawText
    // Substitui blocos de código extensos por aviso falado amigável
    .replace(/```[\s\S]*?```/g, ' Código exibido na tela. ')
    // Remove imagens markdown ![alt](url)
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    // Links markdown [texto](url) -> texto
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove URLs cruas
    .replace(/https?:\/\/\S+/g, '')
    // Remove símbolos de markdown (#, *, _, ~, `, >, |)
    .replace(/[#*_~`>|]+/g, ' ')
    // Remove marcações de lista no início da linha
    .replace(/^\s*[-+•]\s+/gm, '')
    // Remove emojis excessivos que travam alguns sintetizadores
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    // Normaliza quebras de linha em pausas
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ', ')
    // Normaliza espaços múltiplos
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (clean.length > maxChars) {
    const sliced = clean.slice(0, maxChars);
    const lastPunct = Math.max(
      sliced.lastIndexOf('.'),
      sliced.lastIndexOf('!'),
      sliced.lastIndexOf('?')
    );
    clean =
      (lastPunct > maxChars * 0.45 ? sliced.slice(0, lastPunct + 1) : sliced.trim() + '.') +
      ' O resultado completo está exibido na tela.';
  }

  return clean;
}

let activeUtterance: SpeechSynthesisUtterance | null = null;
let speakTimer: number | null = null;

/**
 * Desbloqueia a síntese de voz em celulares Android/iOS dentro do toque do usuário.
 */
export function unlockNexusVoice(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.getVoices();
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    const silent = new SpeechSynthesisUtterance(' ');
    silent.lang = 'pt-BR';
    silent.volume = 0;
    silent.rate = 10;
    window.speechSynthesis.speak(silent);
  } catch {
    // Ignora caso o navegador não permita desbloqueio silencioso
  }
}

export function stopNexusSpeech(): void {
  if (speakTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(speakTimer);
    speakTimer = null;
  }
  activeUtterance = null;
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignora erros de cancelamento
  }
}

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  maxChars?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speakAsNexus(text: string, options?: SpeakOptions): boolean {
  if (!isSpeechSynthesisSupported()) return false;

  const cleanText = stripMarkdownForSpeech(text, options?.maxChars ?? 700);
  if (!cleanText) return false;

  try {
    if (speakTimer !== null) {
      window.clearTimeout(speakTimer);
      speakTimer = null;
    }

    const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
    if (wasBusy) {
      window.speechSynthesis.cancel();
    }

    const startNow = () => {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'pt-BR';
        utterance.volume = 1;
        utterance.rate = options?.rate ?? 1.02;
        utterance.pitch = options?.pitch ?? 1.0;

        // Seleciona a melhor voz pt-BR disponível no dispositivo
        const voices = window.speechSynthesis.getVoices();
        const ptVoice =
          voices.find((v) => v.lang.toLowerCase() === 'pt-br' && /google|microsoft|luciana|francisca|maria/i.test(v.name)) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('pt-br')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('pt'));

        if (ptVoice) {
          utterance.voice = ptVoice;
        }

        activeUtterance = utterance;
        utterance.onstart = () => options?.onStart?.();
        utterance.onend = () => {
          if (activeUtterance === utterance) activeUtterance = null;
          options?.onEnd?.();
        };
        utterance.onerror = () => {
          if (activeUtterance === utterance) activeUtterance = null;
          options?.onEnd?.();
        };

        window.speechSynthesis.speak(utterance);
      } catch {
        options?.onEnd?.();
      }
    };

    // No Chrome Android, aguardar 50ms após cancel() evita que a nova fala seja descartada
    if (wasBusy) {
      speakTimer = window.setTimeout(() => {
        speakTimer = null;
        startNow();
      }, 50);
    } else {
      startNow();
    }

    return true;
  } catch {
    options?.onEnd?.();
    return false;
  }
}

/**
 * Normaliza URLs ditadas por voz em português ("google ponto com" -> "google.com")
 */
export function normalizeSpokenUrl(spoken: string): string {
  return spoken
    .trim()
    .toLowerCase()
    .replace(/\s+ponto\s+/g, '.')
    .replace(/\s+barra\s+/g, '/')
    .replace(/\s+arroba\s+/g, '@')
    .replace(/\s+hífen\s+|\s+traço\s+/g, '-')
    .replace(/^acessar\s+|^verificar\s+|^analisar\s+|^escanear\s+/i, '')
    .replace(/\s+/g, '');
}
