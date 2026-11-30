/**
 * NEXUS AI 100 - Motor Público Gratuito de IA (100% Sem Chave de API)
 * Todas as requisições de inteligência artificial (Criador de Jogos HTML5,
 * Criador de Sites IA, AI Antivírus, Assistente por Voz e 100 Ferramentas IA)
 * usam exclusivamente fetch GET em https://text.pollinations.ai/{encodeURIComponent(prompt)}.
 */

export interface ChatHistoryEntry {
  role: 'user' | 'assistant';
  text: string;
}

export interface NexusChatOptions {
  message: string;
  history?: ChatHistoryEntry[];
  tone?: string;
  customSystemInstruction?: string;
}

export interface ToolExecutionOptions {
  toolId: string;
  toolName: string;
  category: string;
  prompt: string;
  parameters?: Record<string, string>;
}

export interface SiteBuilderOptions {
  siteName: string;
  businessType: string;
  description: string;
  visualStyle: string;
}

export interface GameBuilderOptions {
  gameTitle: string;
  gameGenre: string;
  gameIdea: string;
  difficulty: string;
}

const POLLINATIONS_BASE_URL = 'https://text.pollinations.ai/';
const MAX_PROMPT_LENGTH = 3200;

const TONE_GUIDELINES: Record<string, string> = {
  Profissional: 'Adote tom formal, executivo, claro e orientado a resultados.',
  Criativo: 'Adote tom criativo, inspirador e inovador, explorando ideias originais.',
  Analítico: 'Adote tom lógico, estruturado e objetivo, organizando prós, contras e dados.',
  Didático: 'Explique passo a passo com clareza pedagógica e exemplos fáceis de entender.',
  Futurista: 'Adote estilo futurista NEXUS Core, tecnológico, preciso e elegante.',
};

/**
 * Chamada gratuita sem chave à API pública Pollinations AI via fetch GET.
 */
export async function fetchPollinationsText(prompt: string, timeoutMs = 28000): Promise<string> {
  const safePrompt =
    prompt.length > MAX_PROMPT_LENGTH
      ? `${prompt.slice(0, MAX_PROMPT_LENGTH - 3)}...`
      : prompt;

  const url = POLLINATIONS_BASE_URL + encodeURIComponent(safePrompt);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const text = (await response.text()).trim();
    if (!text) {
      throw new Error('Resposta vazia da IA');
    }

    return text;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Envia uma mensagem para o Assistente NEXUS (chat e assistente por voz)
 * usando exclusivamente https://text.pollinations.ai/{encodeURIComponent(prompt)} via fetch GET.
 */
export async function sendChatMessageWithPollinations(options: NexusChatOptions): Promise<string> {
  const { message, history = [], tone = 'Profissional', customSystemInstruction } = options;

  const toneNote = TONE_GUIDELINES[tone] || TONE_GUIDELINES.Profissional;
  const recentHistory = history
    .slice(-4)
    .map((h) => `${h.role === 'assistant' ? 'Nexus' : 'Usuário'}: ${h.text.slice(0, 260)}`)
    .join('\n');

  const baseSystem =
    customSystemInstruction ||
    'Você é a Nexus, assistente inteligente do ecossistema NEXUS AI 100 (100 ferramentas de IA, criador de jogos HTML5, criador de sites, assistente por voz e AI Antivírus). Responda sempre em português brasileiro, de forma clara, completa e organizada.';

  const fullPrompt = [
    baseSystem,
    `Tom: ${tone}. ${toneNote}`,
    recentHistory ? `Histórico recente:\n${recentHistory}` : '',
    `Usuário: ${message}`,
    'Responda em português brasileiro:',
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    return await fetchPollinationsText(fullPrompt);
  } catch (err) {
    console.warn('[NexusAI] Chamada direta Pollinations indisponível, tentando rota local:', err);
  }

  try {
    const proxyResponse = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        tone,
        history: history.slice(-4),
      }),
    });

    if (proxyResponse.ok) {
      const proxyData = await proxyResponse.json();
      if (proxyData.text) {
        return proxyData.text;
      }
    }
  } catch (err) {
    console.warn('[NexusAI] Rota /api/chat indisponível:', err);
  }

  return (
    `Olá! Sou a **Nexus**, assistente do ecossistema **NEXUS AI 100**.\n\n` +
    `Recebi sua solicitação no modo **${tone}**: "${message}".\n\n` +
    `Houve uma oscilação momentânea de rede no motor público gratuito. Envie novamente em alguns segundos ou explore qualquer uma das **100 ferramentas** no catálogo.`
  );
}

/**
 * Executa qualquer uma das 100 ferramentas do catálogo via Pollinations GET gratuito sem chave.
 */
export async function executeToolWithPollinations(options: ToolExecutionOptions): Promise<string> {
  const { toolId, toolName, category, prompt, parameters } = options;

  const paramsText =
    parameters && Object.keys(parameters).length > 0
      ? Object.entries(parameters)
          .map(([k, v]) => `${k}: ${v}`)
          .join(', ')
      : 'Padrão';

  const fullPrompt =
    `Você é a ferramenta "${toolName}" (Categoria: ${category}) do aplicativo NEXUS AI 100. ` +
    `Responda SEMPRE em português brasileiro com clareza, profundidade prática e formatação limpa em Markdown. ` +
    `Parâmetros escolhidos: ${paramsText}. ` +
    `Pedido do usuário: ${prompt}`;

  try {
    return await fetchPollinationsText(fullPrompt, 30000);
  } catch (err) {
    console.warn('[NexusAI] Chamada direta da ferramenta indisponível, tentando rota /api/tool-execute:', err);
  }

  const response = await fetch('/api/tool-execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      toolId,
      toolName,
      category,
      prompt,
      parameters,
    }),
  });

  const data = await response.json();
  if (!response.ok || !data.result) {
    throw new Error(data.error || 'Não foi possível concluir a execução da ferramenta.');
  }

  return data.result;
}

/**
 * Análise neural complementar para o AI Antivírus / Scanner de Links (#079)
 * via Pollinations GET gratuito sem chave.
 */
export async function analyzeSecurityWithPollinations(
  url: string,
  riskScore: number,
  riskLevel: 'safe' | 'warning' | 'dangerous',
  detectedIssues: string[]
): Promise<string> {
  const issuesSummary = detectedIssues.slice(0, 4).join('; ');
  const prompt =
    `Você é o AI Antivírus do NEXUS AI 100. Analise em português brasileiro, de forma objetiva em 3 a 4 frases, ` +
    `a segurança do link "${url}". Pontuação heurística: ${riskScore}/100 (nível: ${riskLevel}). ` +
    `Sinais encontrados: ${issuesSummary}. Dê um parecer prático e claro sobre o que o usuário deve fazer.`;

  return await fetchPollinationsText(prompt, 20000);
}

function escapeHtmlSafe(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractCleanHtml(raw: string): string | null {
  let cleaned = raw.trim();
  const fenced = cleaned.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    cleaned = fenced[1].trim();
  }
  const docIdx = cleaned.search(/<!doctype\s+html|<html/i);
  if (docIdx >= 0) {
    cleaned = cleaned.slice(docIdx);
    const endIdx = cleaned.toLowerCase().lastIndexOf('</html>');
    if (endIdx >= 0) {
      cleaned = cleaned.slice(0, endIdx + '</html>'.length);
    }
    return cleaned.trim();
  }
  return null;
}

function buildFallbackPortugueseSiteHtml(options: SiteBuilderOptions): string {
  const safeName = escapeHtmlSafe(options.siteName || 'Meu Projeto');
  const safeType = escapeHtmlSafe(options.businessType || 'Tecnologia & Inovação');
  const safeDesc = escapeHtmlSafe(
    options.description || 'Soluções modernas e eficientes criadas para impulsionar seus resultados digitais.'
  );
  const safeStyle = escapeHtmlSafe(options.visualStyle || 'Futurista Neon');

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName} — ${safeType}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      background: #03070d;
      color: #f1f5f9;
      line-height: 1.6;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem 6%;
      border-bottom: 1px solid rgba(0, 229, 255, 0.25);
      background: rgba(0, 0, 0, 0.85);
      position: sticky;
      top: 0;
    }
    .brand { font-weight: 800; font-size: 1.25rem; color: #00e5ff; letter-spacing: 0.05em; }
    nav a { color: #cbd5e1; text-decoration: none; margin-left: 1.5rem; font-size: 0.9rem; }
    nav a:hover { color: #00e5ff; }
    .hero {
      text-align: center;
      padding: 5rem 6% 4rem;
      background: radial-gradient(circle at top, rgba(0, 229, 255, 0.18), transparent 60%);
    }
    .badge {
      display: inline-block;
      padding: 0.35rem 0.9rem;
      border-radius: 999px;
      border: 1px solid rgba(0, 229, 255, 0.5);
      color: #00e5ff;
      font-size: 0.78rem;
      margin-bottom: 1.2rem;
    }
    h1 { font-size: clamp(2rem, 5vw, 3.4rem); font-weight: 900; margin-bottom: 1rem; }
    .hero p { max-width: 680px; margin: 0 auto 2rem; color: #94a3b8; font-size: 1.05rem; }
    .cta {
      display: inline-block;
      padding: 0.9rem 1.8rem;
      background: #00e5ff;
      color: #000;
      font-weight: 800;
      border-radius: 12px;
      text-decoration: none;
      box-shadow: 0 0 24px rgba(0, 229, 255, 0.4);
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
      padding: 3rem 6%;
      max-width: 1120px;
      margin: 0 auto;
    }
    .card {
      background: #050b14;
      border: 1px solid rgba(0, 229, 255, 0.3);
      border-radius: 16px;
      padding: 1.6rem;
    }
    .card h3 { color: #00e5ff; margin-bottom: 0.6rem; font-size: 1.1rem; }
    .card p { color: #cbd5e1; font-size: 0.92rem; }
    footer {
      text-align: center;
      padding: 2rem 6%;
      border-top: 1px solid rgba(0, 229, 255, 0.15);
      color: #64748b;
      font-size: 0.85rem;
      margin-top: 2rem;
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">${safeName}</div>
    <nav>
      <a href="#solucoes">Soluções</a>
      <a href="#sobre">Sobre</a>
      <a href="#contato">Contato</a>
    </nav>
  </header>

  <section class="hero">
    <span class="badge">${safeType} · Estilo ${safeStyle}</span>
    <h1>Bem-vindo à ${safeName}</h1>
    <p>${safeDesc}</p>
    <a href="#contato" class="cta">Falar com Nossa Equipe</a>
  </section>

  <section id="solucoes" class="grid">
    <div class="card">
      <h3>Experiência Moderna</h3>
      <p>Interface responsiva pensada para celulares e computadores com foco em clareza e conversão.</p>
    </div>
    <div class="card">
      <h3>Atendimento Ágil</h3>
      <p>Canais diretos de contato e apresentação clara dos diferenciais do seu negócio em ${safeType}.</p>
    </div>
    <div class="card">
      <h3>Pronto para Publicar</h3>
      <p>Código HTML5 completo e leve, pronto para personalizar, hospedar e compartilhar com clientes.</p>
    </div>
  </section>

  <section id="contato" class="hero" style="padding-top: 2rem;">
    <h2 style="margin-bottom: 0.75rem;">Vamos começar seu projeto?</h2>
    <p>Entre em contato para conhecer nossos planos, serviços e atendimento personalizado.</p>
    <a href="mailto:contato@exemplo.com" class="cta">Solicitar Atendimento</a>
  </section>

  <footer>
    &copy; ${new Date().getFullYear()} ${safeName} — Todos os direitos reservados.
  </footer>
</body>
</html>`;
}

/**
 * Gera código HTML completo de um site em português usando exclusivamente
 * fetch GET em https://text.pollinations.ai/{encodeURIComponent(prompt)}.
 */
export async function generateWebsiteHtmlWithPollinations(
  options: SiteBuilderOptions
): Promise<{ html: string; source: 'pollinations' | 'fallback' }> {
  const prompt =
    `Crie o código HTML5 completo (com CSS interno em <style>, responsivo, moderno e totalmente em português brasileiro) ` +
    `para um site chamado "${options.siteName}" do segmento "${options.businessType}". ` +
    `Estilo visual: ${options.visualStyle}. ` +
    `Descrição: ${options.description}. ` +
    `Inclua cabeçalho com navegação, seção hero chamativa com botão de ação, seção de diferenciais/serviços em cards, seção de contato e rodapé. ` +
    `Retorne APENAS o código HTML completo começando com <!DOCTYPE html> e terminando com </html>, sem explicações fora do código.`;

  try {
    const rawResponse = await fetchPollinationsText(prompt, 30000);
    const extracted = extractCleanHtml(rawResponse);
    if (extracted) {
      return { html: extracted, source: 'pollinations' };
    }
  } catch (err) {
    console.warn('[Criador de Sites IA] Usando template HTML5 completo:', err);
  }

  return {
    html: buildFallbackPortugueseSiteHtml(options),
    source: 'fallback',
  };
}

function buildFallbackPortugueseGameHtml(options: GameBuilderOptions): string {
  const safeTitle = escapeHtmlSafe(options.gameTitle || 'Nexus Cyber Runner');
  const safeGenre = escapeHtmlSafe(options.gameGenre || 'Arcade Neon');
  const safeIdea = escapeHtmlSafe(
    options.gameIdea || 'Desvie dos meteoros vermelhos e colete cristais ciano neon para marcar pontos.'
  );
  const speedBase =
    options.difficulty === 'Difícil' ? 5.2 : options.difficulty === 'Fácil' ? 2.8 : 3.9;

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Jogo HTML5</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #000;
      color: #f8fafc;
      font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 12px;
      overflow: hidden;
    }
    .hud {
      width: 100%;
      max-width: 560px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      padding: 10px 14px;
      background: #050b14;
      border: 1px solid rgba(0, 229, 255, 0.45);
      border-radius: 12px;
      font-size: 13px;
    }
    .title { color: #00e5ff; font-weight: 800; }
    .score { font-family: monospace; font-size: 15px; font-weight: 700; color: #fff; }
    canvas {
      background: radial-gradient(circle at center, #051320 0%, #000 100%);
      border: 2px solid #00e5ff;
      border-radius: 14px;
      box-shadow: 0 0 28px rgba(0, 229, 255, 0.3);
      max-width: 100%;
      touch-action: none;
    }
    .controls {
      margin-top: 10px;
      display: flex;
      gap: 10px;
      align-items: center;
      flex-wrap: wrap;
      justify-content: center;
      font-size: 12px;
      color: #94a3b8;
    }
    button {
      background: #00e5ff;
      color: #000;
      border: none;
      border-radius: 10px;
      padding: 8px 16px;
      font-weight: 800;
      cursor: pointer;
    }
    button:hover { background: #67e8f9; }
  </style>
</head>
<body>
  <div class="hud">
    <div>
      <div class="title">${safeTitle}</div>
      <div style="font-size:11px;color:#94a3b8">${safeGenre}</div>
    </div>
    <div class="score">PONTOS: <span id="score">0</span> · RECORDE: <span id="best">0</span></div>
  </div>
  <canvas id="game" width="560" height="360"></canvas>
  <div class="controls">
    <span>Mova com <b>Setas / A-D</b> ou <b>Mouse / Toque</b></span>
    <button id="restart">Reiniciar Jogo</button>
  </div>
  <p style="margin-top:6px;font-size:11px;color:#64748b;text-align:center;max-width:560px">${safeIdea}</p>

  <script>
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('score');
    const bestEl = document.getElementById('best');
    const restartBtn = document.getElementById('restart');

    let player = { x: 260, y: 310, w: 42, h: 18, speed: 6.5 };
    let items = [];
    let score = 0;
    let best = 0;
    let gameOver = false;
    let keys = {};
    let frame = 0;

    function resetGame() {
      player.x = canvas.width / 2 - player.w / 2;
      items = [];
      score = 0;
      gameOver = false;
      frame = 0;
      scoreEl.textContent = '0';
    }

    window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
    window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

    function movePointer(clientX) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      player.x = Math.max(0, Math.min(canvas.width - player.w, (clientX - rect.left) * scaleX - player.w / 2));
    }
    canvas.addEventListener('mousemove', (e) => movePointer(e.clientX));
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (e.touches[0]) movePointer(e.touches[0].clientX);
    }, { passive: false });
    restartBtn.addEventListener('click', resetGame);

    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Fundo estrelado
      ctx.fillStyle = 'rgba(0,229,255,0.22)';
      for (let i = 0; i < 24; i++) {
        const sx = (i * 97 + frame * 0.4) % canvas.width;
        const sy = (i * 53 + frame * 1.4) % canvas.height;
        ctx.fillRect(sx, sy, 2, 2);
      }

      if (!gameOver) {
        frame++;
        if (keys['arrowleft'] || keys['a']) player.x -= player.speed;
        if (keys['arrowright'] || keys['d']) player.x += player.speed;
        player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));

        if (frame % 26 === 0) {
          const isBonus = Math.random() < 0.45;
          items.push({
            x: Math.random() * (canvas.width - 22),
            y: -22,
            size: isBonus ? 16 : 20,
            vy: ${speedBase} + Math.random() * 2.2 + Math.min(score * 0.02, 3.5),
            bonus: isBonus,
          });
        }

        for (let i = items.length - 1; i >= 0; i--) {
          const it = items[i];
          it.y += it.vy;

          const hit =
            it.x < player.x + player.w &&
            it.x + it.size > player.x &&
            it.y < player.y + player.h &&
            it.y + it.size > player.y;

          if (hit) {
            if (it.bonus) {
              score += 10;
              scoreEl.textContent = String(score);
              if (score > best) { best = score; bestEl.textContent = String(best); }
              items.splice(i, 1);
            } else {
              gameOver = true;
            }
          } else if (it.y > canvas.height + 30) {
            items.splice(i, 1);
          }
        }
      }

      // Desenhar itens
      items.forEach((it) => {
        ctx.save();
        ctx.shadowBlur = 14;
        ctx.shadowColor = it.bonus ? '#00e5ff' : '#f43f5e';
        ctx.fillStyle = it.bonus ? '#00e5ff' : '#f43f5e';
        ctx.beginPath();
        ctx.arc(it.x + it.size / 2, it.y + it.size / 2, it.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Desenhar nave/jogador
      ctx.save();
      ctx.shadowBlur = 16;
      ctx.shadowColor = '#00e5ff';
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(player.x + player.w / 2 - 4, player.y - 6, 8, 6);
      ctx.restore();

      if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#00e5ff';
        ctx.font = 'bold 28px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('FIM DE JOGO!', canvas.width / 2, canvas.height / 2 - 12);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '15px system-ui';
        ctx.fillText('Pontuação final: ' + score + ' · Clique em Reiniciar Jogo', canvas.width / 2, canvas.height / 2 + 22);
      }

      requestAnimationFrame(loop);
    }
    loop();
  </script>
</body>
</html>`;
}

/**
 * Gera um jogo HTML5 jogável completo em português usando exclusivamente
 * fetch GET em https://text.pollinations.ai/{encodeURIComponent(prompt)}.
 */
export async function generateHtml5GameWithPollinations(
  options: GameBuilderOptions
): Promise<{ html: string; source: 'pollinations' | 'fallback' }> {
  const prompt =
    `Crie o código HTML5 completo de um jogo 2D jogável em um único arquivo HTML (com <canvas>, CSS escuro neon #000000 e #00e5ff, ` +
    `JavaScript inline, pontuação, controles de teclado e toque/mouse, botão de reiniciar e textos em português brasileiro). ` +
    `Título do jogo: "${options.gameTitle}". ` +
    `Gênero: ${options.gameGenre}. ` +
    `Dificuldade: ${options.difficulty}. ` +
    `Ideia do Jogo HTML5: ${options.gameIdea}. ` +
    `Retorne APENAS o código HTML completo começando com <!DOCTYPE html> e terminando com </html>, sem explicações fora do código.`;

  try {
    const rawResponse = await fetchPollinationsText(prompt, 32000);
    const extracted = extractCleanHtml(rawResponse);
    if (extracted && extracted.includes('<script')) {
      return { html: extracted, source: 'pollinations' };
    }
  } catch (err) {
    console.warn('[Criador de Jogos IA] Usando jogo HTML5 Canvas completo:', err);
  }

  return {
    html: buildFallbackPortugueseGameHtml(options),
    source: 'fallback',
  };
}
