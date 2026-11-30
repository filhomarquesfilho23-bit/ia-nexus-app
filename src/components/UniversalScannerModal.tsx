import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Camera,
  Upload,
  FileText,
  Box,
  QrCode,
  ScanLine,
  RotateCw,
  Download,
  Copy,
  Check,
  Sparkles,
  SwitchCamera,
  Trash2,
  ShieldCheck,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
  History,
  Image as ImageIcon,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DocumentFilterMode,
  ObjectScanResult,
  CodeScanResult,
  renderEnhancedCanvas,
  runDocumentOCR,
  scanObjectsAndAnything,
  scanQrAndBarcodes,
  summarizeScannedDocumentWithAI,
  explainScannedObjectWithAI,
} from '../services/scannerService';
import { feedback } from '../utils/feedback';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { speakAsNexus, stopNexusSpeech, isSpeechSynthesisSupported } from '../utils/nexusVoice';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';

export type ScannerMode = 'document' | 'object' | 'qr';

interface SavedScanRecord {
  id: string;
  mode: ScannerMode;
  title: string;
  summary: string;
  timestamp: string;
}

interface UniversalScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: ScannerMode;
  speechRate?: number;
  onRecordHistory?: (toolName: string, prompt: string, result: string) => void;
  onCheckLinkSecurity?: () => void;
}

const SCANS_STORAGE_KEY = 'ia_nexus_universal_scans_v1';

const FILTER_OPTIONS: { id: DocumentFilterMode; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'bw-scan', label: 'Scanner P&B' },
  { id: 'hd-color', label: 'Nítido HD' },
  { id: 'grayscale', label: 'Cinza' },
];

export const UniversalScannerModal: React.FC<UniversalScannerModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'document',
  speechRate = 1.04,
  onRecordHistory,
  onCheckLinkSecurity,
}) => {
  const [mode, setMode] = useState<ScannerMode>(initialMode);
  const [isSpeakingKey, setIsSpeakingKey] = useState<string | null>(null);
  const [showMicModal, setShowMicModal] = useState(false);

  const {
    isListening,
    isSupported: isMicSupported,
    errorMessage: micError,
    isPermissionDenied,
    interimTranscript,
    toggleListening,
    stopListening,
    clearError: clearMicError,
    requestPermission,
  } = useSpeechRecognition();
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Captured/uploaded image state
  const [sourceImageUrl, setSourceImageUrl] = useState<string | null>(null);
  const [sourceImageEl, setSourceImageEl] = useState<HTMLImageElement | null>(null);
  const [docFilter, setDocFilter] = useState<DocumentFilterMode>('original');
  const [rotationDeg, setRotationDeg] = useState(0);

  // Scanning & Results state
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [scanError, setScanError] = useState<string | null>(null);

  // Document OCR state
  const [ocrText, setOcrText] = useState('');
  const [ocrConfidence, setOcrConfidence] = useState<number | null>(null);

  // Object Recognition state
  const [objectResult, setObjectResult] = useState<ObjectScanResult | null>(null);
  const [objectQuestion, setObjectQuestion] = useState('');

  // QR / Barcode state
  const [codeResult, setCodeResult] = useState<CodeScanResult | null>(null);

  // Keyless AI enrichment state
  const [aiAnalysis, setAiAnalysis] = useState('');
  const [isAnalyzingAI, setIsAnalyzingAI] = useState(false);

  // Copy feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Local scan history
  const [recentScans, setRecentScans] = useState<SavedScanRecord[]>(() => {
    try {
      const raw = localStorage.getItem(SCANS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [showHistory, setShowHistory] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mobileCameraInputRef = useRef<HTMLInputElement | null>(null);
  const liveQrIntervalRef = useRef<number | null>(null);

  const stopCamera = useCallback(() => {
    if (liveQrIntervalRef.current !== null) {
      window.clearInterval(liveQrIntervalRef.current);
      liveQrIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    } else {
      stopCamera();
      stopNexusSpeech();
      stopListening();
      setIsSpeakingKey(null);
    }
    return () => {
      stopCamera();
      stopNexusSpeech();
    };
  }, [isOpen, initialMode, stopCamera]);

  const handleToggleSpeak = (key: string, textToRead: string) => {
    if (!isSpeechSynthesisSupported() || !textToRead.trim()) return;
    feedback.feedback('click');
    if (isSpeakingKey === key) {
      stopNexusSpeech();
      setIsSpeakingKey(null);
      return;
    }
    speakAsNexus(textToRead, {
      rate: speechRate,
      onStart: () => setIsSpeakingKey(key),
      onEnd: () => setIsSpeakingKey(null),
    });
  };

  const saveLocalScan = useCallback(
    (scanMode: ScannerMode, title: string, summary: string) => {
      const record: SavedScanRecord = {
        id: `scan-${Date.now()}`,
        mode: scanMode,
        title,
        summary: summary.slice(0, 220),
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setRecentScans((prev) => {
        const next = [record, ...prev].slice(0, 12);
        try {
          localStorage.setItem(SCANS_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
      if (onRecordHistory) {
        const modeLabel =
          scanMode === 'document'
            ? 'Scanner de Documentos (OCR)'
            : scanMode === 'object'
              ? 'Scanner de Objetos & Visão IA'
              : 'Leitor de QR Code & Barras';
        onRecordHistory(modeLabel, title, summary);
      }
    },
    [onRecordHistory]
  );

  const startCamera = useCallback(
    async (targetFacing: 'environment' | 'user' = facingMode) => {
      setCameraError(null);
      setScanError(null);
      stopCamera();

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Seu navegador não liberou a câmera ao vivo neste ambiente. Use o botão "Enviar Foto / Câmera" abaixo para capturar ou escolher uma imagem.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        streamRef.current = stream;
        setIsCameraActive(true);

        requestAnimationFrame(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        });
      } catch (err: any) {
        console.warn('[Scanner] Câmera indisponível:', err);
        setCameraError(
          'Não foi possível abrir a câmera ao vivo (permissão negada ou dispositivo sem webcam). Você pode enviar qualquer foto ou usar a câmera do celular pelo botão "Enviar Foto".'
        );
      }
    },
    [facingMode, stopCamera]
  );

  const handleToggleFacing = () => {
    feedback.feedback('click');
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    if (isCameraActive) {
      startCamera(next);
    }
  };

  // Auto-scan QR codes live when camera is active in QR mode
  useEffect(() => {
    if (!isCameraActive || mode !== 'qr') {
      if (liveQrIntervalRef.current !== null) {
        window.clearInterval(liveQrIntervalRef.current);
        liveQrIntervalRef.current = null;
      }
      return;
    }

    const tempCanvas = document.createElement('canvas');
    let busy = false;

    liveQrIntervalRef.current = window.setInterval(async () => {
      if (busy || !videoRef.current || videoRef.current.readyState < 2) return;
      const vw = videoRef.current.videoWidth;
      const vh = videoRef.current.videoHeight;
      if (!vw || !vh) return;

      busy = true;
      try {
        tempCanvas.width = vw;
        tempCanvas.height = vh;
        const ctx = tempCanvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(videoRef.current, 0, 0, vw, vh);
          const found = await scanQrAndBarcodes(tempCanvas);
          if (found) {
            feedback.feedback('execute');
            setCodeResult(found);
            const dataUrl = tempCanvas.toDataURL('image/jpeg', 0.9);
            loadSourceImageFromUrl(dataUrl);
            stopCamera();
            saveLocalScan('qr', `Código ${found.format}`, found.value);
          }
        }
      } catch {
        // Ignore frame errors during live polling
      } finally {
        busy = false;
      }
    }, 550);

    return () => {
      if (liveQrIntervalRef.current !== null) {
        window.clearInterval(liveQrIntervalRef.current);
        liveQrIntervalRef.current = null;
      }
    };
  }, [isCameraActive, mode, stopCamera, saveLocalScan]);

  const resetResults = () => {
    setOcrText('');
    setOcrConfidence(null);
    setObjectResult(null);
    setCodeResult(null);
    setAiAnalysis('');
    setScanError(null);
    setProgressPct(0);
    setStatusMessage('');
  };

  const loadSourceImageFromUrl = (url: string) => {
    resetResults();
    setDocFilter('original');
    setRotationDeg(0);
    setSourceImageUrl(url);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setSourceImageEl(img);
    };
    img.onerror = () => {
      setScanError('Não foi possível carregar a imagem selecionada.');
    };
    img.src = url;
  };

  // Render preview canvas whenever image, filter, rotation, or bounding boxes change
  useEffect(() => {
    if (!sourceImageEl || !previewCanvasRef.current) return;

    const processed = renderEnhancedCanvas(
      sourceImageEl,
      mode === 'document' ? docFilter : 'original',
      rotationDeg,
      1400
    );

    const target = previewCanvasRef.current;
    target.width = processed.width;
    target.height = processed.height;
    const ctx = target.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, target.width, target.height);
    ctx.drawImage(processed, 0, 0);

    // Draw glowing cyan neon bounding boxes in Object mode
    if (mode === 'object' && objectResult && objectResult.objects.length > 0) {
      const lineW = Math.max(2, Math.round(target.width / 260));
      const fontSize = Math.max(13, Math.round(target.width / 42));
      ctx.font = `bold ${fontSize}px system-ui, sans-serif`;

      objectResult.objects.forEach((obj) => {
        const [x, y, w, h] = obj.bbox;
        ctx.save();
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = lineW;
        ctx.shadowColor = 'rgba(0, 229, 255, 0.85)';
        ctx.shadowBlur = 12;
        ctx.strokeRect(x, y, w, h);

        // Corner brackets for futuristic reticle look
        const corner = Math.min(20, w * 0.25, h * 0.25);
        ctx.lineWidth = lineW + 2;
        ctx.beginPath();
        // Top-left
        ctx.moveTo(x, y + corner);
        ctx.lineTo(x, y);
        ctx.lineTo(x + corner, y);
        // Top-right
        ctx.moveTo(x + w - corner, y);
        ctx.lineTo(x + w, y);
        ctx.lineTo(x + w, y + corner);
        // Bottom-left
        ctx.moveTo(x, y + h - corner);
        ctx.lineTo(x, y + h);
        ctx.lineTo(x + corner, y + h);
        // Bottom-right
        ctx.moveTo(x + w - corner, y + h);
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x + w, y + h - corner);
        ctx.stroke();

        // Label badge
        const tag = `${obj.labelPt} ${obj.confidence}%`;
        const textWidth = ctx.measureText(tag).width;
        const padX = 8;
        const boxH = fontSize + 10;
        const labelY = y > boxH + 4 ? y - boxH - 2 : y + 4;

        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.88)';
        ctx.fillRect(x, labelY, textWidth + padX * 2, boxH);
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x, labelY, textWidth + padX * 2, boxH);

        ctx.fillStyle = '#00e5ff';
        ctx.fillText(tag, x + padX, labelY + fontSize + 1);
        ctx.restore();
      });
    }
  }, [sourceImageEl, docFilter, rotationDeg, mode, objectResult]);

  const handleCaptureFromCamera = () => {
    if (!videoRef.current || videoRef.current.readyState < 2) return;
    feedback.feedback('launch');
    const vw = videoRef.current.videoWidth;
    const vh = videoRef.current.videoHeight;
    const capCanvas = document.createElement('canvas');
    capCanvas.width = vw;
    capCanvas.height = vh;
    const ctx = capCanvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(videoRef.current, 0, 0, vw, vh);
    const dataUrl = capCanvas.toDataURL('image/jpeg', 0.94);
    stopCamera();
    loadSourceImageFromUrl(dataUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    feedback.feedback('click');
    stopCamera();
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        loadSourceImageFromUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDropFile = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    feedback.feedback('click');
    stopCamera();
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        loadSourceImageFromUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Generates a crisp sample Brazilian document image on Canvas so users can test OCR immediately
  const handleLoadSampleDocument = () => {
    feedback.feedback('click');
    stopCamera();
    setMode('document');

    const c = document.createElement('canvas');
    c.width = 960;
    c.height = 640;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, c.width - 72, c.height - 72);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('COMPROVANTE DE SERVICO DIGITAL', 72, 110);

    ctx.font = '24px Arial, sans-serif';
    ctx.fillText('Emitente: IA NEXUS Solucoes Tecnologicas LTDA', 72, 175);
    ctx.fillText('Protocolo: NX-2026-84920', 72, 225);
    ctx.fillText('Data de Emissao: 30/11/2026', 72, 275);
    ctx.fillText('Descricao: Digitalizacao inteligente de documentos', 72, 340);
    ctx.fillText('e reconhecimento visual de objetos em tempo real.', 72, 380);
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.fillText('Valor Total: R$ 0,00 (Uso Gratuito)', 72, 465);
    ctx.font = '20px Arial, sans-serif';
    ctx.fillStyle = '#334155';
    ctx.fillText('Documento modelo gerado para demonstracao do Scanner OCR.', 72, 545);

    loadSourceImageFromUrl(c.toDataURL('image/png'));
  };

  const handleRunScan = async () => {
    if (!sourceImageEl || isProcessing) return;
    feedback.feedback('launch');
    setIsProcessing(true);
    setScanError(null);
    setAiAnalysis('');
    setProgressPct(10);

    try {
      const processedCanvas = renderEnhancedCanvas(
        sourceImageEl,
        mode === 'document' ? docFilter : 'original',
        rotationDeg,
        1400
      );

      if (mode === 'document') {
        const res = await runDocumentOCR(processedCanvas, (pct, msg) => {
          setProgressPct(pct);
          setStatusMessage(msg);
        });

        setOcrText(res.text);
        setOcrConfidence(res.confidence);

        if (!res.text) {
          setScanError(
            'Nenhum texto legível foi encontrado. Tente aplicar o filtro "Scanner P&B" ou "Nítido HD" e escanear novamente.'
          );
        } else {
          feedback.feedback('execute');
          saveLocalScan(
            'document',
            `Documento digitalizado (${res.text.split(/\s+/).filter(Boolean).length} palavras)`,
            res.text
          );
        }
      } else if (mode === 'object') {
        setProgressPct(25);
        const res = await scanObjectsAndAnything(processedCanvas, (msg) => {
          setStatusMessage(msg);
          setProgressPct((p) => Math.min(85, p + 25));
        });
        setProgressPct(100);
        setStatusMessage('Objetos e atributos identificados!');
        setObjectResult(res);
        feedback.feedback('execute');

        const mainItems =
          res.objects.length > 0
            ? res.objects.map((o) => `${o.labelPt} (${o.confidence}%)`).join(', ')
            : res.classifications.length > 0
              ? res.classifications.slice(0, 3).map((c) => c.labelEn).join(', ')
              : 'Imagem analisada';

        saveLocalScan('object', `Objeto escaneado: ${res.objects[0]?.labelPt || 'Análise Visual'}`, mainItems);

        // Automatically fetch rich Portuguese AI explanation
        setIsAnalyzingAI(true);
        try {
          const explanation = await explainScannedObjectWithAI(res, objectQuestion.trim() || undefined);
          setAiAnalysis(explanation);
        } finally {
          setIsAnalyzingAI(false);
        }
      } else if (mode === 'qr') {
        setStatusMessage('Procurando QR Code ou código de barras...');
        setProgressPct(60);
        const found = await scanQrAndBarcodes(processedCanvas);
        setProgressPct(100);
        if (found) {
          feedback.feedback('execute');
          setCodeResult(found);
          setStatusMessage(`Código ${found.format} decodificado!`);
          saveLocalScan('qr', `Código ${found.format}`, found.value);
        } else {
          setScanError(
            'Nenhum QR Code ou código de barras encontrado nesta imagem. Aproxime mais a câmera ou envie uma foto mais nítida.'
          );
        }
      }
    } catch (err: any) {
      console.error('[UniversalScanner] Erro:', err);
      setScanError(err?.message || 'Erro ao processar a digitalização. Tente novamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRunDocumentAI = async () => {
    if (!ocrText.trim() || isAnalyzingAI) return;
    feedback.feedback('launch');
    setIsAnalyzingAI(true);
    try {
      const summary = await summarizeScannedDocumentWithAI(ocrText);
      setAiAnalysis(summary);
      feedback.feedback('execute');
    } finally {
      setIsAnalyzingAI(false);
    }
  };

  const handleReaskObjectAI = async (customQuestion?: string, speakReply = false) => {
    if (!objectResult || isAnalyzingAI) return;
    const q = (customQuestion ?? objectQuestion).trim();
    feedback.feedback('launch');
    setIsAnalyzingAI(true);
    try {
      const explanation = await explainScannedObjectWithAI(objectResult, q || undefined);
      setAiAnalysis(explanation);
      feedback.feedback('execute');
      if (speakReply) {
        speakAsNexus(explanation, {
          rate: speechRate,
          onStart: () => setIsSpeakingKey('ai'),
          onEnd: () => setIsSpeakingKey(null),
        });
      }
    } finally {
      setIsAnalyzingAI(false);
    }
  };

  const handleVoiceObjectQuestion = () => {
    feedback.feedback('click');
    stopNexusSpeech();
    setIsSpeakingKey(null);
    clearMicError();
    toggleListening((spoken) => {
      const clean = spoken.trim();
      if (!clean) return;
      setObjectQuestion(clean);
      void handleReaskObjectAI(clean, true);
    });
  };

  const handleCopyText = async (text: string, key: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      feedback.feedback('execute');
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {}
  };

  const handleDownloadEnhancedImage = () => {
    if (!previewCanvasRef.current) return;
    feedback.feedback('click');
    const url = previewCanvasRef.current.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `ia-nexus-scan-${mode}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleDownloadTxt = () => {
    if (!ocrText.trim()) return;
    feedback.feedback('click');
    const blob = new Blob([ocrText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `documento-escaneado-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClearImage = () => {
    feedback.feedback('click');
    setSourceImageUrl(null);
    setSourceImageEl(null);
    resetResults();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="universal-scanner-title"
    >
      <div className="relative w-full max-w-5xl max-h-[94vh] bg-[#03070d] border border-[#00e5ff]/60 rounded-3xl shadow-[0_0_55px_rgba(0,229,255,0.28)] flex flex-col overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-black/85 border-b border-cyan-950 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/90 border border-[#00e5ff]/60 flex items-center justify-center text-[#00e5ff] shadow-[0_0_18px_rgba(0,229,255,0.35)] shrink-0">
              <ScanLine className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="universal-scanner-title"
                className="text-base sm:text-xl font-black text-white tracking-tight truncate"
              >
                Scanner Universal IA NEXUS
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                Documentos (OCR) · Objetos e Qualquer Coisa · QR Code e Barras
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setShowHistory((v) => !v);
              }}
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                showHistory
                  ? 'bg-[#00e5ff] text-black border-[#00e5ff]'
                  : 'bg-slate-900/90 text-slate-300 hover:text-white border-cyan-950 hover:border-[#00e5ff]/60'
              }`}
              title="Ver últimas digitalizações"
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Recentes</span>
              {recentScans.length > 0 && (
                <span className="font-mono text-[10px]">({recentScans.length})</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                stopCamera();
                onClose();
              }}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-slate-900 hover:bg-cyan-950/70 border border-slate-800 hover:border-[#00e5ff]/60 text-slate-400 hover:text-white transition-colors"
              aria-label="Fechar Scanner Universal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="px-4 sm:px-6 py-3 bg-[#050b14] border-b border-cyan-950/70 shrink-0">
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setMode('document');
                setScanError(null);
              }}
              className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all border ${
                mode === 'document'
                  ? 'bg-[#00e5ff] text-black border-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.4)]'
                  : 'bg-black/70 text-slate-300 border-cyan-950 hover:border-[#00e5ff]/60 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span className="truncate">Documentos</span>
            </button>

            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setMode('object');
                setScanError(null);
              }}
              className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all border ${
                mode === 'object'
                  ? 'bg-[#00e5ff] text-black border-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.4)]'
                  : 'bg-black/70 text-slate-300 border-cyan-950 hover:border-[#00e5ff]/60 hover:text-white'
              }`}
            >
              <Box className="w-4 h-4 shrink-0" />
              <span className="truncate">Objetos & Tudo</span>
            </button>

            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setMode('qr');
                setScanError(null);
              }}
              className={`min-h-[44px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all border ${
                mode === 'qr'
                  ? 'bg-[#00e5ff] text-black border-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.4)]'
                  : 'bg-black/70 text-slate-300 border-cyan-950 hover:border-[#00e5ff]/60 hover:text-white'
              }`}
            >
              <QrCode className="w-4 h-4 shrink-0" />
              <span className="truncate">QR & Barras</span>
            </button>
          </div>
        </div>

        {/* Hidden File Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={mobileCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Optional Recent Scans Strip */}
          {showHistory && (
            <div className="p-4 rounded-2xl bg-[#050b14] border border-cyan-900/60 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-[#00e5ff] uppercase tracking-wider">
                  Histórico Local de Digitalizações
                </h3>
                {recentScans.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      feedback.feedback('click');
                      setRecentScans([]);
                      try {
                        localStorage.removeItem(SCANS_STORAGE_KEY);
                      } catch {}
                    }}
                    className="text-[11px] text-slate-400 hover:text-rose-400 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Limpar</span>
                  </button>
                )}
              </div>

              {recentScans.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Nenhuma digitalização salva ainda. Escaneie um documento, objeto ou QR code para registrar aqui.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {recentScans.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-3 rounded-xl bg-black/80 border border-slate-800 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{rec.title}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{rec.summary}</div>
                        <div className="text-[10px] font-mono text-cyan-400/80 mt-1">{rec.timestamp}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyText(rec.summary, rec.id)}
                        className="p-2 rounded-lg bg-slate-900 hover:bg-cyan-950 text-cyan-400 shrink-0"
                        title="Copiar resultado"
                      >
                        {copiedKey === rec.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Main 2-Column Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Capture / Camera / Preview Viewport */}
            <div className="lg:col-span-7 space-y-4">
              {/* Source Action Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    feedback.feedback('launch');
                    if (isCameraActive) {
                      stopCamera();
                    } else {
                      startCamera(facingMode);
                    }
                  }}
                  className={`min-h-[46px] px-3 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all border ${
                    isCameraActive
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/60 hover:bg-rose-500/30'
                      : 'bg-[#00e5ff] hover:bg-cyan-300 text-black border-[#00e5ff] shadow-[0_0_20px_rgba(0,229,255,0.35)]'
                  }`}
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>{isCameraActive ? 'Parar Câmera' : 'Câmera ao Vivo'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    fileInputRef.current?.click();
                  }}
                  className="min-h-[46px] px-3 py-2.5 rounded-xl bg-[#050b14] hover:bg-cyan-950/50 text-[#00e5ff] border border-[#00e5ff]/50 font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <Upload className="w-4 h-4 shrink-0" />
                  <span>Enviar Foto</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    mobileCameraInputRef.current?.click();
                  }}
                  className="col-span-2 sm:col-span-1 min-h-[46px] px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-[#00e5ff]/50 font-semibold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <ImageIcon className="w-4 h-4 shrink-0 text-[#00e5ff]" />
                  <span>Foto do Celular</span>
                </button>
              </div>

              {cameraError && (
                <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/50 text-xs text-amber-200 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{cameraError}</p>
                </div>
              )}

              {/* Viewport Frame: Live Camera OR Captured Canvas OR Dropzone */}
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDropFile}
                className="relative rounded-2xl overflow-hidden bg-black border border-[#00e5ff]/40 min-h-[300px] sm:min-h-[380px] flex flex-col items-center justify-center shadow-[0_0_30px_rgba(0,229,255,0.12)]"
              >
                {isCameraActive ? (
                  <div className="relative w-full h-full flex flex-col items-center justify-center">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      autoPlay
                      className="w-full max-h-[420px] object-cover bg-black"
                    />

                    {/* Neon Reticle Overlay */}
                    <div className="pointer-events-none absolute inset-5 sm:inset-8 border border-[#00e5ff]/40 rounded-2xl">
                      <span className="absolute -top-0.5 -left-0.5 w-7 h-7 border-t-4 border-l-4 border-[#00e5ff] rounded-tl-xl" />
                      <span className="absolute -top-0.5 -right-0.5 w-7 h-7 border-t-4 border-r-4 border-[#00e5ff] rounded-tr-xl" />
                      <span className="absolute -bottom-0.5 -left-0.5 w-7 h-7 border-b-4 border-l-4 border-[#00e5ff] rounded-bl-xl" />
                      <span className="absolute -bottom-0.5 -right-0.5 w-7 h-7 border-b-4 border-r-4 border-[#00e5ff] rounded-br-xl" />
                      <div className="absolute inset-x-3 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-[#00e5ff] to-transparent shadow-[0_0_12px_#00e5ff] animate-pulse" />
                    </div>

                    {/* Camera Bottom Controls */}
                    <div className="w-full p-3.5 bg-black/85 border-t border-cyan-950 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleToggleFacing}
                        className="min-h-[44px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1.5"
                      >
                        <SwitchCamera className="w-4 h-4 text-[#00e5ff]" />
                        <span>Virar Câmera</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCaptureFromCamera}
                        className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(0,229,255,0.5)] active:scale-95 transition-all"
                      >
                        <Camera className="w-4 h-4" />
                        <span>
                          {mode === 'qr' ? 'Capturar Código Agora' : 'Capturar Foto'}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : sourceImageUrl ? (
                  <div className="w-full flex flex-col">
                    <div className="relative bg-black flex items-center justify-center p-2 max-h-[420px] overflow-hidden">
                      <canvas
                        ref={previewCanvasRef}
                        className="max-w-full max-h-[400px] w-auto h-auto rounded-xl object-contain"
                      />
                      {isProcessing && (
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center gap-3">
                          <RefreshCw className="w-8 h-8 text-[#00e5ff] animate-spin" />
                          <div className="text-sm font-bold text-white">{statusMessage || 'Escaneando...'}</div>
                          <div className="w-full max-w-xs h-2 bg-slate-900 rounded-full overflow-hidden border border-cyan-900">
                            <div
                              className="h-full bg-[#00e5ff] transition-all duration-300"
                              style={{ width: `${Math.max(8, progressPct)}%` }}
                            />
                          </div>
                          <span className="text-xs font-mono text-[#00e5ff] tabular-nums">{progressPct}%</span>
                        </div>
                      )}
                    </div>

                    {/* Image Toolbar: Filters (Document mode) + Rotate + Clear + Download */}
                    <div className="p-3 bg-[#050b14] border-t border-cyan-950 space-y-3">
                      {mode === 'document' && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-slate-400 flex items-center gap-1 mr-1">
                            <SlidersHorizontal className="w-3.5 h-3.5 text-[#00e5ff]" />
                            Filtro:
                          </span>
                          {FILTER_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                feedback.feedback('click');
                                setDocFilter(opt.id);
                              }}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all border ${
                                docFilter === opt.id
                                  ? 'bg-[#00e5ff] text-black border-[#00e5ff]'
                                  : 'bg-black text-slate-300 border-slate-800 hover:border-[#00e5ff]/60'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              feedback.feedback('click');
                              setRotationDeg((r) => (r + 90) % 360);
                            }}
                            className="min-h-[38px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 flex items-center gap-1.5"
                          >
                            <RotateCw className="w-3.5 h-3.5 text-[#00e5ff]" />
                            <span>Girar 90°</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleDownloadEnhancedImage}
                            className="min-h-[38px] px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 flex items-center gap-1.5"
                          >
                            <Download className="w-3.5 h-3.5 text-[#00e5ff]" />
                            <span>Baixar Imagem</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleClearImage}
                            className="min-h-[38px] px-3 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/40 text-xs text-slate-400 hover:text-rose-300 flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Nova Foto</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={handleRunScan}
                          disabled={isProcessing}
                          className="min-h-[44px] px-5 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 disabled:opacity-50 text-black font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-[0_0_24px_rgba(0,229,255,0.45)] active:scale-95 transition-all"
                        >
                          <ScanLine className="w-4 h-4" />
                          <span>
                            {isProcessing
                              ? 'Escaneando...'
                              : mode === 'document'
                                ? 'Extrair Texto (OCR)'
                                : mode === 'object'
                                  ? 'Identificar Objetos'
                                  : 'Ler Código Agora'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 sm:p-10 text-center space-y-4 max-w-md">
                    <div className="w-16 h-16 rounded-2xl bg-cyan-950/60 border border-[#00e5ff]/50 flex items-center justify-center mx-auto text-[#00e5ff] shadow-[0_0_25px_rgba(0,229,255,0.2)]">
                      {mode === 'document' ? (
                        <FileText className="w-8 h-8" />
                      ) : mode === 'object' ? (
                        <Box className="w-8 h-8" />
                      ) : (
                        <QrCode className="w-8 h-8" />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-white">
                        {mode === 'document'
                          ? 'Escaneie Qualquer Documento'
                          : mode === 'object'
                            ? 'Escaneie Objetos e Qualquer Coisa'
                            : 'Escaneie QR Codes e Códigos de Barras'}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {mode === 'document'
                          ? 'Aponte a câmera ou envie foto de contratos, notas fiscais, RG, recibos, cadernos ou livros. Extraímos todo o texto em português e melhoramos a nitidez.'
                          : mode === 'object'
                            ? 'Fotografe eletrônicos, alimentos, plantas, animais, peças, móveis ou qualquer item. Nossa visão computacional detecta objetos, cores e explica tudo em português.'
                            : 'Ative a câmera ao vivo para leitura automática ou envie uma foto contendo QR Code ou código de barras.'}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => startCamera(facingMode)}
                        className="min-h-[44px] px-4 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold text-xs flex items-center gap-1.5 shadow-[0_0_18px_rgba(0,229,255,0.35)]"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Abrir Câmera</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-cyan-900 hover:border-[#00e5ff] font-semibold text-xs flex items-center gap-1.5"
                      >
                        <Upload className="w-4 h-4 text-[#00e5ff]" />
                        <span>Escolher Imagem</span>
                      </button>

                      {mode === 'document' && (
                        <button
                          type="button"
                          onClick={handleLoadSampleDocument}
                          className="min-h-[44px] px-3.5 rounded-xl bg-black hover:bg-cyan-950/40 text-[#00e5ff] border border-[#00e5ff]/40 font-semibold text-xs"
                        >
                          Testar com Documento Exemplo
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Live Results & AI Analysis */}
            <div className="lg:col-span-5 space-y-4">
              {scanError && (
                <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/50 text-xs text-rose-200 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{scanError}</span>
                </div>
              )}

              {/* DOCUMENT MODE RESULTS */}
              {mode === 'document' && (
                <div className="p-4 rounded-2xl bg-[#050b14] border border-cyan-950 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white">Texto Extraído do Documento</h3>
                      <p className="text-[11px] text-slate-400">
                        {ocrConfidence !== null
                          ? `Precisão estimada da leitura: ${ocrConfidence}%`
                          : 'Capture ou envie um documento e clique em Extrair Texto'}
                      </p>
                    </div>
                    {ocrText && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isSpeechSynthesisSupported() && (
                          <button
                            type="button"
                            onClick={() => handleToggleSpeak('ocr', ocrText)}
                            className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1 ${
                              isSpeakingKey === 'ocr'
                                ? 'bg-rose-950/70 border-rose-500/70 text-rose-300'
                                : 'bg-cyan-950/70 hover:bg-[#00e5ff] border-[#00e5ff]/60 text-[#00e5ff] hover:text-black'
                            }`}
                          >
                            {isSpeakingKey === 'ocr' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                            <span>{isSpeakingKey === 'ocr' ? 'Parar' : 'Ouvir'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyText(ocrText, 'ocr')}
                          className="min-h-[36px] px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 flex items-center gap-1"
                        >
                          {copiedKey === 'ocr' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-[#00e5ff]" />
                          )}
                          <span>{copiedKey === 'ocr' ? 'Copiado' : 'Copiar'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDownloadTxt}
                          className="min-h-[36px] px-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 flex items-center gap-1"
                          title="Baixar arquivo .TXT"
                        >
                          <Download className="w-3.5 h-3.5 text-[#00e5ff]" />
                          <span>.TXT</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <textarea
                    rows={8}
                    value={ocrText}
                    onChange={(e) => setOcrText(e.target.value)}
                    placeholder="O texto lido do seu documento aparecerá aqui. Você poderá editar, copiar, baixar em .TXT ou pedir para a IA organizar e resumir..."
                    className="w-full p-3 rounded-xl bg-black border border-cyan-950 focus:border-[#00e5ff] text-xs sm:text-sm text-slate-100 placeholder-slate-600 outline-none resize-y leading-relaxed"
                  />

                  <button
                    type="button"
                    onClick={handleRunDocumentAI}
                    disabled={!ocrText.trim() || isAnalyzingAI}
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#00e5ff]/15 hover:bg-[#00e5ff] disabled:opacity-40 text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    {isAnalyzingAI ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Organizando e Resumindo com IA...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Organizar, Corrigir e Resumir com IA</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* OBJECT MODE RESULTS */}
              {mode === 'object' && (
                <div className="p-4 rounded-2xl bg-[#050b14] border border-cyan-950 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white">Detecção de Objetos e Atributos</h3>
                    <p className="text-[11px] text-slate-400">
                      Reconhecimento visual de objetos, itens do dia a dia, cores e cena
                    </p>
                  </div>

                  {objectResult ? (
                    <div className="space-y-4">
                      {/* Bounding Box Objects */}
                      {objectResult.objects.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[11px] font-bold text-[#00e5ff] uppercase tracking-wider">
                            Objetos Localizados ({objectResult.objects.length})
                          </div>
                          <div className="space-y-2">
                            {objectResult.objects.map((obj, idx) => (
                              <div
                                key={`${obj.labelEn}-${idx}`}
                                className="p-2.5 rounded-xl bg-black border border-cyan-950 space-y-1.5"
                              >
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-bold text-white">{obj.labelPt}</span>
                                  <span className="font-mono text-[#00e5ff] tabular-nums">
                                    {obj.confidence}%
                                  </span>
                                </div>
                                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#00e5ff]"
                                    style={{ width: `${obj.confidence}%` }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* General 1000-Class MobileNet Recognition */}
                      {objectResult.classifications.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                            Classificação Geral (Qualquer Coisa)
                          </div>
                          <div className="space-y-1.5">
                            {objectResult.classifications.slice(0, 4).map((cls, idx) => (
                              <div
                                key={`${cls.labelEn}-${idx}`}
                                className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-black/80 border border-slate-800/80"
                              >
                                <span className="text-slate-200 capitalize truncate pr-2">{cls.labelEn}</span>
                                <span className="font-mono text-cyan-400 tabular-nums shrink-0">
                                  {cls.confidence}%
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Visual Metrics & Dominant Colors */}
                      <div className="p-3 rounded-xl bg-black/80 border border-slate-800/80 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>
                            {objectResult.visualMetrics.width} × {objectResult.visualMetrics.height} px ·{' '}
                            {objectResult.visualMetrics.orientation}
                          </span>
                          <span>{objectResult.visualMetrics.brightnessLabel}</span>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-[11px] text-slate-400">Cores dominantes:</span>
                          <div className="flex items-center gap-1.5">
                            {objectResult.visualMetrics.dominantColors.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => handleCopyText(hex, hex)}
                                title={`Copiar cor ${hex}`}
                                className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] font-mono text-slate-300 hover:border-[#00e5ff]"
                              >
                                <span
                                  className="w-3 h-3 rounded-sm border border-white/20"
                                  style={{ backgroundColor: hex }}
                                />
                                <span>{copiedKey === hex ? 'OK' : hex}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Ask custom question about the scanned object (with Voice Mic) */}
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={isListening && interimTranscript ? interimTranscript : objectQuestion}
                            onChange={(e) => setObjectQuestion(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && void handleReaskObjectAI(undefined, true)}
                            placeholder={
                              isListening
                                ? 'Nexus ouvindo sua pergunta sobre o objeto...'
                                : 'Digite ou fale no microfone sobre o objeto...'
                            }
                            className={`flex-1 px-3 py-2.5 rounded-xl bg-black border text-xs text-white placeholder-slate-500 outline-none ${
                              isListening ? 'border-rose-500' : 'border-cyan-950 focus:border-[#00e5ff]'
                            }`}
                          />
                          {isMicSupported && (
                            <button
                              type="button"
                              onClick={handleVoiceObjectQuestion}
                              disabled={isAnalyzingAI}
                              className={`min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center border transition-all shrink-0 ${
                                isListening
                                  ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                                  : 'bg-cyan-950/70 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/60'
                              }`}
                              title="Falar pergunta sobre o objeto no microfone"
                              aria-label="Falar pergunta sobre o objeto"
                            >
                              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            </button>
                          )}
                        </div>
                        {micError && (
                          <MicErrorNotice
                            message={micError}
                            isPermissionDenied={isPermissionDenied}
                            onRetryPermission={requestPermission}
                            onOpenHelp={() => setShowMicModal(true)}
                            onDismiss={clearMicError}
                            compact
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => void handleReaskObjectAI(undefined, true)}
                          disabled={isAnalyzingAI}
                          className="w-full min-h-[42px] px-4 rounded-xl bg-[#00e5ff]/15 hover:bg-[#00e5ff] disabled:opacity-40 text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 font-bold text-xs flex items-center justify-center gap-2 transition-all"
                        >
                          {isAnalyzingAI ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              <span>Gerando Análise em Português...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              <span>Explicar / Analisar Detalhes com IA</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 rounded-xl bg-black/60 border border-dashed border-cyan-950 text-center text-xs text-slate-400">
                      Capture ou envie a foto de qualquer objeto, produto, planta, eletrônico ou ambiente e clique em{' '}
                      <strong className="text-[#00e5ff]">Identificar Objetos</strong>.
                    </div>
                  )}
                </div>
              )}

              {/* QR & BARCODE MODE RESULTS */}
              {mode === 'qr' && (
                <div className="p-4 rounded-2xl bg-[#050b14] border border-cyan-950 space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-white">Leitura de QR Code e Códigos</h3>
                    <p className="text-[11px] text-slate-400">
                      Detecta automaticamente ao vivo pela câmera ou em fotos da galeria
                    </p>
                  </div>

                  {codeResult ? (
                    <div className="p-4 rounded-xl bg-black border border-[#00e5ff]/60 space-y-3 shadow-[0_0_20px_rgba(0,229,255,0.16)]">
                      <div className="text-[11px] font-mono font-bold text-[#00e5ff]">
                        Formato: {codeResult.format}
                      </div>
                      <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white break-all font-mono">
                        {codeResult.value}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyText(codeResult.value, 'qr')}
                          className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold text-xs flex items-center justify-center gap-1.5"
                        >
                          {copiedKey === 'qr' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          <span>{copiedKey === 'qr' ? 'Copiado!' : 'Copiar Conteúdo'}</span>
                        </button>

                        {codeResult.isUrl && (
                          <a
                            href={codeResult.value}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[42px] px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-[#00e5ff] border border-[#00e5ff]/50 font-bold text-xs flex items-center justify-center gap-1.5"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>Abrir Link</span>
                          </a>
                        )}

                        {codeResult.isUrl && onCheckLinkSecurity && (
                          <button
                            type="button"
                            onClick={() => {
                              feedback.feedback('launch');
                              stopCamera();
                              onClose();
                              onCheckLinkSecurity();
                            }}
                            className="w-full min-h-[42px] px-3 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/40 font-bold text-xs flex items-center justify-center gap-1.5"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>Verificar Link no AI Antivírus (#079)</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 rounded-xl bg-black/60 border border-dashed border-cyan-950 text-center text-xs text-slate-400">
                      Aponte a câmera ao vivo para um QR Code (leitura automática) ou envie uma foto e clique em{' '}
                      <strong className="text-[#00e5ff]">Ler Código Agora</strong>.
                    </div>
                  )}
                </div>
              )}

              {/* AI Summary / Explanation Card */}
              {aiAnalysis && (
                <div className="p-4 rounded-2xl bg-black border border-[#00e5ff]/50 shadow-[0_0_25px_rgba(0,229,255,0.14)] space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-900">
                    <span className="text-xs font-bold text-[#00e5ff] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Análise Inteligente IA NEXUS</span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isSpeechSynthesisSupported() && (
                        <button
                          type="button"
                          onClick={() => handleToggleSpeak('ai', aiAnalysis)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 ${
                            isSpeakingKey === 'ai'
                              ? 'bg-rose-950/70 border-rose-500/70 text-rose-300'
                              : 'bg-cyan-950/70 hover:bg-[#00e5ff] border-[#00e5ff]/60 text-[#00e5ff] hover:text-black'
                          }`}
                        >
                          {isSpeakingKey === 'ai' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          <span>{isSpeakingKey === 'ai' ? 'Parar' : 'Ouvir Nexus'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyText(aiAnalysis, 'ai')}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 flex items-center gap-1"
                      >
                        {copiedKey === 'ai' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-[#00e5ff]" />
                        )}
                        <span>{copiedKey === 'ai' ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>
                  </div>
                  <div className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-wrap max-h-[260px] overflow-y-auto pr-1">
                    {aiAnalysis}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <MicrophonePermissionModal
        isOpen={showMicModal}
        onClose={() => {
          setShowMicModal(false);
          clearMicError();
        }}
        onPermissionGranted={() => {
          clearMicError();
          setShowMicModal(false);
        }}
      />
    </div>
  );
};
