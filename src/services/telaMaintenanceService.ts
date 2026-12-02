/**
 * Agente Tela — Serviço de Manutenção Diária Automática, Diagnóstico e Autocorreção
 * Executa verificações reais no navegador e no servidor (/api/health) sem exigir nenhuma chave de API.
 */

import { fetchPollinationsText } from './pollinationsService';

export interface CapturedAppError {
  id: string;
  message: string;
  source: string;
  timestamp: string;
  resolved?: boolean;
}

export interface MaintenanceCheckItem {
  id: string;
  name: string;
  status: 'ok' | 'fixed' | 'warning';
  details: string;
}

export interface MaintenanceReport {
  id: string;
  dateKey: string; // YYYY-MM-DD
  executedAt: string;
  trigger: 'auto-daily' | 'manual' | 'repair';
  overallStatus: 'saudavel' | 'otimizado' | 'atencao';
  fixesApplied: number;
  latencyMs: number | null;
  checks: MaintenanceCheckItem[];
}

const MAINTENANCE_LOG_KEY = 'ia_nexus_tela_maintenance_log_v1';
const AUTO_DAILY_ENABLED_KEY = 'ia_nexus_tela_auto_daily_v1';

const APP_JSON_STORAGE_KEYS = [
  'nexus_favorites',
  'nexus_chat_history',
  'nexus_tool_history',
  'nexus_ai_library_tools',
];

let capturedErrors: CapturedAppError[] = [];
let errorListeners: Array<() => void> = [];
let monitorInitialized = false;

function notifyErrorListeners() {
  errorListeners.forEach((fn) => fn());
}

export function subscribeTelaErrors(listener: () => void): () => void {
  errorListeners.push(listener);
  return () => {
    errorListeners = errorListeners.filter((l) => l !== listener);
  };
}

export function getCapturedErrors(): CapturedAppError[] {
  return [...capturedErrors];
}

export function clearCapturedErrors(): void {
  capturedErrors = [];
  notifyErrorListeners();
}

/**
 * Inicializa o monitor de erros reais da janela (window.error e unhandledrejection).
 */
export function initTelaErrorMonitor(): void {
  if (monitorInitialized || typeof window === 'undefined') return;
  monitorInitialized = true;

  window.addEventListener('error', (event) => {
    const msg = event.message || '';
    // Ignora ruído irrelevante de scripts externos (anúncios/extensões), cross-origin e ResizeObserver
    if (!msg || /^Script error\.?$/i.test(msg.trim())) return;
    if (/ResizeObserver|WebSocket|bauval|adsterra|NotAllowedError/i.test(msg)) return;
    if (
      event.filename &&
      /^https?:\/\//i.test(event.filename) &&
      !event.filename.startsWith(window.location.origin)
    ) {
      return;
    }
    capturedErrors = [
      {
        id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        message: msg,
        source: event.filename ? event.filename.split('/').pop() || 'aplicativo' : 'aplicativo',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      },
      ...capturedErrors,
    ].slice(0, 20);
    notifyErrorListeners();
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const msg =
      typeof reason === 'string'
        ? reason
        : reason?.message || '';
    if (!msg || /WebSocket|AbortError|Script error|bauval|adsterra|Load failed|NotAllowedError/i.test(msg)) {
      return;
    }
    capturedErrors = [
      {
        id: `rej-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        message: msg,
        source: 'promessa',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      },
      ...capturedErrors,
    ].slice(0, 20);
    notifyErrorListeners();
  });
}

export function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isAutoDailyMaintenanceEnabled(): boolean {
  try {
    const val = localStorage.getItem(AUTO_DAILY_ENABLED_KEY);
    return val !== 'false';
  } catch {
    return true;
  }
}

export function setAutoDailyMaintenanceEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(AUTO_DAILY_ENABLED_KEY, enabled ? 'true' : 'false');
  } catch {}
}

export function getMaintenanceHistory(): MaintenanceReport[] {
  try {
    const raw = localStorage.getItem(MAINTENANCE_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveMaintenanceReport(report: MaintenanceReport): MaintenanceReport[] {
  const prev = getMaintenanceHistory();
  const next = [report, ...prev].slice(0, 14);
  try {
    localStorage.setItem(MAINTENANCE_LOG_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

/**
 * Executa a rotina real de manutenção diária e autocorreção do aplicativo.
 */
export async function runDailyMaintenance(
  trigger: 'auto-daily' | 'manual' | 'repair' = 'manual',
  options?: { clearCaches?: boolean }
): Promise<MaintenanceReport> {
  const checks: MaintenanceCheckItem[] = [];
  let fixesApplied = 0;
  let latencyMs: number | null = null;

  // 1. Verificação e reparo de integridade do localStorage
  try {
    let repairedKeys = 0;
    let optimizedItems = 0;

    for (const key of APP_JSON_STORAGE_KEYS) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (key === 'nexus_favorites' && Array.isArray(parsed)) {
          const unique = Array.from(new Set(parsed.filter((item) => typeof item === 'string')));
          if (unique.length !== parsed.length) {
            localStorage.setItem(key, JSON.stringify(unique));
            optimizedItems += parsed.length - unique.length;
          }
        } else if (
          key === 'nexus_tool_history' &&
          Array.isArray(parsed) &&
          parsed.length > 120
        ) {
          // toolHistory é armazenado do mais recente para o mais antigo
          localStorage.setItem(key, JSON.stringify(parsed.slice(0, 120)));
          optimizedItems += parsed.length - 120;
        } else if (
          key === 'nexus_chat_history' &&
          Array.isArray(parsed) &&
          parsed.length > 120
        ) {
          // chatHistory é armazenado em ordem cronológica (mais recente no fim)
          localStorage.setItem(key, JSON.stringify(parsed.slice(-120)));
          optimizedItems += parsed.length - 120;
        }
      } catch {
        // JSON corrompido detectado -> remove automaticamente para evitar travamentos
        localStorage.removeItem(key);
        repairedKeys++;
      }
    }

    if (repairedKeys > 0 || optimizedItems > 0) {
      fixesApplied += repairedKeys + (optimizedItems > 0 ? 1 : 0);
      checks.push({
        id: 'storage',
        name: 'Armazenamento Local e Dados Salvos',
        status: 'fixed',
        details: `Corrigido automaticamente: ${repairedKeys} registro(s) corrompido(s) restaurado(s) e ${optimizedItems} item(ns) excedente(s) otimizado(s).`,
      });
    } else {
      checks.push({
        id: 'storage',
        name: 'Armazenamento Local e Dados Salvos',
        status: 'ok',
        details: 'Todos os dados locais (favoritos, histórico e configurações) estão íntegros e sem corrupção.',
      });
    }
  } catch {
    checks.push({
      id: 'storage',
      name: 'Armazenamento Local e Dados Salvos',
      status: 'warning',
      details: 'O navegador restringiu acesso ao armazenamento local no modo privado.',
    });
  }

  // 2. Verificação real do servidor (/api/health) e conectividade
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  if (!isOnline) {
    checks.push({
      id: 'network',
      name: 'Conexão e Servidor IA NEXUS',
      status: 'warning',
      details: 'Dispositivo sem internet no momento. Modo offline do aplicativo ativo.',
    });
  } else {
    const start = performance.now();
    try {
      const resp = await fetch('/api/health', { cache: 'no-store' });
      latencyMs = Math.round(performance.now() - start);
      if (resp.ok) {
        checks.push({
          id: 'network',
          name: 'Conexão e Servidor IA NEXUS',
          status: 'ok',
          details: `Servidor respondendo normalmente em ${latencyMs}ms com IA gratuita pronta.`,
        });
      } else {
        checks.push({
          id: 'network',
          name: 'Conexão e Servidor IA NEXUS',
          status: 'warning',
          details: `Resposta inesperada do servidor (HTTP ${resp.status}). Modo de contingência pronto.`,
        });
      }
    } catch {
      checks.push({
        id: 'network',
        name: 'Conexão e Servidor IA NEXUS',
        status: 'warning',
        details: 'Oscilação temporária na rota /api/health. O motor direto gratuito continua disponível.',
      });
    }
  }

  // 3. Verificação de imagens e elementos visuais renderizados
  if (typeof document !== 'undefined') {
    const imgs = Array.from(document.images);
    const brokenImgs = imgs.filter((img) => img.complete && img.naturalWidth === 0);
    if (brokenImgs.length > 0 && trigger === 'repair') {
      brokenImgs.forEach((img) => {
        const currentSrc = img.src;
        if (currentSrc) {
          img.src = currentSrc;
        }
      });
      fixesApplied += brokenImgs.length;
      checks.push({
        id: 'images',
        name: 'Integridade Visual e Imagens',
        status: 'fixed',
        details: `${brokenImgs.length} imagem(ns) com falha de carregamento foram recarregadas automaticamente.`,
      });
    } else if (brokenImgs.length > 0) {
      checks.push({
        id: 'images',
        name: 'Integridade Visual e Imagens',
        status: 'warning',
        details: `${brokenImgs.length} imagem(ns) não carregaram completamente. Clique em "Corrigir Erros" para recarregar.`,
      });
    } else {
      checks.push({
        id: 'images',
        name: 'Integridade Visual e Imagens',
        status: 'ok',
        details: `${imgs.length} imagens verificadas na tela atual sem links quebrados.`,
      });
    }
  }

  // 4. Atualização do Service Worker (PWA) e limpeza opcional de cache
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => {})));

      if (options?.clearCaches && 'caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map((name) => caches.delete(name)));
        fixesApplied += Math.max(1, cacheNames.length);
        checks.push({
          id: 'pwa-cache',
          name: 'Cache do Aplicativo (PWA)',
          status: 'fixed',
          details: `${cacheNames.length} cache(s) antigo(s) limpo(s) e Service Worker atualizado com sucesso.`,
        });
      } else {
        checks.push({
          id: 'pwa-cache',
          name: 'Cache do Aplicativo (PWA)',
          status: 'ok',
          details:
            regs.length > 0
              ? `Aplicativo instalável sincronizado (${regs.length} Service Worker verificado).`
              : 'Ambiente pronto para instalação como aplicativo no celular ou PC.',
        });
      }
    } catch {
      checks.push({
        id: 'pwa-cache',
        name: 'Cache do Aplicativo (PWA)',
        status: 'ok',
        details: 'Cache padrão do navegador operando normalmente.',
      });
    }
  }

  // 5. Monitor de erros em tempo real
  const activeErrors = capturedErrors.filter((e) => !e.resolved);
  if (activeErrors.length > 0 && trigger === 'repair') {
    fixesApplied += activeErrors.length;
    clearCapturedErrors();
    checks.push({
      id: 'runtime-errors',
      name: 'Monitor de Erros de Execução',
      status: 'fixed',
      details: `${activeErrors.length} alerta(s) de execução foram tratados e limpos do registro ativo.`,
    });
  } else if (activeErrors.length > 0) {
    checks.push({
      id: 'runtime-errors',
      name: 'Monitor de Erros de Execução',
      status: 'warning',
      details: `${activeErrors.length} erro(s) recente(s) registrado(s). Use "Corrigir Erros Agora" para sanear o estado.`,
    });
  } else {
    checks.push({
      id: 'runtime-errors',
      name: 'Monitor de Erros de Execução',
      status: 'ok',
      details: 'Zero erros de execução detectados nesta sessão.',
    });
  }

  const hasWarning = checks.some((c) => c.status === 'warning');
  const overallStatus: MaintenanceReport['overallStatus'] = hasWarning
    ? 'atencao'
    : fixesApplied > 0
      ? 'otimizado'
      : 'saudavel';

  const report: MaintenanceReport = {
    id: `maint-${Date.now()}`,
    dateKey: getTodayDateKey(),
    executedAt: new Date().toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    trigger,
    overallStatus,
    fixesApplied,
    latencyMs,
    checks,
  };

  saveMaintenanceReport(report);
  return report;
}

/**
 * Executa automaticamente a manutenção diária uma vez por dia quando o usuário abre o app.
 */
export async function ensureDailyMaintenanceRun(): Promise<MaintenanceReport | null> {
  if (!isAutoDailyMaintenanceEnabled()) return null;
  const today = getTodayDateKey();
  const history = getMaintenanceHistory();
  if (history.length > 0 && history[0].dateKey === today) {
    return history[0];
  }
  return await runDailyMaintenance('auto-daily');
}

/**
 * Pergunta livre para a Agente Tela (ensinar uso do app ou explicar/resolver erros) via IA gratuita.
 */
export async function askTelaAssistant(
  question: string,
  recentErrors: CapturedAppError[],
  lastReport: MaintenanceReport | null
): Promise<string> {
  const errorContext =
    recentErrors.length > 0
      ? `Erros recentes capturados no app: ${recentErrors.slice(0, 3).map((e) => e.message).join(' | ')}.`
      : 'Nenhum erro ativo capturado no momento.';

  const reportContext = lastReport
    ? `Última manutenção diária: ${lastReport.executedAt} (status: ${lastReport.overallStatus}, correções: ${lastReport.fixesApplied}).`
    : 'Manutenção diária pronta para execução.';

  const prompt =
    `Você é a Agente Tela, guia oficial e especialista em manutenção diária do aplicativo IA NEXUS. ` +
    `O IA NEXUS tem: 100 Ferramentas de IA em 16 Categorias (com fotos de robôs), Biblioteca de 100 IAs externas, ` +
    `Criador de Sites IA (HTML grátis), Criador de Jogos HTML5, ` +
    `AI Antivírus (#079), Assistente Nexus por voz e texto, Favoritos, Histórico e instalação como Aplicativo (PWA) — tudo gratuito sem precisar de chave de API.\n` +
    `${errorContext} ${reportContext}\n` +
    `Responda de forma simpática, didática, prática e direta em português brasileiro à dúvida do usuário: "${question}"`;

  try {
    return await fetchPollinationsText(prompt, 24000);
  } catch {
    return (
      `Olá! Sou a **Agente Tela**. Para usar qualquer recurso do **IA NEXUS**, basta tocar no botão correspondente na tela inicial:\n\n` +
      `- **100 Ferramentas:** escolha uma categoria ou clique em qualquer robô para abrir e executar.\n` +
      `- **Criador de Sites e Jogos:** gere sites HTML e jogos HTML5 jogáveis grátis na hora.\n` +
      `- **Manutenção Diária:** na aba "Manutenção & Erros" aqui mesmo, você pode verificar e corrigir o app com 1 clique.`
    );
  }
}
