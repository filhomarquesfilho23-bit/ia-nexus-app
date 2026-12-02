import React, { useState, useEffect, useRef } from 'react';
import { AssistantTone, AITool } from '../types';
import { LibraryAITool } from '../data/aiLibraryData';
import {
  Sparkles,
  Send,
  ShieldCheck,
  Layers,
  ArrowRight,
  Sliders,
  Terminal,
  Globe,
  Gamepad2,
  Mic,
  MicOff,
  Search,
  Volume2,
  VolumeX,
  ExternalLink,
  Maximize2,
  Copy,
  Check,
  Video,
  HardHat,
  Crosshair,
  X,
} from 'lucide-react';
import { feedback } from '../utils/feedback';
import { copyTextSafely } from '../utils/clipboard';
import { useSpeechRecognition } from '../utils/useSpeechRecognition';
import { MicrophonePermissionModal } from './MicrophonePermissionModal';
import { MicErrorNotice } from './MicErrorNotice';
import { ROBOT_AVATARS, CATEGORY_ROBOT_AVATARS, getToolRobotImage } from '../utils/robotAvatars';
import { BlinkingRobotAvatar, ROBOT_EYE_PALETTE } from './BlinkingRobotAvatar';
import {
  unlockNexusVoice,
  speakAsNexus,
  stopNexusSpeech,
  isSpeechSynthesisSupported,
} from '../utils/nexusVoice';
import {
  searchAllNexusAIs,
  fetchSupportAITeaching,
  SupportSearchResult,
} from '../services/supportAIService';
import nexusRobotHandImg from '../assets/images/nexus_robot_hand_1796154775424.jpg';
import nexusOrbImg from '../assets/images/nexus_project_showcase_1796064628901.jpg';
import nexusEcoNeuralImg from '../assets/images/nexus_eco_neural_1796155468886.jpg';
import nexusEcoVisionImg from '../assets/images/nexus_eco_vision_1796155471145.jpg';
import nexusEcoShieldImg from '../assets/images/nexus_eco_shield_1796155470579.jpg';

const ECOSYSTEM_BACKDROPS = [
  {
    src: nexusEcoNeuralImg,
    label: 'Núcleo Neural',
    alt: 'Central Neural IA NEXUS com circuitos holográficos',
  },
  {
    src: nexusEcoVisionImg,
    label: 'Scanner & Robótica',
    alt: 'Laboratório óptico de visão computacional e robótica IA NEXUS',
  },
  {
    src: nexusEcoShieldImg,
    label: 'Escudo Cyber',
    alt: 'Núcleo de segurança cibernética e matriz de criação IA NEXUS',
  },
] as const;

interface HeroSectionProps {
  onSendMessage: (message: string, speakResponse?: boolean) => void;
  onExploreTools: () => void;
  onOpenSecurityScanner?: () => void;
  onOpenSiteBuilder?: () => void;
  onOpenGameBuilder?: () => void;
  onOpenSupportAI?: (query?: string, autoSpeak?: boolean) => void;
  onSelectTool?: (tool: AITool, autoStartVoice?: boolean) => void;
  onSelectLibraryTool?: (tool: LibraryAITool) => void;
  onHighlightCatalogTools?: (toolIds: string[], primaryToolId?: string) => void;
  isSending: boolean;
  currentTone: AssistantTone;
  speechRate?: number;
  onOpenSettings?: () => void;
}

const CORE_QUICK_TASKS = [
  { label: 'Pesquisar', query: 'Pesquisar qualquer IA ou assunto no catálogo', icon: Search },
  { label: 'Criar Vídeo', query: 'Criar Vídeo completo com roteiro, storyboard e legendas', icon: Video },
  { label: 'Projeto de Obra', query: 'Projeto de Obra com planta, orçamento, cronograma e 3D', icon: HardHat },
  { label: 'Criar Site', query: 'Criar Site profissional completo em HTML, UX e SEO', icon: Globe },
] as const;

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSendMessage,
  onExploreTools,
  onOpenSecurityScanner,
  onOpenSiteBuilder,
  onOpenGameBuilder,
  onOpenSupportAI,
  onSelectTool,
  onSelectLibraryTool,
  onHighlightCatalogTools,
  isSending,
  currentTone,
  speechRate = 1.04,
  onOpenSettings,
}) => {
  const [quickInput, setQuickInput] = useState('');
  const [centralResult, setCentralResult] = useState<SupportSearchResult | null>(null);
  const [centralAiText, setCentralAiText] = useState('');
  const [isCentralSpeaking, setIsCentralSpeaking] = useState(false);
  const [copiedCentral, setCopiedCentral] = useState(false);
  const [supportInput, setSupportInput] = useState('');
  const [supportResult, setSupportResult] = useState<SupportSearchResult | null>(null);
  const [isSupportSpeaking, setIsSupportSpeaking] = useState(false);
  const [copiedSupport, setCopiedSupport] = useState(false);
  const [micTarget, setMicTarget] = useState<'hero' | 'support'>('hero');
  const [showMicModal, setShowMicModal] = useState(false);
  const [ecoSlideIndex, setEcoSlideIndex] = useState(0);
  const centralJobRef = useRef(0);

  const sectionRef = useRef<HTMLElement | null>(null);
  const orbOriginRef = useRef<HTMLDivElement | null>(null);
  const sparksCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const registerCardRef = (key: string) => (el: HTMLElement | null) => {
    cardRefs.current[key] = el;
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setEcoSlideIndex((prev) => (prev + 1) % ECOSYSTEM_BACKDROPS.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      centralJobRef.current += 1;
      stopNexusSpeech();
    };
  }, []);

  // Falling Lights ejected by the spinning "N" orb every revolution -> hit cards and change their colors
  useEffect(() => {
    const canvas = sparksCanvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const syncCanvasSize = () => {
      const rect = section.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncCanvasSize) : null;
    ro?.observe(section);
    window.addEventListener('resize', syncCanvasSize);

    interface FallingLight {
      startX: number;
      startY: number;
      ctrlX: number;
      ctrlY: number;
      targetKey: string;
      offsetXRatio: number;
      offsetYRatio: number;
      progress: number;
      duration: number;
      colorHex: string;
      colorRgb: string;
      radius: number;
      trail: Array<{ x: number; y: number }>;
    }

    interface SplashSpark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      life: number;
      maxLife: number;
      size: number;
      rgb: string;
    }

    interface ImpactRipple {
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      alpha: number;
      rgb: string;
    }

    const lights: FallingLight[] = [];
    const splashes: SplashSpark[] = [];
    const ripples: ImpactRipple[] = [];
    const cardColorIdx: Record<string, number> = {};
    const hitTimers: Record<string, number> = {};

    const getOrbCenter = () => {
      const secRect = section.getBoundingClientRect();
      const orbEl = orbOriginRef.current;
      if (!orbEl) return { x: width * 0.45, y: 110 };
      const r = orbEl.getBoundingClientRect();
      return {
        x: r.left - secRect.left + r.width * 0.5,
        y: r.top - secRect.top + r.height * 0.5,
      };
    };

    const getCardPoint = (key: string, xRatio: number, yRatio: number) => {
      const el = cardRefs.current[key];
      if (!el) return null;
      const secRect = section.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      return {
        x: r.left - secRect.left + r.width * xRatio,
        y: r.top - secRect.top + r.height * yRatio,
      };
    };

    const applyCardColorImpact = (key: string, hex: string, rgb: string) => {
      const el = cardRefs.current[key];
      if (!el) return;
      el.style.setProperty('--card-neon', hex);
      el.style.setProperty('--card-neon-rgb', rgb);
      el.style.backgroundColor = `rgba(${rgb}, 0.13)`;

      el.classList.remove('nexus-card-hit');
      // Force reflow so rapid consecutive hits replay the flash animation cleanly
      void el.offsetWidth;
      el.classList.add('nexus-card-hit');
      if (hitTimers[key]) window.clearTimeout(hitTimers[key]);
      hitTimers[key] = window.setTimeout(() => {
        el.classList.remove('nexus-card-hit');
        el.style.backgroundColor = `rgba(${rgb}, 0.065)`;
      }, 690);
    };

    let spinCount = 0;
    const spawnOrbWave = (count: number) => {
      const availableKeys = Object.keys(cardRefs.current).filter((k) => Boolean(cardRefs.current[k]));
      if (availableKeys.length === 0) return;

      const origin = getOrbCenter();
      // Expanding energy ring right around the spinning N orb on each revolution
      const wavePalette = ROBOT_EYE_PALETTE[spinCount % ROBOT_EYE_PALETTE.length];
      ripples.push({
        x: origin.x,
        y: origin.y,
        radius: 14,
        maxRadius: 72,
        alpha: 0.72,
        rgb: wavePalette.rgb,
      });

      // Shuffle target squares so lights hit multiple different squares per revolution
      const shuffled = [...availableKeys].sort(() => Math.random() - 0.5);
      for (let i = 0; i < Math.min(count, shuffled.length); i++) {
        const targetKey = shuffled[i];
        const prevIdx = cardColorIdx[targetKey] ?? -1;
        let nextIdx = (spinCount * 3 + i * 2 + Math.floor(Math.random() * 5)) % ROBOT_EYE_PALETTE.length;
        if (nextIdx === prevIdx) {
          nextIdx = (nextIdx + 1) % ROBOT_EYE_PALETTE.length;
        }
        cardColorIdx[targetKey] = nextIdx;
        const theme = ROBOT_EYE_PALETTE[nextIdx];

        const offsetXRatio = 0.2 + Math.random() * 0.6;
        const offsetYRatio = 0.08 + Math.random() * 0.22;
        const targetPos = getCardPoint(targetKey, offsetXRatio, offsetYRatio);
        if (!targetPos) continue;

        const launchAngle = (Math.PI * 2 * i) / count + Math.random() * 0.8;
        const sx = origin.x + Math.cos(launchAngle) * 14;
        const sy = origin.y + Math.sin(launchAngle) * 10;

        // Arc leaps outward & slightly upward from the spinning ball before falling onto the square
        const leapX = (sx + targetPos.x) * 0.5 + (Math.random() - 0.5) * 120;
        const leapY = Math.min(sy, targetPos.y) - (42 + Math.random() * 56);

        lights.push({
          startX: sx,
          startY: sy,
          ctrlX: leapX,
          ctrlY: leapY,
          targetKey,
          offsetXRatio,
          offsetYRatio,
          progress: 0,
          duration: 0.92 + Math.random() * 0.42 + i * 0.12,
          colorHex: theme.hex,
          colorRgb: theme.rgb,
          radius: 3.4 + Math.random() * 1.8,
          trail: [],
        });
      }
      spinCount += 1;
    };

    // Initial wave shortly after mount so user immediately sees lights leaping from the ball
    let timeSinceWave = 1.45;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      timeSinceWave += dt;

      // Synced with 3.6s orb rotation: releases lights every 1.8s (half-turn 2 lights, full-turn 4 lights)
      if (timeSinceWave >= 1.8) {
        timeSinceWave = 0;
        spawnOrbWave(spinCount % 2 === 0 ? 4 : 2);
      }

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      // Update & draw falling light orbs
      for (let i = lights.length - 1; i >= 0; i--) {
        const l = lights[i];
        l.progress += dt / l.duration;
        const target = getCardPoint(l.targetKey, l.offsetXRatio, l.offsetYRatio);
        if (!target) {
          lights.splice(i, 1);
          continue;
        }

        const rawT = Math.min(1, l.progress);
        // Smooth gravity acceleration feel
        const t = rawT * rawT * 0.55 + rawT * 0.45;
        const omt = 1 - t;
        const x = omt * omt * l.startX + 2 * omt * t * l.ctrlX + t * t * target.x;
        const y = omt * omt * l.startY + 2 * omt * t * l.ctrlY + t * t * target.y;

        l.trail.push({ x, y });
        if (l.trail.length > 14) l.trail.shift();

        // Draw luminous comet tail
        for (let j = 1; j < l.trail.length; j++) {
          const p0 = l.trail[j - 1];
          const p1 = l.trail[j];
          const frac = j / l.trail.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(${l.colorRgb}, ${frac * 0.78})`;
          ctx.lineWidth = l.radius * frac * 1.45;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        // Draw radiant neon light orb head
        const halo = ctx.createRadialGradient(x, y, 0, x, y, l.radius * 5.2);
        halo.addColorStop(0, '#ffffff');
        halo.addColorStop(0.28, `rgba(${l.colorRgb}, 0.95)`);
        halo.addColorStop(0.62, `rgba(${l.colorRgb}, 0.32)`);
        halo.addColorStop(1, `rgba(${l.colorRgb}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(x, y, l.radius * 5.2, 0, Math.PI * 2);
        ctx.fill();

        // Shed tiny falling stardust spark occasionally
        if (Math.random() < 0.35 && splashes.length < 90) {
          splashes.push({
            x,
            y,
            vx: (Math.random() - 0.5) * 28,
            vy: -8 + Math.random() * 24,
            life: 0,
            maxLife: 0.35 + Math.random() * 0.25,
            size: 1.4 + Math.random() * 1.2,
            rgb: l.colorRgb,
          });
        }

        // Light touched the square -> trigger impact wave, splash sparks & color change!
        if (l.progress >= 1) {
          applyCardColorImpact(l.targetKey, l.colorHex, l.colorRgb);
          ripples.push({
            x: target.x,
            y: target.y,
            radius: 4,
            maxRadius: 46,
            alpha: 0.92,
            rgb: l.colorRgb,
          });
          for (let s = 0; s < 9; s++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 38 + Math.random() * 95;
            splashes.push({
              x: target.x,
              y: target.y,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 24,
              life: 0,
              maxLife: 0.42 + Math.random() * 0.32,
              size: 1.6 + Math.random() * 2,
              rgb: l.colorRgb,
            });
          }
          lights.splice(i, 1);
        }
      }

      // Draw expanding impact & orb pulse rings
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 6.5) + dt * 28;
        r.alpha -= dt * 1.75;
        if (r.alpha <= 0.02 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${r.rgb}, ${r.alpha})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // Draw impact splash sparks
      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          splashes.splice(i, 1);
          continue;
        }
        sp.vy += 170 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        const alpha = 1 - sp.life / sp.maxLife;
        ctx.fillStyle = `rgba(${sp.rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * alpha + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'source-over';
      animId = window.requestAnimationFrame(frame);
    };

    animId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(animId);
      ro?.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
      Object.values(hitTimers).forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const {
    isListening,
    isSupported: isMicSupported,
    errorMessage: micError,
    isPermissionDenied,
    interimTranscript,
    toggleListening,
    clearError: clearMicError,
    requestPermission,
  } = useSpeechRecognition();

  const runCentralAssistant = (rawQuery: string, speakReply = true) => {
    const clean = rawQuery.trim();
    if (!clean) return;
    const jobId = ++centralJobRef.current;
    const res = searchAllNexusAIs(clean);
    setCentralResult(res);
    setCentralAiText('');
    setCopiedCentral(false);

    if (speakReply && isSpeechSynthesisSupported()) {
      setIsSupportSpeaking(false);
      speakAsNexus(res.spokenAnswer, {
        rate: speechRate,
        onStart: () => setIsCentralSpeaking(true),
        onEnd: () => setIsCentralSpeaking(false),
      });
    }

    void fetchSupportAITeaching(res)
      .then((detailed) => {
        if (centralJobRef.current === jobId && detailed.trim()) {
          setCentralAiText(detailed.trim());
        }
      })
      .catch(() => {});
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim() || isSending) return;
    unlockNexusVoice();
    feedback.feedback('launch');
    const q = quickInput.trim();
    runCentralAssistant(q, true);
    setQuickInput('');
  };

  const handleHeroVoice = () => {
    unlockNexusVoice();
    feedback.feedback('click');
    stopNexusSpeech();
    setIsCentralSpeaking(false);
    clearMicError();
    setMicTarget('hero');
    toggleListening((transcript) => {
      const clean = transcript.trim();
      if (!clean) return;
      feedback.feedback('launch');
      runCentralAssistant(clean, true);
      setQuickInput('');
    });
  };

  const handleToggleCentralSpeak = () => {
    if (!centralResult || !isSpeechSynthesisSupported()) return;
    unlockNexusVoice();
    feedback.feedback('click');
    if (isCentralSpeaking) {
      stopNexusSpeech();
      setIsCentralSpeaking(false);
      return;
    }
    setIsSupportSpeaking(false);
    speakAsNexus((centralAiText || centralResult.spokenAnswer).replace(/[*#`]/g, ''), {
      rate: speechRate,
      onStart: () => setIsCentralSpeaking(true),
      onEnd: () => setIsCentralSpeaking(false),
    });
  };

  const handleCopyCentral = () => {
    if (!centralResult) return;
    const textToCopy = centralAiText || centralResult.spokenAnswer;
    void copyTextSafely(textToCopy).then((ok) => {
      if (ok) {
        feedback.feedback('execute');
        setCopiedCentral(true);
        window.setTimeout(() => setCopiedCentral(false), 2000);
      }
    });
  };

  const handleCopySupport = () => {
    if (!supportResult) return;
    void copyTextSafely(supportResult.spokenAnswer).then((ok) => {
      if (ok) {
        feedback.feedback('execute');
        setCopiedSupport(true);
        window.setTimeout(() => setCopiedSupport(false), 2000);
      }
    });
  };

  const runInlineSupport = (rawQuery: string, speakReply = true) => {
    const clean = rawQuery.trim();
    const res = searchAllNexusAIs(clean || 'Pesquisar');
    setSupportInput(clean);
    setSupportResult(res);
    setCopiedSupport(false);
    if (speakReply && isSpeechSynthesisSupported()) {
      setIsCentralSpeaking(false);
      speakAsNexus(res.spokenAnswer, {
        rate: speechRate,
        onStart: () => setIsSupportSpeaking(true),
        onEnd: () => setIsSupportSpeaking(false),
      });
    }
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    unlockNexusVoice();
    feedback.feedback('launch');
    runInlineSupport(supportInput || 'Pesquisar', true);
  };

  const handleSupportVoice = () => {
    unlockNexusVoice();
    feedback.feedback('click');
    stopNexusSpeech();
    setIsSupportSpeaking(false);
    clearMicError();
    setMicTarget('support');
    toggleListening((transcript) => {
      const clean = transcript.trim();
      if (!clean) return;
      feedback.feedback('launch');
      runInlineSupport(clean, true);
    });
  };

  const handleToggleSupportSpeak = () => {
    if (!supportResult || !isSpeechSynthesisSupported()) return;
    unlockNexusVoice();
    feedback.feedback('click');
    if (isSupportSpeaking) {
      stopNexusSpeech();
      setIsSupportSpeaking(false);
      return;
    }
    setIsCentralSpeaking(false);
    speakAsNexus(supportResult.spokenAnswer, {
      rate: speechRate,
      onStart: () => setIsSupportSpeaking(true),
      onEnd: () => setIsSupportSpeaking(false),
    });
  };

  const sampleQuickActions = [
    {
      label: 'Criador de Jogos HTML5',
      action: () => {
        if (onOpenGameBuilder) {
          feedback.feedback('launch');
          onOpenGameBuilder();
        } else {
          onSendMessage('Quero criar um jogo HTML5 completo com inteligência artificial gratuita');
        }
      },
      icon: Gamepad2,
      badge: 'Jogar Grátis',
      robot: ROBOT_AVATARS[4],
    },
    {
      label: 'Criador de Sites IA',
      action: () => {
        if (onOpenSiteBuilder) {
          feedback.feedback('launch');
          onOpenSiteBuilder();
        } else {
          onSendMessage('Quero criar um site completo em HTML com inteligência artificial gratuita');
        }
      },
      icon: Globe,
      badge: 'HTML Grátis',
      robot: ROBOT_AVATARS[2],
    },
    {
      label: 'Escanear link suspeito',
      action: () => {
        if (onOpenSecurityScanner) {
          feedback.feedback('click');
          onOpenSecurityScanner();
        } else {
          onSendMessage('Gostaria de verificar a segurança de um link suspeito');
        }
      },
      icon: ShieldCheck,
      badge: 'Ferramenta 079',
      robot: ROBOT_AVATARS[3],
    },
    {
      label: 'Explorar 16 categorias',
      action: () => {
        feedback.feedback('click');
        onExploreTools();
      },
      icon: Layers,
      badge: '100 Ferramentas',
      robot: CATEGORY_ROBOT_AVATARS[0],
    },
    {
      label: 'Refatorar código em Clean Arch',
      action: () => {
        feedback.feedback('click');
        onSendMessage('Como refatorar um módulo legado usando princípios de Clean Architecture e SOLID?');
      },
      icon: Terminal,
      badge: 'Ferramenta 081',
      robot: ROBOT_AVATARS[5],
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip bg-transparent border-b border-cyan-950/50 pt-3 pb-6 sm:pt-4 sm:pb-8 lg:pb-10"
    >
      {/* Live Canvas for Falling Neon Lights leaping from the Spinning "N" Orb onto the Squares */}
      <canvas
        ref={sparksCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 w-full h-full"
      />

      {/* Neon Cybernetic Background Accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#00e5ff]/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2" />
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none translate-x-1/3" />
      <div className="absolute inset-0 bg-[radial-gradient(#00e5ff_1px,transparent_1px)] [background-size:32px_32px] opacity-[0.03] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          
          {/* Left Column: Hero Copy & Actions */}
          <div className="lg:col-span-7 space-y-3 sm:space-y-4 text-center lg:text-left">
            
            {/* IA NEXUS Robot Holding Spinning Holographic "N" Showcase */}
            <div className="relative max-w-xl mx-auto lg:mx-0 overflow-hidden rounded-2xl border border-[#00e5ff]/50 bg-black shadow-[0_0_28px_rgba(0,229,255,0.22)]">
              <div className="relative aspect-video w-full overflow-hidden bg-black">
                {/* Futuristic Robot looking directly at its open palm */}
                <img
                  src={nexusRobotHandImg}
                  alt="Robô IA NEXUS segurando o holograma N girando na palma da mão"
                  className="w-full h-full object-cover object-center select-none"
                  referrerPolicy="no-referrer"
                  loading="eager"
                />

                {/* Blinking Glowing Cyan Eyes on the Main Hero Robot */}
                {[
                  { x: 39.2, y: 29.8 },
                  { x: 43.3, y: 31.3 },
                ].map((eye, idx) => (
                  <React.Fragment key={idx}>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full animate-robot-eye-glow"
                      style={{
                        left: `${eye.x}%`,
                        top: `${eye.y}%`,
                        width: '3.8%',
                        height: '5.5%',
                        background: 'radial-gradient(circle, #ffffff 15%, #00e5ff 55%, transparent 82%)',
                        boxShadow: '0 0 12px 3px rgba(0, 229, 255, 0.95)',
                        animationDuration: '3.6s',
                        animationDelay: '0.4s',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#040a14] animate-robot-eyelid"
                      style={{
                        left: `${eye.x}%`,
                        top: `${eye.y}%`,
                        width: '4.1%',
                        height: '5.8%',
                        animationDuration: '3.6s',
                        animationDelay: '0.4s',
                      }}
                    />
                  </React.Fragment>
                ))}

                {/* Holographic Spinning "N" Orb hovering directly above the robot's open palm */}
                <div
                  ref={orbOriginRef}
                  className="pointer-events-none absolute left-[72%] top-[41%] w-[36%] aspect-square mix-blend-screen animate-nexus-float"
                  style={{ perspective: '700px' }}
                >
                  {/* Soft radiant cyan aura connecting the orb to the palm light beam */}
                  <div className="absolute inset-0 rounded-full bg-[#00e5ff]/25 blur-xl animate-pulse" />

                  {/* Spinning Holographic Orbital Ring */}
                  <div className="absolute -inset-2 rounded-full border border-[#00e5ff]/75 shadow-[0_0_14px_rgba(0,229,255,0.75)] animate-nexus-ring" />

                  {/* Continuous 3D Spinning "N" Crystal Photo */}
                  <div className="relative w-full h-full animate-nexus-spin-3d">
                    <img
                      src={nexusOrbImg}
                      alt="Holograma N IA NEXUS girando"
                      className="w-full h-full object-cover scale-[1.55] nexus-orb-mask drop-shadow-[0_0_16px_rgba(0,229,255,0.95)] select-none"
                      referrerPolicy="no-referrer"
                      loading="eager"
                    />
                  </div>
                </div>

                {/* Top Cyan Hairline Accent */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00e5ff]/85 to-transparent" />

                {/* Compact Status Badge Overlaid at Top-Left */}
                <div className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1.5 pl-1 pr-2.5 py-0.5 max-w-[calc(100%-1.25rem)] rounded-full bg-black/75 backdrop-blur-sm border border-[#00e5ff]/50 shadow-[0_0_12px_rgba(0,229,255,0.25)] text-[10px] sm:text-[11px] text-white">
                  <img
                    src="/pwa-192x192.png"
                    alt="IA NEXUS"
                    className="w-4 h-4 rounded-full object-cover border border-[#00e5ff]/70 bg-black shrink-0"
                  />
                  <span className="font-semibold tracking-wide text-[#00e5ff] shrink-0">IA NEXUS</span>
                  <span className="text-slate-500">|</span>
                  <span className="text-slate-200 truncate">100 Ferramentas · 16 Categorias</span>
                </div>

                {/* Subtle bottom vignette */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              </div>
            </div>

            {/* Quick Interactive Input Box with Nexus Voice Mic */}
            <form onSubmit={handleSend} className="relative max-w-xl mx-auto lg:mx-0 space-y-1.5">
              <div
                className={`relative group flex items-center bg-[#040c18]/68 backdrop-blur-md border rounded-2xl p-1 transition-all duration-200 shadow-[0_4px_24px_rgba(0,0,0,0.65)] ${
                  isListening && micTarget === 'hero'
                    ? 'border-rose-500 shadow-[0_0_25px_rgba(244,63,94,0.35)]'
                    : 'border-cyan-500/35 group-focus-within:border-[#00e5ff] focus-within:shadow-[0_0_25px_rgba(0,229,255,0.28)]'
                }`}
              >
                <div className="pl-1.5 shrink-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="IA NEXUS"
                    className="w-6 h-6 rounded-lg object-cover border border-[#00e5ff]/50 bg-black"
                  />
                </div>
                <input
                  type="text"
                  value={isListening && micTarget === 'hero' && interimTranscript ? interimTranscript : quickInput}
                  onChange={(e) => setQuickInput(e.target.value)}
                  placeholder={
                    isListening && micTarget === 'hero'
                      ? 'Nexus ouvindo você falar...'
                      : 'Digite ou fale no microfone...'
                  }
                  disabled={isSending}
                  className="flex-1 min-w-0 bg-transparent border-0 px-2 sm:px-2.5 py-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-0 disabled:opacity-50"
                />
                {isMicSupported && (
                  <button
                    type="button"
                    onClick={handleHeroVoice}
                    disabled={isSending}
                    className={`mr-1 w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                      isListening && micTarget === 'hero'
                        ? 'bg-rose-600 text-white border-rose-400 shadow-[0_0_16px_rgba(244,63,94,0.65)] animate-pulse'
                        : 'bg-cyan-950/70 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/50'
                    }`}
                    title={isListening && micTarget === 'hero' ? 'Parar microfone' : 'Falar com Nexus por voz'}
                    aria-label={isListening && micTarget === 'hero' ? 'Parar microfone' : 'Falar com Nexus por voz'}
                  >
                    {isListening && micTarget === 'hero' ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={!quickInput.trim() || isSending}
                  className="nexus-btn-sheen px-2.5 sm:px-3.5 py-2 bg-[#00e5ff] hover:bg-cyan-300 disabled:bg-slate-800/80 disabled:text-slate-500 text-black font-bold rounded-xl text-xs flex items-center gap-1 sm:gap-1.5 transition-all shadow-[0_0_18px_rgba(0,229,255,0.45)] disabled:shadow-none active:scale-95 shrink-0"
                >
                  <span>{isSending ? '...' : 'Perguntar'}</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 4 Botões Rápidos do Assistente Central */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
                {CORE_QUICK_TASKS.map((task) => {
                  const Icon = task.icon;
                  return (
                    <button
                      key={task.label}
                      type="button"
                      onClick={() => {
                        unlockNexusVoice();
                        feedback.feedback('launch');
                        runCentralAssistant(task.query, true);
                      }}
                      className="px-2.5 py-2 rounded-xl bg-[#041120]/85 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/55 hover:border-[#00ffff] text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-[0_0_14px_rgba(0,255,255,0.16)] active:scale-95 transition-all"
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{task.label}</span>
                    </button>
                  );
                })}
              </div>

              {micError && micTarget === 'hero' && (
                <MicErrorNotice
                  message={micError}
                  isPermissionDenied={isPermissionDenied}
                  onRetryPermission={requestPermission}
                  onOpenHelp={() => setShowMicModal(true)}
                  onDismiss={clearMicError}
                />
              )}
            </form>

            {/* Resposta Direta do Assistente Central com Copiar, Voz e Atalhos em Ciano (#00ffff) */}
            {centralResult && (
              <div className="max-w-xl mx-auto lg:mx-0 p-3.5 rounded-2xl bg-[#030d18]/92 backdrop-blur-md border-2 border-[#00ffff]/80 shadow-[0_0_30px_rgba(0,255,255,0.28)] space-y-2.5 text-left">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Sparkles className="w-3.5 h-3.5 text-[#00ffff] shrink-0" />
                    <span className="text-xs font-extrabold text-[#00ffff] truncate">
                      {centralResult.intentLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCopyCentral}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/60 text-[11px] font-bold flex items-center gap-1 transition-all"
                      title="Copiar resposta"
                    >
                      {copiedCentral ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCentral ? 'Copiado!' : 'Copiar'}</span>
                    </button>
                    {isSpeechSynthesisSupported() && (
                      <button
                        type="button"
                        onClick={handleToggleCentralSpeak}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all border ${
                          isCentralSpeaking
                            ? 'bg-rose-600 text-white border-rose-400'
                            : 'bg-[#00ffff] hover:bg-cyan-200 text-black border-[#00ffff]'
                        }`}
                      >
                        {isCentralSpeaking ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                        <span>{isCentralSpeaking ? 'Parar Voz' : 'Voz'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        stopNexusSpeech();
                        setIsCentralSpeaking(false);
                        setCentralResult(null);
                      }}
                      className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800"
                      aria-label="Fechar resposta"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-100 leading-relaxed whitespace-pre-wrap">
                  {centralAiText || centralResult.spokenAnswer}
                </p>

                {centralResult.internalTools.length > 0 && (
                  <div className="space-y-1.5 pt-1 border-t border-cyan-950/80">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-[#00ffff]">
                      <span>Atalhos para o Catálogo (Destaque #00ffff):</span>
                      <button
                        type="button"
                        onClick={() => {
                          feedback.feedback('launch');
                          onHighlightCatalogTools?.(
                            centralResult.internalTools.map((t) => t.id),
                            centralResult.internalTools[0]?.id
                          );
                        }}
                        className="underline hover:text-white font-bold"
                      >
                        Destacar todas ({centralResult.internalTools.length})
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {centralResult.internalTools.slice(0, 5).map((tool) => (
                        <button
                          key={tool.id}
                          type="button"
                          onClick={() => {
                            feedback.feedback('launch');
                            onHighlightCatalogTools?.(
                              centralResult.internalTools.map((t) => t.id),
                              tool.id
                            );
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-[#00ffff]/12 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/75 text-[11px] font-bold flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,255,255,0.22)] active:scale-95 transition-all"
                          title={`Ir e destacar #${tool.id} ${tool.name} em ciano no catálogo`}
                        >
                          <Crosshair className="w-3 h-3 shrink-0" />
                          <span>#{tool.id} {tool.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {centralResult.modules.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const modId = centralResult.modules[0].id;
                        feedback.feedback('launch');
                        stopNexusSpeech();
                        setIsCentralSpeaking(false);
                        if (modId === 'site-builder') onOpenSiteBuilder?.();
                        else if (modId === 'game-builder') onOpenGameBuilder?.();
                        else if (modId === 'security-scanner') onOpenSecurityScanner?.();
                        else if (modId === 'tools-catalog') onExploreTools();
                        else if (modId === 'settings') onOpenSettings?.();
                        else onOpenSupportAI?.(centralResult.query, false);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#00ffff] hover:bg-cyan-200 text-black font-extrabold text-[11px] flex items-center gap-1.5"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>{centralResult.modules[0].actionLabel}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      feedback.feedback('click');
                      onSendMessage(centralResult.query, false);
                    }}
                    className="ml-auto text-[11px] font-bold text-[#00ffff] hover:text-white flex items-center gap-1"
                  >
                    <span>Continuar no Chat Nexus</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {/* Quick Direct Triggers / Suggested Prompts — 2-Column Mobile Grid with Robot Avatars */}
            <div className="space-y-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-mono text-center lg:text-left">
                Ações Rápidas em Destaque
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3 w-full max-w-2xl mx-auto lg:mx-0">
                {sampleQuickActions.map((action, i) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={i}
                      ref={registerCardRef(`quick-${i}`)}
                      type="button"
                      onClick={action.action}
                      className={`nexus-dynamic-card group w-full min-w-0 flex items-center gap-2 sm:gap-2.5 p-2 sm:p-2.5 backdrop-blur-md rounded-2xl text-left text-xs text-slate-100 hover:text-white active:scale-95 overflow-hidden border ${
                        i === 0
                          ? 'nexus-btn-sheen bg-[#051829]/72 hover:bg-[#08243d]/85'
                          : 'bg-[#040c18]/58 hover:bg-[#081c30]/75'
                      }`}
                    >
                      <BlinkingRobotAvatar
                        src={action.robot}
                        alt={`Robô ${action.label}`}
                        colorIndex={i}
                        className="w-8 h-8 sm:w-9 sm:h-9"
                        loading="eager"
                      />
                      <div className="min-w-0 flex-1 leading-tight">
                        <div className="font-bold text-[11px] sm:text-xs text-white transition-colors flex items-start gap-1">
                          <Icon className="nexus-card-accent w-3 h-3 shrink-0 mt-0.5" />
                          <span className="leading-snug break-words">{action.label}</span>
                        </div>
                        <div className="nexus-card-accent text-[10px] font-mono mt-0.5 truncate opacity-90">
                          {action.badge}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Metric Strip Highlights — Space Glass Robot Action Cards */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-2 max-w-lg mx-auto lg:mx-0 text-left border-t border-cyan-950/60">
              <button
                ref={registerCardRef('metric-0')}
                type="button"
                onClick={() => {
                  feedback.feedback('launch');
                  onExploreTools();
                }}
                className="nexus-dynamic-card group p-2 sm:p-3 bg-[#040c18]/58 hover:bg-[#081c30]/75 backdrop-blur-md border rounded-2xl sm:rounded-3xl text-left active:scale-95 flex flex-col justify-between gap-1.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-1">
                  <BlinkingRobotAvatar
                    src={CATEGORY_ROBOT_AVATARS[1]}
                    alt="Robô 100 Ferramentas"
                    colorIndex={6}
                    className="w-7 h-7 sm:w-9 sm:h-9"
                    loading="eager"
                  />
                  <div className="nexus-card-accent text-base sm:text-2xl font-black font-mono">100</div>
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-white font-semibold leading-tight truncate">Ferramentas</div>
                  <div className="nexus-card-accent mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold">
                    <span>Abrir</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>

              <button
                ref={registerCardRef('metric-1')}
                type="button"
                onClick={() => {
                  feedback.feedback('click');
                  onExploreTools();
                }}
                className="nexus-dynamic-card group p-2 sm:p-3 bg-[#040c18]/58 hover:bg-[#081c30]/75 backdrop-blur-md border rounded-2xl sm:rounded-3xl text-left active:scale-95 flex flex-col justify-between gap-1.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-1">
                  <BlinkingRobotAvatar
                    src={CATEGORY_ROBOT_AVATARS[2]}
                    alt="Robô 16 Categorias"
                    colorIndex={7}
                    className="w-7 h-7 sm:w-9 sm:h-9"
                    loading="eager"
                  />
                  <div className="nexus-card-accent text-base sm:text-2xl font-black font-mono">16</div>
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-white font-semibold leading-tight truncate">Categorias</div>
                  <div className="nexus-card-accent mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold">
                    <span>Explorar</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>

              <button
                ref={registerCardRef('metric-2')}
                type="button"
                onClick={() => {
                  feedback.feedback('launch');
                  if (onOpenSecurityScanner) {
                    onOpenSecurityScanner();
                  } else {
                    onExploreTools();
                  }
                }}
                className="nexus-dynamic-card group p-2 sm:p-3 bg-[#040c18]/58 hover:bg-[#081c30]/75 backdrop-blur-md border rounded-2xl sm:rounded-3xl text-left active:scale-95 flex flex-col justify-between gap-1.5 min-w-0"
              >
                <div className="flex items-center justify-between gap-1">
                  <BlinkingRobotAvatar
                    src={CATEGORY_ROBOT_AVATARS[4]}
                    alt="Robô AI Antivírus"
                    colorIndex={8}
                    className="w-7 h-7 sm:w-9 sm:h-9"
                    loading="eager"
                  />
                  <div className="nexus-card-accent text-sm sm:text-2xl font-black font-mono">#079</div>
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] sm:text-[11px] text-white font-semibold leading-tight truncate">AI Antivírus</div>
                  <div className="nexus-card-accent mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-bold">
                    <span>Escanear</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>
            </div>

          </div>

          {/* Right Column: Compact IA NEXUS Project Showcase Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-xs sm:max-w-sm">
              
              {/* Outer Cyber Glow Frame */}
              <div className="absolute -inset-0.5 bg-gradient-to-b from-[#00e5ff] via-cyan-600/35 to-transparent rounded-2xl blur-md opacity-35 transition duration-500" />
              
              <div
                ref={registerCardRef('showcase-main')}
                className="nexus-dynamic-card relative rounded-2xl overflow-hidden bg-[#030916]/68 backdrop-blur-md border"
              >
                {/* Ecossistema Neural Especializado — Compact Card Header with Rotating Project Photos */}
                <div className="relative overflow-hidden bg-black p-3.5 sm:p-4">
                  {/* Rotating High-Detail Project Photos Behind the Smaller Headline */}
                  <div className="pointer-events-none absolute inset-0">
                    {ECOSYSTEM_BACKDROPS.map((scene, idx) => (
                      <img
                        key={scene.label}
                        src={scene.src}
                        alt={scene.alt}
                        referrerPolicy="no-referrer"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-1000 ${
                          idx === ecoSlideIndex
                            ? 'opacity-72 scale-100'
                            : 'opacity-0 scale-105'
                        }`}
                      />
                    ))}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/82 via-black/58 to-black/40" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#030916] via-black/30 to-black/45" />
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00e5ff]/80 to-transparent" />
                  </div>

                  <div className="relative z-10 space-y-2 text-left">
                    <div className="space-y-1">
                      <h1 className="text-base sm:text-lg font-extrabold text-white tracking-tight leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                        Ecossistema Neural{' '}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#00e5ff] to-cyan-200 drop-shadow-[0_0_14px_rgba(0,229,255,0.55)]">
                          Especializado
                        </span>
                      </h1>
                      <p className="text-[11px] text-slate-200/95 leading-snug drop-shadow-[0_1px_6px_rgba(0,0,0,0.95)]">
                        100 ferramentas em 16 categorias com voz Nexus, scanner e segurança digital.
                      </p>
                    </div>

                    {/* Compact Mini Project Photo Thumbnails Switcher */}
                    <div className="pt-0.5 flex flex-wrap items-center gap-1">
                      {ECOSYSTEM_BACKDROPS.map((scene, idx) => {
                        const active = idx === ecoSlideIndex;
                        return (
                          <button
                            key={scene.label}
                            type="button"
                            onClick={() => {
                              feedback.feedback('click');
                              setEcoSlideIndex(idx);
                            }}
                            className={`group flex items-center gap-1 pr-1.5 pl-0.5 py-0.5 rounded-lg border backdrop-blur-md transition-all text-[9px] font-semibold ${
                              active
                                ? 'bg-black/85 border-[#00e5ff] text-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.35)]'
                                : 'bg-black/60 border-white/15 text-slate-300 hover:border-[#00e5ff]/60 hover:text-white'
                            }`}
                            title={`Ver detalhe: ${scene.label}`}
                          >
                            <img
                              src={scene.src}
                              alt={scene.label}
                              referrerPolicy="no-referrer"
                              className="w-5 h-3.5 rounded object-cover border border-white/20 shrink-0"
                            />
                            <span className="truncate">{scene.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* IA de Suporte Universal integrada diretamente no Card do Ecossistema */}
                <div className="p-3 bg-[#030916]/72 backdrop-blur-md space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <BlinkingRobotAvatar
                        src={ROBOT_AVATARS[0]}
                        alt="IA de Suporte Conectada a Todas as IAs"
                        colorIndex={1}
                        className="w-8 h-8 shrink-0"
                        loading="eager"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00e5ff] animate-ping shrink-0" />
                          <span className="text-[9px] font-mono text-[#00e5ff] font-bold uppercase tracking-wider truncate">
                            IA de Suporte · 200+ IAs
                          </span>
                        </div>
                        <h3 className="text-xs sm:text-sm font-extrabold text-white tracking-tight truncate">
                          Ensina, Pesquisa e Fala por Voz
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {onOpenSupportAI && (
                        <button
                          type="button"
                          onClick={() => {
                            unlockNexusVoice();
                            feedback.feedback('launch');
                            stopNexusSpeech();
                            setIsSupportSpeaking(false);
                            onOpenSupportAI(supportInput || supportResult?.query || '', false);
                          }}
                          className="p-1.5 rounded-lg bg-[#00e5ff]/15 hover:bg-[#00e5ff] border border-[#00e5ff]/50 text-[#00e5ff] hover:text-black transition-colors"
                          title="Abrir Central Completa da IA de Suporte"
                          aria-label="Abrir Central Completa da IA de Suporte"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onOpenSettings && (
                        <button
                          type="button"
                          onClick={onOpenSettings}
                          className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-[#00e5ff]/10 border border-slate-800 hover:border-[#00e5ff]/50 text-slate-300 hover:text-[#00e5ff] transition-colors"
                          title={`Tom: ${currentTone} · Ajustar Preferências`}
                        >
                          <Sliders className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Barra de Pesquisa + Voz da IA de Suporte */}
                  <form onSubmit={handleSupportSubmit} className="space-y-1.5">
                    <div
                      className={`flex items-center gap-1 p-1 rounded-xl bg-black/90 border transition-all ${
                        isListening && micTarget === 'support'
                          ? 'border-rose-500 shadow-[0_0_18px_rgba(244,63,94,0.45)]'
                          : 'border-[#00e5ff]/55 focus-within:border-[#00e5ff] focus-within:shadow-[0_0_18px_rgba(0,229,255,0.3)]'
                      }`}
                    >
                      <Search className="w-3.5 h-3.5 text-[#00e5ff] ml-1.5 shrink-0" />
                      <input
                        type="text"
                        value={
                          isListening && micTarget === 'support' && interimTranscript
                            ? interimTranscript
                            : supportInput
                        }
                        onChange={(e) => setSupportInput(e.target.value)}
                        placeholder={
                          isListening && micTarget === 'support'
                            ? 'Ouvindo seu pedido...'
                            : 'Ex: robô que cria foto...'
                        }
                        className="flex-1 min-w-0 bg-transparent px-1.5 py-1.5 text-[11px] sm:text-xs text-white placeholder-slate-400 outline-none"
                      />
                      {isMicSupported && (
                        <button
                          type="button"
                          onClick={handleSupportVoice}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-all shrink-0 ${
                            isListening && micTarget === 'support'
                              ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                              : 'bg-cyan-950/80 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border-[#00e5ff]/50'
                          }`}
                          title="Falar com a IA de Suporte por voz"
                          aria-label="Falar com a IA de Suporte por voz"
                        >
                          {isListening && micTarget === 'support' ? (
                            <MicOff className="w-3.5 h-3.5" />
                          ) : (
                            <Mic className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                      <button
                        type="submit"
                        className="px-2.5 py-1.5 rounded-lg bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-[10px] sm:text-[11px] flex items-center gap-1 active:scale-95 transition-all shrink-0"
                      >
                        <span>Buscar</span>
                      </button>
                    </div>
                    {micError && micTarget === 'support' && (
                      <MicErrorNotice
                        message={micError}
                        isPermissionDenied={isPermissionDenied}
                        onRetryPermission={requestPermission}
                        onOpenHelp={() => setShowMicModal(true)}
                        onDismiss={clearMicError}
                        compact
                      />
                    )}
                  </form>

                  {/* 4 Botões Rápidos no Ecossistema */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {CORE_QUICK_TASKS.map((task) => {
                      const Icon = task.icon;
                      return (
                        <button
                          key={task.label}
                          type="button"
                          onClick={() => {
                            unlockNexusVoice();
                            feedback.feedback('launch');
                            runInlineSupport(task.query, true);
                          }}
                          className="px-2 py-1.5 rounded-lg bg-black/85 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/55 hover:border-[#00ffff] text-[10px] font-bold flex items-center justify-center gap-1 transition-all active:scale-95"
                        >
                          <Icon className="w-3 h-3 shrink-0" />
                          <span className="truncate">{task.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Resposta Instantânea com Copiar, Voz e Atalhos em Ciano (#00ffff) direto no Card */}
                  {supportResult && (
                    <div className="p-2.5 rounded-xl bg-black/88 border border-[#00ffff]/70 space-y-2 text-left shadow-[0_0_22px_rgba(0,255,255,0.2)]">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] font-bold text-[#00ffff] truncate flex items-center gap-1">
                          <Sparkles className="w-3 h-3 shrink-0" />
                          <span className="truncate">{supportResult.intentLabel}</span>
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={handleCopySupport}
                            className="px-1.5 py-0.5 rounded-md bg-slate-900 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/55 text-[10px] font-bold flex items-center gap-1"
                            title="Copiar resposta"
                          >
                            {copiedSupport ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                            <span>{copiedSupport ? 'OK' : 'Copiar'}</span>
                          </button>
                          {isSpeechSynthesisSupported() && (
                            <button
                              type="button"
                              onClick={handleToggleSupportSpeak}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold flex items-center gap-1 shrink-0 ${
                                isSupportSpeaking
                                  ? 'bg-rose-600 text-white'
                                  : 'bg-[#00ffff] text-black'
                              }`}
                            >
                              {isSupportSpeaking ? (
                                <>
                                  <VolumeX className="w-3 h-3" />
                                  <span>Parar</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3 h-3" />
                                  <span>Voz</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-200 leading-snug line-clamp-4">
                        {supportResult.spokenAnswer}
                      </p>

                      {/* Módulo Direto do App Conectado */}
                      {supportResult.modules.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const modId = supportResult.modules[0].id;
                            feedback.feedback('launch');
                            stopNexusSpeech();
                            setIsSupportSpeaking(false);
                            if (modId === 'site-builder') onOpenSiteBuilder?.();
                            else if (modId === 'game-builder') onOpenGameBuilder?.();
                            else if (modId === 'security-scanner') onOpenSecurityScanner?.();
                            else if (modId === 'tools-catalog') onExploreTools();
                            else if (modId === 'settings') onOpenSettings?.();
                            else onOpenSupportAI?.(supportResult.query, false);
                          }}
                          className="w-full py-1.5 px-2.5 rounded-lg bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-[10px] flex items-center justify-between gap-1.5 active:scale-95 transition-all"
                        >
                          <span className="truncate">{supportResult.modules[0].actionLabel}</span>
                          <ArrowRight className="w-3 h-3 shrink-0" />
                        </button>
                      )}

                      {/* Atalhos que levam e destacam em Ciano (#00ffff) no Catálogo de 100 Ferramentas */}
                      {supportResult.internalTools.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap gap-1">
                            {supportResult.internalTools.slice(0, 4).map((tool) => (
                              <button
                                key={tool.id}
                                type="button"
                                onClick={() => {
                                  feedback.feedback('launch');
                                  stopNexusSpeech();
                                  setIsSupportSpeaking(false);
                                  onHighlightCatalogTools?.(
                                    supportResult.internalTools.map((t) => t.id),
                                    tool.id
                                  );
                                }}
                                className="px-2 py-1 rounded-lg bg-[#00ffff]/12 hover:bg-[#00ffff] text-[#00ffff] hover:text-black border border-[#00ffff]/70 text-[10px] font-bold flex items-center gap-1 active:scale-95 transition-all"
                                title={`Ir e destacar #${tool.id} ${tool.name} em ciano no catálogo`}
                              >
                                <Crosshair className="w-2.5 h-2.5 shrink-0" />
                                <span className="truncate">#{tool.id} {tool.name}</span>
                              </button>
                            ))}
                          </div>

                          {supportResult.internalTools.slice(0, 2).map((tool) => (
                            <div
                              key={tool.id}
                              className="flex items-center justify-between gap-1.5 p-1.5 rounded-lg bg-[#050f1d] border border-cyan-950 hover:border-[#00ffff]/70"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <img
                                  src={getToolRobotImage(tool.number, tool.category)}
                                  alt={tool.name}
                                  className="w-6 h-6 rounded-full object-cover object-top border border-[#00ffff]/60 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="text-[10px] font-bold text-white truncate">
                                    #{String(tool.number).padStart(2, '0')} {tool.name}
                                  </div>
                                  <div className="text-[9px] text-cyan-400 truncate">{tool.category}</div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  feedback.feedback('launch');
                                  stopNexusSpeech();
                                  setIsSupportSpeaking(false);
                                  onSelectTool?.(tool, false);
                                }}
                                className="px-2 py-1 rounded-md bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-[10px] shrink-0"
                              >
                                Abrir
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* IAs da Biblioteca Conectadas */}
                      {supportResult.libraryTools.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {supportResult.libraryTools.slice(0, 2).map((lib) => (
                            <button
                              key={lib.id}
                              type="button"
                              onClick={() => {
                                feedback.feedback('click');
                                stopNexusSpeech();
                                setIsSupportSpeaking(false);
                                onSelectLibraryTool?.(lib);
                              }}
                              className="flex-1 min-w-[110px] px-2 py-1 rounded-lg bg-slate-900 hover:bg-cyan-950 border border-cyan-900/70 hover:border-[#00e5ff] text-[10px] font-bold text-cyan-200 flex items-center justify-between gap-1 transition-all"
                            >
                              <span className="truncate">{lib.name}</span>
                              <ExternalLink className="w-2.5 h-2.5 text-[#00e5ff] shrink-0" />
                            </button>
                          ))}
                        </div>
                      )}

                      {onOpenSupportAI && (
                        <button
                          type="button"
                          onClick={() => {
                            feedback.feedback('launch');
                            stopNexusSpeech();
                            setIsSupportSpeaking(false);
                            onOpenSupportAI(supportResult.query, false);
                          }}
                          className="w-full py-1.5 px-2.5 rounded-lg bg-[#00e5ff]/15 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/55 text-[10px] font-extrabold flex items-center justify-center gap-1 transition-all"
                        >
                          <span>Ver Todas as IAs & Passo a Passo</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Direct compact buttons */}
                  <div className="pt-1 border-t border-slate-800/80 space-y-1.5">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          feedback.feedback('click');
                          onExploreTools();
                        }}
                        className="flex-1 py-1.5 px-2.5 bg-[#00e5ff]/10 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/40 hover:border-[#00e5ff] rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-all shadow-[0_0_12px_rgba(0,229,255,0.18)]"
                      >
                        <span>Ver Catálogo (100)</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>

                      {onOpenSecurityScanner && (
                        <button
                          type="button"
                          onClick={() => {
                            feedback.feedback('click');
                            onOpenSecurityScanner();
                          }}
                          className="py-1.5 px-2.5 bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-cyan-900 hover:border-cyan-500 rounded-xl text-[11px] font-semibold flex items-center justify-center gap-1 transition-all"
                          title="Abrir Scanner Preditivo de Links"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Scanner #079</span>
                        </button>
                      )}
                    </div>

                    {(onOpenSiteBuilder || onOpenGameBuilder) && (
                      <div className="grid grid-cols-2 gap-1.5">
                        {onOpenSiteBuilder && (
                          <button
                            type="button"
                            onClick={() => {
                              feedback.feedback('launch');
                              onOpenSiteBuilder();
                            }}
                            className="py-1.5 px-2 bg-[#050b14] hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/50 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all shadow-[0_0_10px_rgba(0,229,255,0.16)]"
                          >
                            <Globe className="w-3 h-3 shrink-0" />
                            <span className="truncate">Criador de Sites</span>
                          </button>
                        )}
                        {onOpenGameBuilder && (
                          <button
                            type="button"
                            onClick={() => {
                              feedback.feedback('launch');
                              onOpenGameBuilder();
                            }}
                            className="py-1.5 px-2 bg-[#050b14] hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/50 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 transition-all shadow-[0_0_10px_rgba(0,229,255,0.16)]"
                          >
                            <Gamepad2 className="w-3 h-3 shrink-0" />
                            <span className="truncate">Criador de Jogos</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

              </div>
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
    </section>
  );
};
