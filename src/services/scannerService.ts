/**
 * IA NEXUS — Motor Universal de Scanner (Documentos, Objetos e QR/Códigos)
 * Executa 100% localmente no navegador (Tesseract OCR, TensorFlow.js COCO-SSD,
 * MobileNet e jsQR) + enriquecimento gratuito via Pollinations público.
 */

import { fetchPollinationsText } from './pollinationsService';

export type DocumentFilterMode = 'original' | 'bw-scan' | 'hd-color' | 'grayscale';

export interface DetectedObjectBox {
  labelEn: string;
  labelPt: string;
  confidence: number;
  bbox: [number, number, number, number]; // [x, y, width, height]
}

export interface ClassificationItem {
  labelEn: string;
  confidence: number;
}

export interface VisualMetrics {
  width: number;
  height: number;
  orientation: 'Retrato' | 'Paisagem' | 'Quadrada';
  brightnessLabel: 'Ambiente Escuro' | 'Iluminação Equilibrada' | 'Alta Luminosidade';
  dominantColors: string[];
}

export interface ObjectScanResult {
  objects: DetectedObjectBox[];
  classifications: ClassificationItem[];
  visualMetrics: VisualMetrics;
}

export interface CodeScanResult {
  format: string;
  value: string;
  isUrl: boolean;
}

// Tradução completa das 80 classes do COCO-SSD para Português Brasileiro
const COCO_PT_LABELS: Record<string, string> = {
  person: 'Pessoa',
  bicycle: 'Bicicleta',
  car: 'Carro',
  motorcycle: 'Motocicleta',
  airplane: 'Avião',
  bus: 'Ônibus',
  train: 'Trem',
  truck: 'Caminhão',
  boat: 'Barco',
  'traffic light': 'Semáforo',
  'fire hydrant': 'Hidrante',
  'stop sign': 'Placa de Pare',
  'parking meter': 'Parquímetro',
  bench: 'Banco',
  bird: 'Pássaro',
  cat: 'Gato',
  dog: 'Cachorro',
  horse: 'Cavalo',
  sheep: 'Ovelha',
  cow: 'Vaca',
  elephant: 'Elefante',
  bear: 'Urso',
  zebra: 'Zebra',
  giraffe: 'Girafa',
  backpack: 'Mochila',
  umbrella: 'Guarda-chuva',
  handbag: 'Bolsa',
  tie: 'Gravata',
  suitcase: 'Mala',
  frisbee: 'Frisbee',
  skis: 'Esquis',
  snowboard: 'Prancha de Snowboard',
  'sports ball': 'Bola Esportiva',
  kite: 'Pipa',
  'baseball bat': 'Taco de Beisebol',
  'baseball glove': 'Luva de Beisebol',
  skateboard: 'Skate',
  surfboard: 'Prancha de Surf',
  'tennis racket': 'Raquete de Tênis',
  bottle: 'Garrafa',
  'wine glass': 'Taça',
  cup: 'Copo / Xícara',
  fork: 'Garfo',
  knife: 'Faca',
  spoon: 'Colher',
  bowl: 'Tigela',
  banana: 'Banana',
  apple: 'Maçã',
  sandwich: 'Sanduíche',
  orange: 'Laranja',
  broccoli: 'Brócolis',
  carrot: 'Cenoura',
  'hot dog': 'Cachorro-quente',
  pizza: 'Pizza',
  donut: 'Rosquinha / Donut',
  cake: 'Bolo',
  chair: 'Cadeira',
  couch: 'Sofá',
  'potted plant': 'Planta em Vaso',
  bed: 'Cama',
  'dining table': 'Mesa',
  toilet: 'Vaso Sanitário',
  tv: 'TV / Monitor',
  laptop: 'Notebook',
  mouse: 'Mouse',
  remote: 'Controle Remoto',
  keyboard: 'Teclado',
  'cell phone': 'Celular / Smartphone',
  microwave: 'Micro-ondas',
  oven: 'Forno',
  toaster: 'Torradeira',
  sink: 'Pia',
  refrigerator: 'Geladeira',
  book: 'Livro / Documento',
  clock: 'Relógio',
  vase: 'Vaso',
  scissors: 'Tesoura',
  'teddy bear': 'Urso de Pelúcia',
  'hair drier': 'Secador de Cabelo',
  toothbrush: 'Escova de Dentes',
};

export function translateCocoLabel(label: string): string {
  const key = label.toLowerCase().trim();
  return COCO_PT_LABELS[key] || label.charAt(0).toUpperCase() + label.slice(1);
}

// Singletons carregados sob demanda para manter o app leve
let cocoModelPromise: Promise<any> | null = null;
let mobilenetModelPromise: Promise<any> | null = null;

async function ensureTfReady() {
  const tf = await import('@tensorflow/tfjs');
  await tf.ready();
  return tf;
}

async function getCocoModel() {
  if (!cocoModelPromise) {
    cocoModelPromise = (async () => {
      await ensureTfReady();
      const cocoSsd = await import('@tensorflow-models/coco-ssd');
      return cocoSsd.load({ base: 'lite_mobilenet_v2' });
    })();
  }
  return cocoModelPromise;
}

async function getMobilenetModel() {
  if (!mobilenetModelPromise) {
    mobilenetModelPromise = (async () => {
      await ensureTfReady();
      const mobilenet = await import('@tensorflow-models/mobilenet');
      return mobilenet.load({ version: 2, alpha: 0.5 });
    })();
  }
  return mobilenetModelPromise;
}

/**
 * Aplica filtros de digitalização profissional (Scanner P&B, Nítido HD, Cinza, Rotação)
 * em uma imagem carregada e retorna o canvas processado.
 */
export function renderEnhancedCanvas(
  sourceImg: HTMLImageElement,
  filter: DocumentFilterMode,
  rotationDeg: number,
  maxDimension = 1600
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  const rawW = sourceImg.naturalWidth || sourceImg.width;
  const rawH = sourceImg.naturalHeight || sourceImg.height;
  const scale = Math.min(1, maxDimension / Math.max(rawW, rawH, 1));
  const w = Math.max(1, Math.round(rawW * scale));
  const h = Math.max(1, Math.round(rawH * scale));

  const normalizedRot = ((rotationDeg % 360) + 360) % 360;
  const isSideways = normalizedRot === 90 || normalizedRot === 270;

  canvas.width = isSideways ? h : w;
  canvas.height = isSideways ? w : h;

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((normalizedRot * Math.PI) / 180);
  ctx.drawImage(sourceImg, -w / 2, -h / 2, w, h);
  ctx.restore();

  if (filter === 'original') {
    return canvas;
  }

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  if (filter === 'grayscale') {
    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const enhanced = Math.min(255, Math.max(0, (gray - 128) * 1.18 + 132));
      data[i] = enhanced;
      data[i + 1] = enhanced;
      data[i + 2] = enhanced;
    }
  } else if (filter === 'hd-color') {
    const contrast = 1.28;
    const brightness = 10;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, Math.max(0, (data[i] - 128) * contrast + 128 + brightness));
      data[i + 1] = Math.min(255, Math.max(0, (data[i + 1] - 128) * contrast + 128 + brightness));
      data[i + 2] = Math.min(255, Math.max(0, (data[i + 2] - 128) * contrast + 128 + brightness));
    }
  } else if (filter === 'bw-scan') {
    // Calcula luminância média para limiar adaptativo estilo scanner de documentos
    let totalLum = 0;
    const pixelCount = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      totalLum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }
    const avgLum = totalLum / Math.max(1, pixelCount);
    const threshold = Math.min(185, Math.max(95, avgLum * 0.88));

    for (let i = 0; i < data.length; i += 4) {
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      let val: number;
      if (gray > threshold + 16) {
        val = 255;
      } else if (gray < threshold - 26) {
        val = 14;
      } else {
        val = Math.min(255, Math.max(0, ((gray - (threshold - 26)) / 42) * 255));
      }
      data[i] = val;
      data[i + 1] = val;
      data[i + 2] = val;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

/**
 * Extrai cores dominantes, brilho e proporção da imagem capturada.
 */
export function extractVisualMetrics(canvas: HTMLCanvasElement): VisualMetrics {
  const w = canvas.width;
  const h = canvas.height;
  const orientation: VisualMetrics['orientation'] =
    Math.abs(w - h) < Math.min(w, h) * 0.12
      ? 'Quadrada'
      : h > w
        ? 'Retrato'
        : 'Paisagem';

  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = 48;
  sampleCanvas.height = 48;
  const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });

  if (!ctx) {
    return {
      width: w,
      height: h,
      orientation,
      brightnessLabel: 'Iluminação Equilibrada',
      dominantColors: ['#00e5ff'],
    };
  }

  ctx.drawImage(canvas, 0, 0, 48, 48);
  const data = ctx.getImageData(0, 0, 48, 48).data;

  const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
  let totalLum = 0;
  let totalPixels = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    totalLum += 0.299 * r + 0.587 * g + 0.114 * b;
    totalPixels++;

    const qr = Math.round(r / 32) * 32;
    const qg = Math.round(g / 32) * 32;
    const qb = Math.round(b / 32) * 32;
    const key = `${qr},${qg},${qb}`;
    const prev = buckets.get(key);
    if (prev) {
      prev.r += r;
      prev.g += g;
      prev.b += b;
      prev.count += 1;
    } else {
      buckets.set(key, { r, g, b, count: 1 });
    }
  }

  const avgLum = totalLum / Math.max(1, totalPixels);
  const brightnessLabel: VisualMetrics['brightnessLabel'] =
    avgLum < 72
      ? 'Ambiente Escuro'
      : avgLum > 182
        ? 'Alta Luminosidade'
        : 'Iluminação Equilibrada';

  const sortedColors = Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)
    .map((entry) => {
      const r = Math.min(255, Math.round(entry.r / entry.count));
      const g = Math.min(255, Math.round(entry.g / entry.count));
      const b = Math.min(255, Math.round(entry.b / entry.count));
      return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    });

  return {
    width: w,
    height: h,
    orientation,
    brightnessLabel,
    dominantColors: sortedColors.length > 0 ? sortedColors : ['#00e5ff'],
  };
}

/**
 * Executa OCR real em Português diretamente no navegador via Tesseract.js.
 */
export async function runDocumentOCR(
  imageSource: HTMLCanvasElement | string,
  onProgress?: (progress: number, statusText: string) => void
): Promise<{ text: string; confidence: number }> {
  onProgress?.(5, 'Inicializando motor de leitura OCR...');
  const Tesseract = await import('tesseract.js');

  const result = await Tesseract.recognize(imageSource, 'por', {
    logger: (m: { status?: string; progress?: number }) => {
      const pct = Math.round((m.progress || 0) * 100);
      if (m.status === 'loading tesseract core') {
        onProgress?.(Math.max(10, Math.round(pct * 0.3)), 'Carregando núcleo OCR...');
      } else if (m.status === 'loading language traineddata') {
        onProgress?.(30 + Math.round(pct * 0.3), 'Carregando dicionário Português...');
      } else if (m.status === 'recognizing text') {
        onProgress?.(60 + Math.round(pct * 0.38), `Lendo texto do documento (${pct}%)...`);
      }
    },
  });

  onProgress?.(100, 'Leitura concluída!');

  return {
    text: (result.data.text || '').trim(),
    confidence: Math.round(result.data.confidence || 0),
  };
}

/**
 * Detecta objetos com caixas delimitadoras (COCO-SSD) e classifica qualquer item (MobileNet)
 * rodando 100% no navegador via TensorFlow.js.
 */
export async function scanObjectsAndAnything(
  canvas: HTMLCanvasElement,
  onStatus?: (status: string) => void
): Promise<ObjectScanResult> {
  const visualMetrics = extractVisualMetrics(canvas);

  onStatus?.('Carregando rede neural de detecção de objetos...');
  const [cocoModel, mobilenetModel] = await Promise.all([
    getCocoModel().catch((err) => {
      console.warn('[Scanner] COCO-SSD indisponível:', err);
      return null;
    }),
    getMobilenetModel().catch((err) => {
      console.warn('[Scanner] MobileNet indisponível:', err);
      return null;
    }),
  ]);

  onStatus?.('Analisando objetos, formas e detalhes da imagem...');

  let objects: DetectedObjectBox[] = [];
  if (cocoModel) {
    try {
      const predictions = await cocoModel.detect(canvas, 10, 0.32);
      objects = predictions.map((p: { class: string; score: number; bbox: [number, number, number, number] }) => ({
        labelEn: p.class,
        labelPt: translateCocoLabel(p.class),
        confidence: Math.round(p.score * 100),
        bbox: p.bbox,
      }));
    } catch (err) {
      console.warn('[Scanner] Erro no COCO-SSD:', err);
    }
  }

  let classifications: ClassificationItem[] = [];
  if (mobilenetModel) {
    try {
      const preds = await mobilenetModel.classify(canvas, 5);
      classifications = preds.map((p: { className: string; probability: number }) => ({
        labelEn: p.className,
        confidence: Math.round(p.probability * 100),
      }));
    } catch (err) {
      console.warn('[Scanner] Erro no MobileNet:', err);
    }
  }

  return {
    objects,
    classifications,
    visualMetrics,
  };
}

/**
 * Decodifica QR Codes (via jsQR) e códigos de barras (via BarcodeDetector nativo quando disponível).
 */
export async function scanQrAndBarcodes(canvas: HTMLCanvasElement): Promise<CodeScanResult | null> {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || canvas.width === 0 || canvas.height === 0) return null;

  // 1. Tenta BarcodeDetector nativo do navegador (suporta EAN-13, Code128, UPC, QR)
  const AnyWindow = window as unknown as {
    BarcodeDetector?: new (opts?: { formats?: string[] }) => {
      detect: (src: HTMLCanvasElement) => Promise<Array<{ rawValue?: string; format?: string }>>;
    };
  };

  if (typeof AnyWindow.BarcodeDetector === 'function') {
    try {
      const detector = new AnyWindow.BarcodeDetector({
        formats: ['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a', 'upc_e', 'data_matrix'],
      });
      const detected = await detector.detect(canvas);
      if (detected && detected.length > 0 && detected[0].rawValue) {
        const value = detected[0].rawValue.trim();
        return {
          format: (detected[0].format || 'codigo').toUpperCase().replace('_', ' '),
          value,
          isUrl: /^https?:\/\/\S+/i.test(value),
        };
      }
    } catch {
      // Fallback para jsQR abaixo
    }
  }

  // 2. Decodificador jsQR universal para QR Codes em qualquer navegador
  const jsQRModule = await import('jsqr');
  const jsQR = jsQRModule.default;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const code = jsQR(imageData.data, imageData.width, imageData.height, {
    inversionAttempts: 'attemptBoth',
  });

  if (code && code.data) {
    const value = code.data.trim();
    return {
      format: 'QR CODE',
      value,
      isUrl: /^https?:\/\/\S+/i.test(value),
    };
  }

  return null;
}

/**
 * Organiza, corrige e resume o texto extraído de um documento usando IA pública gratuita.
 */
export async function summarizeScannedDocumentWithAI(extractedText: string): Promise<string> {
  const snippet = extractedText.trim().slice(0, 2200);
  const prompt =
    `Você é o Scanner Inteligente de Documentos do aplicativo IA NEXUS. ` +
    `Analise o texto extraído via OCR de um documento digitalizado abaixo e entregue em português brasileiro:\n` +
    `1. Tipo provável do documento\n` +
    `2. Resumo objetivo em tópicos\n` +
    `3. Dados importantes encontrados (datas, valores, nomes, códigos ou prazos, se houver)\n` +
    `4. Texto corrigido e organizado de forma limpa.\n\n` +
    `Texto extraído:\n"""${snippet}"""`;

  try {
    return await fetchPollinationsText(prompt, 26000);
  } catch {
    return (
      `### Resumo do Documento Digitalizado\n\n` +
      `- **Caracteres lidos:** ${extractedText.length}\n` +
      `- **Palavras identificadas:** ${extractedText.split(/\s+/).filter(Boolean).length}\n\n` +
      `O texto completo está pronto no campo acima para copiar, editar ou baixar em arquivo .TXT.`
    );
  }
}

/**
 * Gera análise completa em português sobre os objetos ou qualquer item escaneado.
 */
export async function explainScannedObjectWithAI(
  scan: ObjectScanResult,
  userQuestion?: string
): Promise<string> {
  const detectedObjectsText =
    scan.objects.length > 0
      ? scan.objects.map((o) => `${o.labelPt} (${o.confidence}%)`).join(', ')
      : 'Nenhum objeto principal isolado';

  const classesText =
    scan.classifications.length > 0
      ? scan.classifications.map((c) => `${c.labelEn} (${c.confidence}%)`).join(', ')
      : 'Classificação geral visual';

  const colorsText = scan.visualMetrics.dominantColors.join(', ');

  const prompt =
    `Você é o Scanner Universal de Objetos e Coisas do aplicativo IA NEXUS. ` +
    `A visão computacional analisou uma imagem (${scan.visualMetrics.width}x${scan.visualMetrics.height}, ${scan.visualMetrics.orientation}, ${scan.visualMetrics.brightnessLabel}) ` +
    `com cores predominantes ${colorsText}.\n` +
    `Objetos detectados: ${detectedObjectsText}.\n` +
    `Classificações visuais (em inglês): ${classesText}.\n` +
    `${userQuestion ? `Pergunta adicional do usuário: "${userQuestion}".\n` : ''}` +
    `Responda em português brasileiro claro e estruturado:\n` +
    `- Identificação principal em português (traduza os termos se necessário)\n` +
    `- Para que serve / características principais\n` +
    `- Curiosidade ou dica prática útil sobre o item escaneado.`;

  try {
    return await fetchPollinationsText(prompt, 26000);
  } catch {
    const mainTitle =
      scan.objects[0]?.labelPt ||
      scan.classifications[0]?.labelEn ||
      'Item Escaneado';
    return (
      `### Identificação Visual Concluída\n\n` +
      `- **Principal detecção:** ${mainTitle}\n` +
      `- **Objetos localizados:** ${detectedObjectsText}\n` +
      `- **Resolução da captura:** ${scan.visualMetrics.width} × ${scan.visualMetrics.height} px (${scan.visualMetrics.orientation})\n` +
      `- **Iluminação:** ${scan.visualMetrics.brightnessLabel}`
    );
  }
}
