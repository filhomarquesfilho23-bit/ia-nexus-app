import React, { useEffect, useRef } from 'react';
import nexusSpaceRobotImg from '../assets/images/nexus_settings_robot_1796157947841.jpg';

interface Star {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  color: string;
  isBright: boolean;
  driftY: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  thickness: number;
  color: string;
  sparks: Array<{ x: number; y: number; alpha: number; r: number }>;
}

const STAR_COLORS = [
  '#ffffff',
  '#ffffff',
  '#e0f2fe',
  '#bae6fd',
  '#fef9c3',
  '#a5f3fc',
  '#e2e8f0',
];

/**
 * Fundo espacial noturno realista em tempo real para todo o aplicativo:
 * nebulosas sutis de céu noturno, estrelas fixas e muito brilhantes cintilando
 * com raios de luz e estrelas cadentes caindo continuamente pelo céu.
 */
export const DeepSpaceStarfield: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let stars: Star[] = [];
    let shootingStars: ShootingStar[] = [];
    let nebulaCanvas: HTMLCanvasElement | null = null;

    const buildNebulaLayer = () => {
      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.floor(width));
      off.height = Math.max(1, Math.floor(height));
      const octx = off.getContext('2d');
      if (!octx) return off;

      // Céu noturno profundo bem escuro para as estrelas brilharem com máximo contraste
      const bgGrad = octx.createLinearGradient(0, 0, width * 0.35, height);
      bgGrad.addColorStop(0, '#000105');
      bgGrad.addColorStop(0.5, '#010309');
      bgGrad.addColorStop(1, '#000003');
      octx.fillStyle = bgGrad;
      octx.fillRect(0, 0, width, height);

      // Nebulosa noturna muito discreta apenas para dar profundidade real de espaço
      const clouds = [
        { x: width * 0.2, y: height * 0.24, r: Math.max(width, height) * 0.38, c1: 'rgba(8, 28, 62, 0.11)', c2: 'rgba(0, 0, 0, 0)' },
        { x: width * 0.78, y: height * 0.34, r: Math.max(width, height) * 0.34, c1: 'rgba(0, 90, 130, 0.07)', c2: 'rgba(0, 0, 0, 0)' },
        { x: width * 0.5, y: height * 0.72, r: Math.max(width, height) * 0.42, c1: 'rgba(16, 12, 46, 0.09)', c2: 'rgba(0, 0, 0, 0)' },
      ];

      for (const cloud of clouds) {
        const g = octx.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, cloud.r);
        g.addColorStop(0, cloud.c1);
        g.addColorStop(1, cloud.c2);
        octx.fillStyle = g;
        octx.fillRect(0, 0, width, height);
      }

      return off;
    };

    const seedStars = () => {
      const areaFactor = (width * height) / (1280 * 800);
      const count = Math.max(260, Math.min(480, Math.round(390 * Math.sqrt(Math.max(0.55, areaFactor)))));
      const list: Star[] = [];

      for (let i = 0; i < count; i++) {
        const tier = Math.random();
        const isBright = tier > 0.83; // ~17% estrelas muito claras e cintilantes com raios de luz
        const isMedium = !isBright && tier > 0.48;

        list.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: isBright
            ? 1.5 + Math.random() * 1.35
            : isMedium
              ? 1.0 + Math.random() * 0.75
              : 0.45 + Math.random() * 0.6,
          baseAlpha: isBright
            ? 0.92 + Math.random() * 0.08
            : isMedium
              ? 0.65 + Math.random() * 0.32
              : 0.35 + Math.random() * 0.45,
          twinkleSpeed: isBright
            ? 1.8 + Math.random() * 2.4
            : 0.9 + Math.random() * 2.0,
          twinklePhase: Math.random() * Math.PI * 2,
          color: isBright
            ? Math.random() > 0.3
              ? '#ffffff'
              : '#cffafe'
            : STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
          isBright,
          driftY: isBright ? 0.032 : isMedium ? 0.018 : 0.009,
        });
      }

      stars = list;
    };

    const spawnShootingStar = (initialProgress = 0): ShootingStar => {
      const fromTop = Math.random() > 0.22;
      const startX = fromTop ? width * (0.05 + Math.random() * 1.05) : width * (0.62 + Math.random() * 0.4);
      const startY = fromTop ? -18 - Math.random() * 60 : height * (0.02 + Math.random() * 0.48);
      // Cai em diagonal natural estilo chuva de estrelas cadentes
      const angle = Math.PI * (0.61 + Math.random() * 0.19);
      const speed = 5.4 + Math.random() * 5.8;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const maxLife = 60 + Math.random() * 58;
      const life = initialProgress * maxLife;

      return {
        x: startX + vx * life,
        y: startY + vy * life,
        vx,
        vy,
        length: 95 + Math.random() * 135,
        life,
        maxLife,
        thickness: 1.3 + Math.random() * 1.3,
        color: Math.random() > 0.25 ? '#ffffff' : '#bae6fd',
        sparks: [],
      };
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nebulaCanvas = buildNebulaLayer();
      seedStars();
    };

    resize();

    // Inicia já com 6 estrelas cadentes caindo em pontos diferentes da noite
    shootingStars = [
      spawnShootingStar(0.08),
      spawnShootingStar(0.24),
      spawnShootingStar(0.41),
      spawnShootingStar(0.58),
      spawnShootingStar(0.73),
      spawnShootingStar(0.87),
    ];

    let spawnCooldown = 14;
    let lastTime = performance.now();

    const drawBrightStarFlare = (x: number, y: number, r: number, alpha: number, color: string) => {
      // Halo luminoso intenso sobre o céu noturno bem escuro
      const haloR = r * 5.8;
      const halo = ctx.createRadialGradient(x, y, 0, x, y, haloR);
      halo.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      halo.addColorStop(0.22, `rgba(165, 243, 252, ${alpha * 0.58})`);
      halo.addColorStop(0.55, `rgba(56, 189, 248, ${alpha * 0.16})`);
      halo.addColorStop(1, 'rgba(0, 229, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Raios de brilho em cruz (4 pontas) bem nítidos
      const spikeLen = r * 5.4;
      ctx.save();
      ctx.strokeStyle = `rgba(240, 253, 255, ${alpha * 0.85})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(x - spikeLen, y);
      ctx.lineTo(x + spikeLen, y);
      ctx.moveTo(x, y - spikeLen);
      ctx.lineTo(x, y + spikeLen);
      ctx.stroke();
      ctx.restore();

      // Núcleo branco super brilhante
      ctx.fillStyle = color;
      ctx.globalAlpha = Math.min(1, alpha + 0.15);
      ctx.beginPath();
      ctx.arc(x, y, r * 0.95, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const render = (now: number) => {
      const dt = Math.min(2.2, (now - lastTime) / 16.67);
      lastTime = now;
      const t = now * 0.001;

      if (nebulaCanvas) {
        ctx.drawImage(nebulaCanvas, 0, 0, width, height);
      } else {
        ctx.fillStyle = '#000105';
        ctx.fillRect(0, 0, width, height);
      }

      // 1. Estrelas fixas + muitas estrelas bem claras cintilando pela noite toda
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y += s.driftY * dt;
        if (s.y > height + 4) {
          s.y = -4;
          s.x = Math.random() * width;
        }

        const twinkle = 0.58 + 0.42 * Math.sin(t * s.twinkleSpeed + s.twinklePhase);
        const alpha = Math.max(0.18, Math.min(1, s.baseAlpha * twinkle));

        if (s.isBright) {
          drawBrightStarFlare(s.x, s.y, s.radius, alpha, s.color);
        } else {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // 2. Chuva contínua de estrelas cadentes brilhando e caindo pelo espaço
      spawnCooldown -= dt;
      if (spawnCooldown <= 0 && shootingStars.length < 10) {
        shootingStars.push(spawnShootingStar(0));
        spawnCooldown = 10 + Math.random() * 18;
      }

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.life += dt;

        const progress = st.life / st.maxLife;
        if (progress >= 1 || st.x < -180 || st.y > height + 180) {
          shootingStars.splice(i, 1);
          continue;
        }

        // Envelope suave de entrada e saída
        const fade =
          progress < 0.14
            ? progress / 0.14
            : progress > 0.72
              ? (1 - progress) / 0.28
              : 1;
        const alpha = Math.max(0, Math.min(1, fade));

        const speedMag = Math.hypot(st.vx, st.vy) || 1;
        const tailX = st.x - (st.vx / speedMag) * st.length * (0.55 + 0.45 * alpha);
        const tailY = st.y - (st.vy / speedMag) * st.length * (0.55 + 0.45 * alpha);

        // Cauda luminosa degradê bem nítida
        const tailGrad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        tailGrad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        tailGrad.addColorStop(0.24, `rgba(186, 244, 255, ${alpha * 0.88})`);
        tailGrad.addColorStop(0.62, `rgba(0, 229, 255, ${alpha * 0.3})`);
        tailGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');

        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = st.thickness;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Cabeça brilhante da estrela cadente
        const headHalo = ctx.createRadialGradient(st.x, st.y, 0, st.x, st.y, st.thickness * 5.2);
        headHalo.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        headHalo.addColorStop(0.35, `rgba(186, 244, 255, ${alpha * 0.72})`);
        headHalo.addColorStop(1, 'rgba(0, 229, 255, 0)');
        ctx.fillStyle = headHalo;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.thickness * 5.2, 0, Math.PI * 2);
        ctx.fill();

        // Faíscas cósmicas brilhando atrás da queda
        if (Math.random() < 0.48 && st.sparks.length < 9) {
          st.sparks.push({
            x: st.x + (Math.random() - 0.5) * 3.5,
            y: st.y + (Math.random() - 0.5) * 3.5,
            alpha: alpha * 0.85,
            r: 0.65 + Math.random() * 1.0,
          });
        }
        for (let j = st.sparks.length - 1; j >= 0; j--) {
          const sp = st.sparks[j];
          sp.alpha -= 0.03 * dt;
          if (sp.alpha <= 0) {
            st.sparks.splice(j, 1);
            continue;
          }
          ctx.fillStyle = `rgba(224, 247, 255, ${sp.alpha})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = window.requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    animId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 w-full h-full pointer-events-none select-none overflow-hidden"
    >
      {/* Céu espacial noturno animado com estrelas brilhantes e estrelas caindo */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      {/* Robô futurista de corpo inteiro do início até embaixo integrado ao espaço estrelado */}
      <img
        src={nexusSpaceRobotImg}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-contain object-center mix-blend-screen opacity-65 sm:opacity-70"
      />
    </div>
  );
};
