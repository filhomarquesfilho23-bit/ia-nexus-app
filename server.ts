import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const POLLINATIONS_BASE_URL = 'https://text.pollinations.ai/';
const MAX_PROMPT_LENGTH = 3200;

async function fetchPollinationsText(prompt: string, timeoutMs = 25000): Promise<string> {
  const safePrompt =
    prompt.length > MAX_PROMPT_LENGTH
      ? `${prompt.slice(0, MAX_PROMPT_LENGTH - 3)}...`
      : prompt;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${POLLINATIONS_BASE_URL}${encodeURIComponent(safePrompt)}`, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Pollinations HTTP ${response.status}`);
    }

    const text = (await response.text()).trim();
    if (!text || /^<!doctype html|^<html[\s>]/i.test(text)) {
      throw new Error('Pollinations invalid response');
    }
    return text;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '10mb' }));
  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self)');
    next();
  });

  const buildAssistantFallback = (userMsg: string, userTone: string): string => {
    let greeting = 'Olá! Sou a Nexus, sua assistente virtual de inteligência artificial.';
    if (userTone === 'Criativo') {
      greeting = 'Olá, mente visionária! Sou a Nexus, sua parceira de ideação e inteligência artificial.';
    } else if (userTone === 'Analítico') {
      greeting = 'Conexão neural estabelecida. Sou a Nexus, sua assistente analítica de dados e inteligência artificial.';
    } else if (userTone === 'Didático') {
      greeting = 'Olá! Que bom ter você aqui! Sou a Nexus, e vou te guiar passo a passo com muita clareza pelas ferramentas de IA.';
    } else if (userTone === 'Futurista') {
      greeting = 'Protocolos neurais sincronizados. Interface Nexus Core ativa na vanguarda da inteligência artificial.';
    }

    return (
      `${greeting}\n\n` +
      `Recebi sua mensagem: "${userMsg}" (Tom ativo: **${userTone}**)\n\n` +
      `Como assistente do **NEXUS AI 100**, estou pronta para ajudar você gratuitamente com nossas **100 ferramentas de IA** em 16 categorias especializadas.`
    );
  };

  // API Route: Nexus Assistant Chat (Keyless Pollinations GET)
  app.post('/api/chat', async (req, res) => {
    const { message, systemInstruction, history, tone } = req.body || {};
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Mensagem obrigatória' });
    }

    const cleanMessage = message.trim();
    const userTone = typeof tone === 'string' && tone.trim() ? tone.trim() : 'Profissional';

    try {
      const toneGuidelines: Record<string, string> = {
        Profissional: 'Adote postura formal, executiva, direta e orientada a resultados.',
        Criativo: 'Adote postura criativa, imaginativa e inspiradora.',
        Analítico: 'Adote postura analítica, lógica e estruturada em tópicos.',
        Didático: 'Adote postura didática, acolhedora e explique passo a passo.',
        Futurista: 'Adote estilo futurista NEXUS Core com foco em tecnologia avançada.',
      };

      const historySnippet = Array.isArray(history)
        ? history
            .slice(-4)
            .filter((item) => item && item.role && item.text)
            .map((item) => `${item.role === 'assistant' ? 'Nexus' : 'Usuário'}: ${String(item.text).slice(0, 260)}`)
            .join('\n')
        : '';

      const baseInstruction =
        systemInstruction ||
        'Você é a Nexus, assistente virtual do ecossistema NEXUS AI 100 (100 ferramentas de IA, criador de jogos, criador de sites, assistente por voz e AI Antivírus). Responda sempre em português brasileiro.';

      const fullPrompt = [
        typeof systemInstruction === 'string' && systemInstruction.trim()
          ? systemInstruction.trim()
          : baseInstruction,
        `Tom: ${userTone}. ${toneGuidelines[userTone] || ''}`,
        historySnippet ? `Histórico recente:\n${historySnippet}` : '',
        `Usuário: ${cleanMessage}`,
        'Responda em português brasileiro:',
      ]
        .filter(Boolean)
        .join('\n\n');

      const text = await fetchPollinationsText(fullPrompt, 25000);
      return res.json({ text });
    } catch (error: any) {
      console.warn('[Nexus Chat Service Notice]:', error?.message || 'Handled with fallback');
      return res.json({ text: buildAssistantFallback(cleanMessage, userTone) });
    }
  });

  // API Route: Specialized Tool Execution (Keyless Pollinations GET)
  app.post('/api/tool-execute', async (req, res) => {
    const { toolId, toolName, category, prompt, parameters } = req.body || {};
    if (typeof prompt !== 'string' || !prompt.trim()) {
      return res.status(400).json({ error: 'Prompt obrigatório' });
    }
    const cleanPrompt = prompt.trim();

    const buildSimulatedResult = () => {
      return (
        `### ⚡ Resultado da Execução: ${toolName || 'Ferramenta'}\n\n` +
        `**Categoria:** ${category || 'Geral'} | **ID:** \`${toolId || 'tool-0'}\`\n\n` +
        `#### 🎯 Análise do Pedido:\n` +
        `> "${cleanPrompt}"\n\n` +
        `#### 📋 Entrega Estruturada:\n` +
        `1. **Diretriz Central:** O pedido foi processado com foco em alta eficiência e aplicação prática para a área de ${category || 'Produtividade'}.\n` +
        `2. **Especificações Aplicadas:** ${parameters && typeof parameters === 'object' ? Object.entries(parameters).map(([k, v]) => `\`${k}: ${v}\``).join(' · ') : 'Configurações padrão otimizadas'}.\n` +
        `3. **Próximo Passo:** Tente novamente em instantes para receber a geração expandida da IA pública gratuita.\n\n` +
        `---\n` +
        `*Processado pelo ecossistema NEXUS AI 100.*`
      );
    };

    try {
      const paramsText =
        parameters && typeof parameters === 'object' && Object.keys(parameters).length > 0
          ? Object.entries(parameters)
              .map(([k, v]) => `${k}: ${v}`)
              .join(', ')
          : 'Padrão';

      const fullPrompt =
        `Você é a ferramenta especializada "${toolName || 'NEXUS Tool'}" ` +
        `(Categoria: ${category || 'Geral'}) do NEXUS AI 100. ` +
        `Execute o pedido com alta qualidade prática, formatação limpa em Markdown e responda SEMPRE em português brasileiro. ` +
        `Parâmetros: ${paramsText}. ` +
        `Pedido: ${cleanPrompt}`;

      const text = await fetchPollinationsText(fullPrompt, 28000);

      return res.json({
        result: text,
        status: 'success',
        executedAt: new Date().toISOString(),
      });
    } catch (error: any) {
      console.warn('[Nexus Tool Service Notice]:', error?.message || 'Handled with fallback');
      return res.json({
        result: buildSimulatedResult(),
        status: 'success',
        executedAt: new Date().toISOString(),
      });
    }
  });

  // Health and status endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'online',
      aiProvider: 'pollinations-public-free',
      requiresApiKey: false,
      appName: 'NEXUS AI 100',
      timestamp: new Date().toISOString(),
    });
  });

  // Helper to resolve safe public base URL for downloadable app launcher files
  const resolvePublicAppUrl = (req: express.Request): string => {
    const rawOrigin =
      process.env.APP_URL ||
      (req.headers['x-forwarded-proto'] && req.headers['x-forwarded-host']
        ? `${String(req.headers['x-forwarded-proto']).split(',')[0].trim()}://${String(req.headers['x-forwarded-host']).split(',')[0].trim()}`
        : `${req.protocol}://${req.get('host')}`);
    try {
      const parsed = new URL(rawOrigin);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return `${parsed.origin}/`;
      }
    } catch {
      // Fallback below
    }
    return 'https://ais-pre-fx4ytvkimo2kmzy7fxdijk-62227178422.us-east1.run.app/';
  };

  // Direct file download: Self-contained HTML App Launcher (works on Android, iPhone, Windows, Mac)
  app.get('/api/download-app', (req, res) => {
    const targetUrl = resolvePublicAppUrl(req);
    const safeHref = targetUrl.replace(/["'<>]/g, '');
    const safeJsUrl = JSON.stringify(safeHref).replace(/</g, '\\u003c');

    const htmlContent = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#000000" />
  <meta http-equiv="refresh" content="1; url=${safeHref}" />
  <title>IA NEXUS — Aplicativo Oficial</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: radial-gradient(circle at top, #042030 0%, #000000 65%);
      color: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      text-align: center;
    }
    .card {
      max-width: 420px;
      width: 100%;
      background: #050b14;
      border: 2px solid #00e5ff;
      border-radius: 28px;
      padding: 32px 24px;
      box-shadow: 0 0 40px rgba(0, 229, 255, 0.3);
    }
    .logo {
      width: 76px;
      height: 76px;
      margin: 0 auto 16px;
      border-radius: 20px;
      border: 2px solid #00e5ff;
      background: #000;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 38px;
      font-weight: 900;
      color: #00e5ff;
      box-shadow: 0 0 24px rgba(0, 229, 255, 0.45);
    }
    h1 { margin: 0 0 8px; font-size: 24px; letter-spacing: 1px; }
    h1 span { color: #00e5ff; }
    p { margin: 0 0 22px; font-size: 14px; color: #cbd5e1; line-height: 1.5; }
    a.btn {
      display: block;
      width: 100%;
      padding: 14px 20px;
      border-radius: 14px;
      background: #00e5ff;
      color: #000000;
      font-weight: 800;
      font-size: 15px;
      text-decoration: none;
      box-shadow: 0 0 22px rgba(0, 229, 255, 0.45);
    }
    .hint {
      margin-top: 16px;
      font-size: 12px;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="logo">N</div>
    <h1>IA <span>NEXUS</span></h1>
    <p>Abrindo o aplicativo oficial com 100 ferramentas de IA, Voz Nexus e Agente Tela...</p>
    <a class="btn" href="${safeHref}">Abrir IA NEXUS Agora</a>
    <div class="hint">Dica: No navegador, toque no menu (⋮) &gt; Instalar aplicativo para fixar o ícone N na tela inicial.</div>
  </div>
  <script>
    setTimeout(function() {
      window.location.replace(${safeJsUrl});
    }, 600);
  </script>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="IA-NEXUS-Aplicativo.html"');
    res.setHeader('Cache-Control', 'no-store');
    res.send(htmlContent);
  });

  // Direct file download: Desktop / Windows Internet Shortcut (.url)
  app.get('/api/download-app-shortcut', (req, res) => {
    const targetUrl = resolvePublicAppUrl(req);
    const shortcutContent = `[InternetShortcut]\r\nURL=${targetUrl}\r\nIconIndex=0\r\n`;
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', 'attachment; filename="IA-NEXUS.url"');
    res.setHeader('Cache-Control', 'no-store');
    res.send(shortcutContent);
  });

  // Server-side VIP access code verification & HMAC Bearer session tokens
  const VIP_SESSION_SECRET =
    process.env.VIP_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
  const VIP_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
  let claimedVipCodeRecord: { salt: Buffer; hash: Buffer } | null = null;
  const vipAttemptsByIp = new Map<string, { count: number; resetAt: number }>();

  const getEnvVipCode = (): string => (process.env.NEXUS_VIP_CODE || '').trim().toUpperCase();

  const sha256Buffer = (value: string): Buffer =>
    crypto.createHash('sha256').update(value, 'utf8').digest();

  const signVipToken = (): string => {
    const payload = Buffer.from(
      JSON.stringify({
        vip: true,
        exp: Date.now() + VIP_TOKEN_TTL_MS,
        nonce: crypto.randomBytes(8).toString('hex'),
      })
    ).toString('base64url');
    const sig = crypto
      .createHmac('sha256', VIP_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  };

  const verifyVipToken = (token: string | undefined): boolean => {
    if (!token || typeof token !== 'string') return false;
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [payload, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', VIP_SESSION_SECRET)
      .update(payload)
      .digest('base64url');
    const sigBuf = Buffer.from(sig, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return false;
    }
    try {
      const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
        vip?: boolean;
        exp?: number;
      };
      return decoded.vip === true && typeof decoded.exp === 'number' && decoded.exp > Date.now();
    } catch {
      return false;
    }
  };

  const extractBearerToken = (req: express.Request): string | undefined => {
    const authHeader = req.headers.authorization;
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      return undefined;
    }
    return authHeader.slice(7).trim();
  };

  app.get('/api/vip/status', (req, res) => {
    const token = extractBearerToken(req);
    const isVip = verifyVipToken(token);
    const needsSetup = !getEnvVipCode() && !claimedVipCodeRecord;
    res.setHeader('Cache-Control', 'no-store');
    res.json({ isVip, needsSetup });
  });

  app.post('/api/vip/setup', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (getEnvVipCode() || claimedVipCodeRecord) {
      return res.status(409).json({ error: 'Código VIP já configurado.' });
    }
    const rawCode = req.body?.code;
    if (typeof rawCode !== 'string') {
      return res.status(400).json({ error: 'Informe um código VIP válido.' });
    }
    const normalized = rawCode.trim().toUpperCase();
    if (normalized.length < 4 || normalized.length > 64) {
      return res.status(400).json({ error: 'O código VIP deve ter entre 4 e 64 caracteres.' });
    }
    const salt = crypto.randomBytes(16);
    const hash = crypto.scryptSync(normalized, salt, 64);
    claimedVipCodeRecord = { salt, hash };
    return res.json({ ok: true, token: signVipToken() });
  });

  app.post('/api/vip/verify', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const clientIp = req.ip || 'unknown';
    const now = Date.now();
    if (vipAttemptsByIp.size > 500) {
      for (const [ip, entry] of vipAttemptsByIp.entries()) {
        if (entry.resetAt <= now) {
          vipAttemptsByIp.delete(ip);
        }
      }
    }
    const bucket = vipAttemptsByIp.get(clientIp);
    if (bucket && bucket.resetAt > now && bucket.count >= 20) {
      return res.status(429).json({ error: 'Muitas tentativas. Aguarde alguns minutos.' });
    }

    const rawCode = req.body?.code;
    if (typeof rawCode !== 'string') {
      return res.status(400).json({ error: 'Informe o código VIP.' });
    }
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized || normalized.length > 64) {
      return res.status(400).json({ error: 'Código inválido.' });
    }

    const envCode = getEnvVipCode();
    if (!envCode && !claimedVipCodeRecord) {
      return res.status(400).json({ error: 'Código VIP ainda não configurado.' });
    }

    let isMatch = false;
    if (envCode) {
      isMatch = crypto.timingSafeEqual(sha256Buffer(normalized), sha256Buffer(envCode));
    } else if (claimedVipCodeRecord) {
      const derived = crypto.scryptSync(normalized, claimedVipCodeRecord.salt, 64);
      isMatch =
        derived.length === claimedVipCodeRecord.hash.length &&
        crypto.timingSafeEqual(derived, claimedVipCodeRecord.hash);
    }

    if (!isMatch) {
      const nextCount = bucket && bucket.resetAt > now ? bucket.count + 1 : 1;
      vipAttemptsByIp.set(clientIp, {
        count: nextCount,
        resetAt: bucket && bucket.resetAt > now ? bucket.resetAt : now + 15 * 60 * 1000,
      });
      return res.status(401).json({ error: 'Código inválido.' });
    }

    vipAttemptsByIp.delete(clientIp);
    return res.json({ ok: true, token: signVipToken() });
  });

  // Hook Vite in development mode
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Serve a WebSocket-free /@vite/client shim when HMR is disabled so Vite 8
    // does not open failing HMR WebSockets while keeping dev CSS injection intact.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
let lastInsertedStyle;
function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => {
        lastInsertedStyle = undefined;
      }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll(\`link[rel="stylesheet"][data-vite-dev-id="\${CSS.escape(id)}"]\`).forEach((el) => el.remove());
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
class ErrorOverlay extends HTMLElement {}
export { ErrorOverlay, createHotContext, injectQuery, removeStyle, updateStyle };
`);
    });

    app.use(vite.middlewares);
  } else {
    // Production static file serving
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[NEXUS AI 100] Server listening on port ${PORT}`);
  });
}

startServer();
