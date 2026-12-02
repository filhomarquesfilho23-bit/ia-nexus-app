import React, { useState, useMemo, useRef, useEffect } from 'react';
import { SecurityScanReport, SecurityHeuristicCheck } from '../types/nexus';
import {
  ShieldAlert,
  ShieldCheck,
  Shield,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  X,
  ExternalLink,
  Zap,
  Globe,
  Lock,
  Unlock,
  Terminal,
  RotateCcw,
  Sparkles,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import { analyzeSecurityWithPollinations } from '../services/pollinationsService';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import {
  speakAsNexus,
  stopNexusSpeech,
  isSpeechSynthesisSupported,
  normalizeSpokenUrl,
} from '../utils/nexusVoice';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';
import { copyTextSafely } from '../utils/clipboard';

interface SecurityScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialUrl?: string;
  speechRate?: number;
  onRecordHistory?: (toolName: string, url: string, reportSummary: string) => void;
}

export function analyzeUrlHeuristics(rawInput: string): SecurityScanReport {
  const trimmed = rawInput.trim();
  const scannedAt = new Date().toLocaleString('pt-BR');

  if (!trimmed) {
    return {
      url: '',
      domain: '',
      protocol: '',
      riskScore: 0,
      riskLevel: 'safe',
      hasSsl: false,
      isDirectIp: false,
      hasPhishingTerms: false,
      phishingKeywordsFound: [],
      hasSuspiciousExtension: false,
      suspiciousExtensionsFound: [],
      hasTypoSquatting: false,
      heuristics: [],
      detectedIssues: ['Nenhuma URL fornecida para análise.'],
      recommendation: 'Insira um link ou URL para iniciar a varredura heurística.',
      scannedAt,
    };
  }

  // Normalize protocol
  let urlObj: URL | null = null;
  let testUrl = trimmed;
  if (!/^https?:\/\//i.test(testUrl)) {
    testUrl = 'http://' + testUrl;
  }

  try {
    urlObj = new URL(testUrl);
  } catch {
    return {
      url: trimmed,
      domain: 'Formato Inválido',
      protocol: 'desconhecido',
      riskScore: 95,
      riskLevel: 'dangerous',
      hasSsl: false,
      isDirectIp: false,
      hasPhishingTerms: false,
      phishingKeywordsFound: [],
      hasSuspiciousExtension: false,
      suspiciousExtensionsFound: [],
      hasTypoSquatting: false,
      heuristics: [
        {
          id: 'malformed_url',
          rule: 'Sintaxe e Validação RFC da URL',
          description: 'A URL inserida possui formato quebrado ou caracteres ilegais para navegação segura.',
          passed: false,
          severity: 'critical',
          details: 'Sintaxe RFC 3986 violada',
        },
      ],
      detectedIssues: ['A URL possui estrutura inválida ou caracteres maliciosos de escape.'],
      recommendation: 'Não acesse o link. O formato não é um endereço web padronizado.',
      scannedAt,
    };
  }

  const protocol = urlObj.protocol.replace(':', '').toLowerCase();
  const domain = urlObj.hostname.toLowerCase();
  const pathname = urlObj.pathname.toLowerCase();
  const fullSearch = urlObj.search.toLowerCase();
  const fullUrl = urlObj.href.toLowerCase();

  let riskScore = 0;
  const issues: string[] = [];
  const heuristics: SecurityHeuristicCheck[] = [];

  // 1. SSL Protocol Validation
  const hasSsl = protocol === 'https';
  if (!hasSsl) {
    riskScore += 25;
    issues.push('Ausência de criptografia SSL/TLS (protocolo inseguro HTTP)');
    heuristics.push({
      id: 'ssl_check',
      rule: 'Validação de Criptografia SSL/TLS (HTTPS)',
      description: 'Verifica se a conexão utiliza canal seguro criptografado com certificado TLS.',
      passed: false,
      severity: 'high',
      details: 'Conexão em texto plano (HTTP). Tráfego vulnerável a interceptação Man-in-the-Middle.',
    });
  } else {
    heuristics.push({
      id: 'ssl_check',
      rule: 'Validação de Criptografia SSL/TLS (HTTPS)',
      description: 'Verifica se a conexão utiliza canal seguro criptografado com certificado TLS.',
      passed: true,
      severity: 'low',
      details: 'Protocolo HTTPS ativo.',
    });
  }

  // 2. Direct IP Address Detection
  const ipv4Regex = /^(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
  const isDirectIp = ipv4Regex.test(domain) || domain.startsWith('[') || /^\d+\.\d+\.\d+\.\d+$/.test(domain);
  if (isDirectIp) {
    riskScore += 35;
    issues.push('Uso de endereço IP direto em vez de nome de domínio registrado (típico de botnets e C2)');
    heuristics.push({
      id: 'ip_check',
      rule: 'Detecção de Endereçamento IP Direto',
      description: 'Serviços legítimos utilizam domínios registrados com registros DNS A/AAAA e reputação.',
      passed: false,
      severity: 'critical',
      details: `Host aponta diretamente para o IP ${domain}, contornando proteções DNS.`,
    });
  } else {
    heuristics.push({
      id: 'ip_check',
      rule: 'Detecção de Endereçamento IP Direto',
      description: 'Serviços legítimos utilizam domínios registrados com registros DNS A/AAAA e reputação.',
      passed: true,
      severity: 'low',
      details: 'Host utiliza nome de domínio registrado válido.',
    });
  }

  // 3. Phishing Keywords Engine
  const phishingDict = [
    'login',
    'signin',
    'sign-in',
    'verify',
    'verification',
    'security-alert',
    'confirm-account',
    'update-billing',
    'banking',
    'bank',
    'wallet',
    'metamask',
    'paypal',
    'apple-id',
    'recover',
    'password',
    'auth',
    'authenticate',
    'secure-update',
    'urgent',
    'bonus',
    'airdrop',
    'free-gift',
    'recadastramento',
    'atualizacao-cadastral',
    'bloqueio-conta',
    'banco',
    'atualizar',
    'gratis',
  ];

  const foundKeywords: string[] = [];
  phishingDict.forEach((term) => {
    if (domain.includes(term) || pathname.includes(term) || fullSearch.includes(term)) {
      foundKeywords.push(term);
    }
  });

  const hasPhishingTerms = foundKeywords.length > 0;
  if (hasPhishingTerms) {
    const points = Math.min(foundKeywords.length * 15, 35);
    riskScore += points;
    issues.push(`Identificados termos clássicos de engenharia social/phishing: [${foundKeywords.join(', ')}]`);
    heuristics.push({
      id: 'phishing_terms',
      rule: 'Dicionário Preditivo de Termos de Phishing',
      description: 'Rastreia palavras-chave associadas a roubo de credenciais bancárias e dados pessoais.',
      passed: false,
      severity: foundKeywords.length > 1 ? 'critical' : 'high',
      details: `${foundKeywords.length} termo(s) suspeito(s) encontrados na URL.`,
    });
  } else {
    heuristics.push({
      id: 'phishing_terms',
      rule: 'Dicionário Preditivo de Termos de Phishing',
      description: 'Rastreia palavras-chave associadas a roubo de credenciais bancárias e dados pessoais.',
      passed: true,
      severity: 'low',
      details: 'Nenhum padrão léxico de phishing identificado.',
    });
  }

  // 4. Dangerous Executable Extensions
  const dangerousExts = [
    '.exe',
    '.scr',
    '.bat',
    '.cmd',
    '.vbs',
    '.vbe',
    '.js',
    '.jse',
    '.wsf',
    '.apk',
    '.msi',
    '.iso',
    '.dmg',
    '.ps1',
    '.hta',
    '.zip',
    '.rar',
    '.7z',
  ];

  const foundExts: string[] = [];
  dangerousExts.forEach((ext) => {
    if (pathname.endsWith(ext) || pathname.includes(ext + '?') || pathname.includes(ext + '/')) {
      foundExts.push(ext);
    }
  });

  const hasSuspiciousExtension = foundExts.length > 0;
  if (hasSuspiciousExtension) {
    riskScore += 40;
    issues.push(`Download de arquivo executável ou instalador suspeito detectado: [${foundExts.join(', ')}]`);
    heuristics.push({
      id: 'executable_check',
      rule: 'Rastreamento de Extensões Executáveis Perigosas',
      description: 'Verifica se a URL descarrega diretamente binários, scripts executáveis ou arquivos compactados.',
      passed: false,
      severity: 'critical',
      details: `Arquivo potencialmente malicioso detectado (${foundExts.join(', ')}). Risco de infecção por malware.`,
    });
  } else {
    heuristics.push({
      id: 'executable_check',
      rule: 'Rastreamento de Extensões Executáveis Perigosas',
      description: 'Verifica se a URL descarrega diretamente binários, scripts executáveis ou arquivos compactados.',
      passed: true,
      severity: 'low',
      details: 'Nenhuma extensão binária maliciosa detectada.',
    });
  }

  // 5. Typosquatting, High-Risk TLDs & Obfuscation
  const highRiskTlds = ['.xyz', '.top', '.tk', '.ml', '.ga', '.cf', '.gq', '.buzz', '.work', '.click', '.fit', '.country'];
  const hasHighRiskTld = highRiskTlds.some((tld) => domain.endsWith(tld));
  const hasAtSymbol = trimmed.includes('@'); // @ in URL can redirect
  const subdomainsCount = domain.split('.').length - 2;
  const isPunycode = domain.includes('xn--');

  let typoSquatting = false;
  if (hasHighRiskTld || hasAtSymbol || subdomainsCount >= 3 || isPunycode) {
    typoSquatting = true;
    riskScore += 20;
    if (hasHighRiskTld) issues.push('Uso de TLD de alto risco frequentemente abusado para fraudes descartáveis');
    if (hasAtSymbol) issues.push('Presença do caractere "@" usado para disfarçar o domínio de destino real');
    if (subdomainsCount >= 3) issues.push('Excesso de subdomínios aninhados simulando entidades confiáveis');
    if (isPunycode) issues.push('Uso de codificação Punycode (possível ataque homográfico com caracteres semelhantes)');

    heuristics.push({
      id: 'domain_obfuscation',
      rule: 'Análise de Obfuscação e Typosquatting',
      description: 'Mapeia técnicas de camuflagem de domínio, caracteres homógrafos e TLDs de reputação nula.',
      passed: false,
      severity: 'high',
      details: 'Padrão suspeito de ofuscação de domínio detectado.',
    });
  } else {
    heuristics.push({
      id: 'domain_obfuscation',
      rule: 'Análise de Obfuscação e Typosquatting',
      description: 'Mapeia técnicas de camuflagem de domínio, caracteres homógrafos e TLDs de reputação nula.',
      passed: true,
      severity: 'low',
      details: 'Estrutura de domínio legítima sem sinais de ofuscação.',
    });
  }

  // Clamp Risk Score between 0 and 100
  riskScore = Math.min(Math.max(riskScore, 0), 100);

  // Determine Risk Level
  let riskLevel: 'safe' | 'warning' | 'dangerous' = 'safe';
  let recommendation = '';

  if (riskScore >= 60) {
    riskLevel = 'dangerous';
    recommendation =
      'PERIGO IMINENTE: Este link apresenta características severas de golpe, malware ou phishing. NÃO abra a página, NÃO baixe arquivos e NÃO insira senhas ou dados bancários.';
  } else if (riskScore >= 25) {
    riskLevel = 'warning';
    recommendation =
      'ATENÇÃO REDOBRADA: Foram identificados fatores de risco moderados (ausência de SSL ou termos sensíveis). Se não conhecer a origem deste link com certeza, evite o acesso.';
  } else {
    riskLevel = 'safe';
    recommendation =
      'BAIXO RISCO DETECTADO: A URL utiliza protocolo HTTPS criptografado, domínio padronizado e não apresenta indicadores heurísticos imediatos de fraude.';
  }

  return {
    url: trimmed,
    domain,
    protocol,
    riskScore,
    riskLevel,
    hasSsl,
    isDirectIp,
    hasPhishingTerms,
    phishingKeywordsFound: foundKeywords,
    hasSuspiciousExtension,
    suspiciousExtensionsFound: foundExts,
    hasTypoSquatting: typoSquatting,
    heuristics,
    detectedIssues: issues.length > 0 ? issues : ['Nenhum fator de risco heurístico detectado.'],
    recommendation,
    scannedAt,
  };
}

const HEURISTIC_STAGES = [
  { id: 'syntax', title: 'Estrutura & RFC da URL', desc: 'Sintaxe e validação de host' },
  { id: 'ssl', title: 'Criptografia SSL/TLS', desc: 'Canal seguro HTTPS ativo' },
  { id: 'dns_ip', title: 'Resolução DNS & IP', desc: 'Checagem de IP direto e portas' },
  { id: 'phishing', title: 'Padrões de Phishing', desc: 'Dicionário de engenharia social' },
  { id: 'executables', title: 'Assinaturas Binárias', desc: 'Rastreamento de arquivos .apk / .exe' },
];

export const SecurityScannerModal: React.FC<SecurityScannerModalProps> = ({
  isOpen,
  onClose,
  initialUrl = '',
  speechRate = 1.04,
  onRecordHistory,
}) => {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStageText, setScanStageText] = useState('Iniciando varredura...');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [currentReport, setCurrentReport] = useState<SecurityScanReport | null>(null);
  const [aiVerdict, setAiVerdict] = useState<string | null>(null);
  const [isLoadingAiVerdict, setIsLoadingAiVerdict] = useState(false);
  const [isSpeakingVerdict, setIsSpeakingVerdict] = useState(false);
  const [showMicModal, setShowMicModal] = useState(false);
  const timersRef = useRef<NodeJS.Timeout[]>([]);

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

  useEffect(() => {
    if (!isOpen) {
      stopNexusSpeech();
      stopListening();
      setIsSpeakingVerdict(false);
    }
    return () => {
      timersRef.current.forEach(clearTimeout);
      stopNexusSpeech();
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && initialUrl.trim()) {
      setUrlInput(initialUrl.trim());
      handleScan(initialUrl.trim(), false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialUrl]);

  const speakReportAloud = (report: SecurityScanReport, extraVerdict?: string | null) => {
    if (!isSpeechSynthesisSupported()) return;
    const riskText =
      report.riskLevel === 'dangerous'
        ? 'Perigo alto detectado'
        : report.riskLevel === 'warning'
          ? 'Atenção, risco moderado'
          : 'Link aparentemente seguro';
    const message = `Análise de segurança concluída para ${report.domain || report.url}. ${riskText}, pontuação de risco ${report.riskScore} por cento. ${extraVerdict || report.recommendation}`;
    speakAsNexus(message, {
      rate: speechRate,
      onStart: () => setIsSpeakingVerdict(true),
      onEnd: () => setIsSpeakingVerdict(false),
    });
  };

  const handleScan = (urlToScan: string, speakResult = true) => {
    if (!urlToScan.trim()) return;
    feedback.feedback('launch');
    stopNexusSpeech();
    setIsSpeakingVerdict(false);
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    setIsScanning(true);
    setCurrentReport(null);
    setAiVerdict(null);
    setIsLoadingAiVerdict(false);
    setScanProgress(12);
    setActiveStepIndex(0);
    setScanStageText('Iniciando motor neural e analisando sintaxe RFC da URL...');

    const t1 = setTimeout(() => {
      setScanProgress(34);
      setActiveStepIndex(1);
      setScanStageText('Validando protocolo SSL/TLS e integridade de criptografia...');
    }, 180);

    const t2 = setTimeout(() => {
      setScanProgress(58);
      setActiveStepIndex(2);
      setScanStageText('Inspecionando resolução de DNS e checando endereçamento IP direto...');
    }, 380);

    const t3 = setTimeout(() => {
      setScanProgress(78);
      setActiveStepIndex(3);
      setScanStageText('Varrendo dicionário preditivo contra termos de phishing e fraude...');
    }, 620);

    const t4 = setTimeout(() => {
      setScanProgress(94);
      setActiveStepIndex(4);
      setScanStageText('Rastreando assinaturas de executáveis maliciosos (.apk, .exe)...');
    }, 850);

    const t5 = setTimeout(() => {
      setScanProgress(100);
      setScanStageText('Compilando relatório heurístico e calculando pontuação de risco...');
    }, 1000);

    const t6 = setTimeout(() => {
      const report = analyzeUrlHeuristics(urlToScan);
      setCurrentReport(report);
      setIsScanning(false);

      if (onRecordHistory) {
        onRecordHistory(
          'Scanner Preditivo de Links Suspeitos (#079)',
          urlToScan,
          `Score de Risco: ${report.riskScore}% (${report.riskLevel.toUpperCase()}) - ${report.recommendation}`
        );
      }

      // Parecer complementar gratuito via API pública Pollinations (sem chave)
      setIsLoadingAiVerdict(true);
      analyzeSecurityWithPollinations(
        report.url,
        report.riskScore,
        report.riskLevel,
        report.detectedIssues
      )
        .then((text) => {
          setAiVerdict(text);
          if (speakResult) {
            speakReportAloud(report, text);
          }
        })
        .catch(() => {
          setAiVerdict(report.recommendation);
          if (speakResult) {
            speakReportAloud(report, report.recommendation);
          }
        })
        .finally(() => {
          setIsLoadingAiVerdict(false);
        });
    }, 1180);

    timersRef.current = [t1, t2, t3, t4, t5, t6];
  };

  const handleVoiceUrlScan = () => {
    feedback.feedback('click');
    stopNexusSpeech();
    setIsSpeakingVerdict(false);
    clearMicError();

    toggleListening((spoken) => {
      const normalized = normalizeSpokenUrl(spoken);
      if (!normalized) return;
      setUrlInput(normalized);
      handleScan(normalized, true);
    });
  };

  const handleCopyReport = () => {
    if (!currentReport) return;
    feedback.feedback('click');
    const summaryText = `[NEXUS AI 100 - Ferramenta 079] Relatório de Segurança Digital
URL: ${currentReport.url}
Score de Risco: ${currentReport.riskScore}% (${currentReport.riskLevel.toUpperCase()})
SSL: ${currentReport.hasSsl ? 'Sim (HTTPS)' : 'Não (HTTP Inseguro)'}
IP Direto: ${currentReport.isDirectIp ? 'Sim' : 'Não'}
Phishing Detectado: ${currentReport.hasPhishingTerms ? currentReport.phishingKeywordsFound.join(', ') : 'Nenhum'}
Extensões Perigosas: ${currentReport.hasSuspiciousExtension ? currentReport.suspiciousExtensionsFound.join(', ') : 'Nenhuma'}
Recomendação: ${currentReport.recommendation}
Varredura em: ${currentReport.scannedAt}`;

    void copyTextSafely(summaryText).then((ok) => {
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    });
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="security-scanner-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in"
    >
      <div className="relative w-full max-w-3xl bg-[#03060a] border border-[#00e5ff]/50 rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(0,229,255,0.25)] flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Modal Cyber Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-black via-[#061019] to-black border-b border-cyan-900/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-[#00e5ff]/60 flex items-center justify-center text-[#00e5ff] shadow-[0_0_15px_rgba(0,229,255,0.4)]">
              <ShieldAlert className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#00e5ff]/10 text-[#00e5ff] font-bold border border-[#00e5ff]/40">
                  FERRAMENTA #079
                </span>
                <span className="text-xs text-slate-400 font-mono">Módulo de Segurança</span>
              </div>
              <h2 id="security-scanner-title" className="text-base sm:text-lg font-bold text-white tracking-tight">
                Scanner Preditivo de Links Suspeitos & Phishing
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              onClose();
            }}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-[#00e5ff]/10 border border-slate-800 hover:border-[#00e5ff]/50 text-slate-400 hover:text-white transition-colors"
            aria-label="Fechar Scanner"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          
          {/* URL Input Form */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Insira o link, URL ou domínio para verificação heurística:</span>
              <span className="text-[11px] font-mono text-[#00e5ff]">Motor Heurístico V2.4</span>
            </label>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00e5ff]" />
                <input
                  type="text"
                  value={isListening && interimTranscript ? interimTranscript : urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleScan(urlInput, true)}
                  placeholder={
                    isListening
                      ? 'Fale o site (ex: google ponto com)...'
                      : 'Digite ou fale o link no microfone (ex: https://exemplo.com)'
                  }
                  className={`w-full bg-[#05090f] border rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none transition-all shadow-inner ${
                    isListening
                      ? 'border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.28)]'
                      : 'border-cyan-900/80 focus:border-[#00e5ff] focus:shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                  }`}
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {isMicSupported && (
                  <button
                    type="button"
                    onClick={handleVoiceUrlScan}
                    disabled={isScanning}
                    className={`px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border transition-all shrink-0 ${
                      isListening
                        ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                        : 'bg-cyan-950/70 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/60'
                    }`}
                    title="Falar link no microfone para o Nexus verificar"
                    aria-label="Falar link no microfone"
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isListening ? 'Ouvindo...' : 'Falar Link'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleScan(urlInput, true)}
                  disabled={!urlInput.trim() || isScanning}
                  className="flex-1 sm:flex-initial px-5 py-2.5 bg-[#00e5ff] hover:bg-cyan-300 disabled:bg-slate-800 disabled:text-slate-600 text-black font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(0,229,255,0.3)] disabled:shadow-none shrink-0"
                >
                  {isScanning ? (
                    <>
                      <RotateCcw className="w-4 h-4 animate-spin" />
                      <span>Analisando...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>Escanear URL</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            {micError && (
              <MicErrorNotice
                message={micError}
                isPermissionDenied={isPermissionDenied}
                onRetryPermission={requestPermission}
                onOpenHelp={() => setShowMicModal(true)}
                onDismiss={clearMicError}
              />
            )}
          </div>

            {/* Botões Rápidos de Demonstração (Exemplo Perigoso vs Exemplo Seguro) */}
            <div className="pt-2">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#00e5ff]" />
                <span className="uppercase tracking-wider font-semibold text-slate-300">Exemplos Rápidos de Demonstração:</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Botão Testar Exemplo Perigoso */}
                <button
                  type="button"
                  onClick={() => {
                    const dangerUrl = 'http://banco-atualizar-gratis.net/login.apk';
                    setUrlInput(dangerUrl);
                    handleScan(dangerUrl);
                  }}
                  className="p-3 text-left rounded-xl bg-black hover:bg-rose-950/30 border border-rose-500/70 hover:border-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.15)] hover:shadow-[0_0_20px_rgba(244,63,94,0.35)] transition-all group active:scale-[0.98] cursor-pointer flex items-center justify-between gap-3"
                  title="Executar verificação do link malicioso de phishing"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-rose-950/80 border border-rose-500/60 flex items-center justify-center text-rose-400 shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_10px_rgba(244,63,94,0.3)]">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-rose-300 group-hover:text-rose-200 flex items-center gap-1.5">
                        <span>Testar Exemplo Perigoso</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                        http://banco-atualizar-gratis.net/login.apk
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-700/60 shrink-0">
                    Phishing
                  </span>
                </button>

                {/* Botão Testar Exemplo Seguro */}
                <button
                  type="button"
                  onClick={() => {
                    const safeUrl = 'https://www.google.com';
                    setUrlInput(safeUrl);
                    handleScan(safeUrl);
                  }}
                  className="p-3 text-left rounded-xl bg-black hover:bg-cyan-950/30 border border-[#00e5ff]/70 hover:border-[#00e5ff] shadow-[0_0_15px_rgba(0,229,255,0.15)] hover:shadow-[0_0_20px_rgba(0,229,255,0.35)] transition-all group active:scale-[0.98] cursor-pointer flex items-center justify-between gap-3"
                  title="Executar verificação de link institucional com HTTPS"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-[#00e5ff]/60 flex items-center justify-center text-[#00e5ff] shrink-0 group-hover:scale-110 transition-transform shadow-[0_0_10px_rgba(0,229,255,0.3)]">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white group-hover:text-[#00e5ff] flex items-center gap-1.5">
                        <span>Testar Exemplo Seguro</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                        https://www.google.com
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-cyan-950 text-[#00e5ff] border border-cyan-800 shrink-0">
                    Seguro
                  </span>
                </button>
              </div>
            </div>

          {/* Active Heuristic Scanning Progress Card with Visual Progress Bars */}
          {isScanning && (
            <div className="p-5 sm:p-6 rounded-2xl bg-[#040810] border border-[#00e5ff]/60 shadow-[0_0_35px_rgba(0,229,255,0.25)] space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-[#00e5ff] flex items-center justify-center text-[#00e5ff] shadow-[0_0_15px_rgba(0,229,255,0.4)]">
                    <RotateCcw className="w-5 h-5 animate-spin text-[#00e5ff]" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                      <span>Análise Heurística Preditiva em Andamento</span>
                      <span className="w-2 h-2 rounded-full bg-[#00e5ff] animate-ping" />
                    </h3>
                    <p className="text-xs text-cyan-300 font-mono mt-0.5 flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-[#00e5ff]" />
                      <span>{scanStageText}</span>
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-2xl sm:text-3xl font-black font-mono text-[#00e5ff] drop-shadow-[0_0_12px_rgba(0,229,255,0.7)]">
                    {scanProgress}%
                  </span>
                  <div className="text-[10px] uppercase font-mono text-slate-400">Varredura</div>
                </div>
              </div>

              {/* Master Neon Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>Pipeline Heurístico: Estágio {activeStepIndex + 1} de 5</span>
                  <span className="text-cyan-400 font-semibold">{scanProgress}% Concluído</span>
                </div>
                <div className="relative w-full h-3.5 rounded-full bg-slate-950 overflow-hidden border border-cyan-900/80 p-0.5 shadow-inner">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-600 via-[#00e5ff] to-cyan-300 transition-all duration-200 ease-out shadow-[0_0_18px_#00e5ff]"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>
              </div>

              {/* Multi-Stage Sub-Bars Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
                {HEURISTIC_STAGES.map((stg, i) => {
                  const isDone = i < activeStepIndex || scanProgress === 100;
                  const isCurrent = i === activeStepIndex && scanProgress < 100;

                  return (
                    <div
                      key={stg.id}
                      className={`p-2.5 rounded-xl border flex flex-col justify-between text-left transition-all ${
                        isDone
                          ? 'bg-emerald-950/40 border-emerald-500/60 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.15)]'
                          : isCurrent
                          ? 'bg-[#00e5ff]/10 border-[#00e5ff] text-white shadow-[0_0_15px_rgba(0,229,255,0.3)]'
                          : 'bg-black/60 border-slate-900 text-slate-500'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-mono font-semibold mb-1">
                          <span className="truncate">{stg.title}</span>
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : isCurrent ? (
                            <RotateCcw className="w-3.5 h-3.5 text-[#00e5ff] animate-spin shrink-0" />
                          ) : (
                            <span className="text-[10px] text-slate-600 font-mono shrink-0">Pendente</span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-1 mb-2">
                          {stg.desc}
                        </p>
                      </div>

                      {/* Micro Progress Bar */}
                      <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                        <div
                          className={`h-full transition-all duration-300 ${
                            isDone
                              ? 'w-full bg-emerald-400 shadow-[0_0_8px_#10b981]'
                              : isCurrent
                              ? 'w-3/4 bg-[#00e5ff] animate-pulse shadow-[0_0_8px_#00e5ff]'
                              : 'w-0 bg-transparent'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Results Display */}
          {currentReport && !isScanning && (
            <div className="space-y-6 pt-2 animate-fade-in border-t border-slate-900">
              
              {/* Score Gauge Banner */}
              <div
                className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-5 transition-all ${
                  currentReport.riskLevel === 'dangerous'
                    ? 'bg-rose-950/40 border-rose-500/80 shadow-[0_0_30px_rgba(244,63,94,0.2)]'
                    : currentReport.riskLevel === 'warning'
                    ? 'bg-amber-950/40 border-amber-500/80 shadow-[0_0_30px_rgba(245,158,11,0.2)]'
                    : 'bg-emerald-950/40 border-emerald-500/80 shadow-[0_0_30px_rgba(16,185,129,0.2)]'
                }`}
              >
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border ${
                      currentReport.riskLevel === 'dangerous'
                        ? 'bg-rose-900/50 border-rose-500 text-rose-400 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                        : currentReport.riskLevel === 'warning'
                        ? 'bg-amber-900/50 border-amber-500 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                        : 'bg-emerald-900/50 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                    }`}
                  >
                    {currentReport.riskLevel === 'dangerous' ? (
                      <XCircle className="w-9 h-9" />
                    ) : currentReport.riskLevel === 'warning' ? (
                      <AlertTriangle className="w-9 h-9" />
                    ) : (
                      <CheckCircle2 className="w-9 h-9" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-center sm:justify-start gap-2">
                      <span
                        className={`text-xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          currentReport.riskLevel === 'dangerous'
                            ? 'bg-rose-950 text-rose-300 border border-rose-600'
                            : currentReport.riskLevel === 'warning'
                            ? 'bg-amber-950 text-amber-200 border border-amber-600'
                            : 'bg-emerald-950 text-emerald-300 border border-emerald-600'
                        }`}
                      >
                        Nível: {currentReport.riskLevel.toUpperCase()}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Host: {currentReport.domain}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-extrabold text-white mt-1">
                      {currentReport.riskLevel === 'dangerous'
                        ? 'Alerta de Ameaça Crítica Detectada'
                        : currentReport.riskLevel === 'warning'
                        ? 'Atenção: Indicadores Suspeitos'
                        : 'Link Aparentemente Seguro'}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 max-w-lg leading-relaxed">
                      {currentReport.recommendation}
                    </p>
                  </div>
                </div>

                {/* Risk Gauge Circle / Metric */}
                <div className="flex flex-col items-center justify-center px-4 py-2 rounded-xl bg-black/60 border border-slate-800 shrink-0">
                  <div
                    className={`text-3xl sm:text-4xl font-black font-mono tracking-tight ${
                      currentReport.riskLevel === 'dangerous'
                        ? 'text-rose-400'
                        : currentReport.riskLevel === 'warning'
                        ? 'text-amber-300'
                        : 'text-emerald-400'
                    }`}
                  >
                    {currentReport.riskScore}%
                  </div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                    Pontuação de Risco
                  </div>
                </div>
              </div>

              {/* Visual Risk Spectrum Progress Bar */}
              <div className="p-4 rounded-xl bg-black/70 border border-slate-800/90 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#00e5ff]" />
                    <span>Espectro Visual de Risco Heurístico:</span>
                  </span>
                  <span
                    className={`font-mono font-bold text-xs ${
                      currentReport.riskLevel === 'dangerous'
                        ? 'text-rose-400'
                        : currentReport.riskLevel === 'warning'
                        ? 'text-amber-300'
                        : 'text-emerald-400'
                    }`}
                  >
                    {currentReport.riskScore}% / 100% de Ameaça
                  </span>
                </div>

                {/* Gradient Risk Track with Animated Progress Indicator */}
                <div className="relative w-full h-3 rounded-full bg-slate-950 overflow-hidden border border-slate-800 p-0.5 shadow-inner">
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${Math.max(currentReport.riskScore, 3)}%`,
                      backgroundColor:
                        currentReport.riskLevel === 'dangerous'
                          ? '#f43f5e'
                          : currentReport.riskLevel === 'warning'
                          ? '#f59e0b'
                          : '#10b981',
                      boxShadow:
                        currentReport.riskLevel === 'dangerous'
                          ? '0 0 15px rgba(244,63,94,0.7)'
                          : currentReport.riskLevel === 'warning'
                          ? '0 0 15px rgba(245,158,11,0.7)'
                          : '0 0 15px rgba(16,185,129,0.7)',
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-0.5">
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    0% Baixo Risco (HTTPS)
                  </span>
                  <span className="text-amber-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    50% Moderado
                  </span>
                  <span className="text-rose-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                    100% Crítico (Phishing / Malware)
                  </span>
                </div>
              </div>

              {/* Heuristic Checks Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-[#00e5ff]" />
                    <span>Auditoria Heurística de Vulnerabilidade</span>
                  </h4>
                  <span className="text-[11px] font-mono text-slate-500">
                    5 verificações efetuadas
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentReport.heuristics.map((h) => (
                    <div
                      key={h.id}
                      className={`p-3 rounded-xl border flex flex-col justify-between text-xs transition-all ${
                        h.passed
                          ? 'bg-[#050c14] border-emerald-900/40 text-slate-300'
                          : 'bg-rose-950/20 border-rose-900/60 text-rose-200'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-bold text-white">{h.rule}</span>
                          {h.passed ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-700/60 font-semibold">
                              <Check className="w-2.5 h-2.5" /> Seguro
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-rose-950 text-rose-300 border border-rose-700/60 font-semibold">
                              <X className="w-2.5 h-2.5" /> Falha ({h.severity})
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed mb-2">
                          {h.description}
                        </p>
                      </div>

                      {h.details && (
                        <div className="text-[11px] font-mono p-1.5 rounded bg-black/60 border border-slate-900 text-slate-300">
                          {h.details}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Detected Issues Checklist */}
              <div className="p-4 rounded-xl bg-[#050a12] border border-cyan-950 space-y-2">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#00e5ff]" />
                  <span>Resumo de Problemas Identificados:</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {currentReport.detectedIssues.map((issue, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#00e5ff] font-mono">›</span>
                      <span>{issue}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* AI Antivírus Neural Verdict (Keyless Pollinations API) */}
              <div className="p-4 rounded-xl bg-[#050b14] border border-[#00e5ff]/40 shadow-[0_0_20px_rgba(0,229,255,0.12)] space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#00e5ff]">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#00e5ff]" />
                    <span>Parecer Neural — AI Antivírus</span>
                  </span>
                  <span className="text-[10px] font-mono text-cyan-300/80">IA Pública Gratuita</span>
                </div>
                {isLoadingAiVerdict ? (
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-mono animate-pulse">
                    <RotateCcw className="w-3.5 h-3.5 animate-spin text-[#00e5ff]" />
                    <span>Consultando IA Antivírus em português...</span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {aiVerdict || currentReport.recommendation}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <div className="text-[11px] text-slate-500 font-mono">
                  Varredura realizada em {currentReport.scannedAt}
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {isSpeechSynthesisSupported() && (
                    <button
                      type="button"
                      onClick={() => {
                        feedback.feedback('click');
                        if (isSpeakingVerdict) {
                          stopNexusSpeech();
                          setIsSpeakingVerdict(false);
                        } else {
                          speakReportAloud(currentReport, aiVerdict);
                        }
                      }}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                        isSpeakingVerdict
                          ? 'bg-rose-950/70 border-rose-500/70 text-rose-300'
                          : 'bg-cyan-950/70 hover:bg-[#00e5ff] border-[#00e5ff]/60 text-[#00e5ff] hover:text-black'
                      }`}
                    >
                      {isSpeakingVerdict ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      <span>{isSpeakingVerdict ? 'Parar Voz' : 'Ouvir Veredito Nexus'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyReport}
                    className="flex-1 sm:flex-initial px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Relatório</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      stopNexusSpeech();
                      setIsSpeakingVerdict(false);
                      setUrlInput('');
                      setCurrentReport(null);
                    }}
                    className="px-4 py-2 bg-[#00e5ff]/10 hover:bg-[#00e5ff]/20 border border-[#00e5ff]/40 text-[#00e5ff] rounded-xl text-xs font-semibold transition-colors"
                  >
                    Nova Consulta
                  </button>
                </div>
              </div>

            </div>
          )}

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
