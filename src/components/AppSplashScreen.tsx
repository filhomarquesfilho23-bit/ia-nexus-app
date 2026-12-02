import React, { useEffect, useState } from 'react';
import nexusRobotHandImg from '../assets/images/nexus_robot_hand_1796154775424.jpg';
import nexusOrbImg from '../assets/images/nexus_project_showcase_1796064628901.jpg';

const SPLASH_KEY = 'ia_nexus_splash_shown_session';

export const AppSplashScreen: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SPLASH_KEY) !== '1';
    } catch {
      return false;
    }
  });
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;

    try {
      sessionStorage.setItem(SPLASH_KEY, '1');
    } catch {}

    const fadeTimer = window.setTimeout(() => setFading(true), 1080);
    const hideTimer = window.setTimeout(() => setVisible(false), 1450);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#000106]/92 backdrop-blur-md flex flex-col items-center justify-center gap-5 px-6 transition-opacity duration-350 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      {/* Aura holográfica central */}
      <div className="pointer-events-none absolute w-72 h-72 rounded-full bg-[#00e5ff]/18 blur-[110px] animate-pulse" />

      {/* Portal Cinematográfico: Robô segurando o holograma N girando em 3D */}
      <div className="relative w-full max-w-[270px] aspect-video rounded-3xl overflow-hidden border-2 border-[#00e5ff]/80 shadow-[0_0_45px_rgba(0,229,255,0.45)] bg-black">
        <img
          src={nexusRobotHandImg}
          alt="Robô IA NEXUS"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />

        <div
          className="pointer-events-none absolute left-[72%] top-[41%] w-[38%] aspect-square mix-blend-screen animate-nexus-float"
          style={{ perspective: '700px' }}
        >
          <div className="absolute inset-0 rounded-full bg-[#00e5ff]/30 blur-xl animate-pulse" />
          <div className="absolute -inset-2 rounded-full border border-[#00e5ff]/80 shadow-[0_0_16px_rgba(0,229,255,0.85)] animate-nexus-ring" />
          <div className="relative w-full h-full animate-nexus-spin-3d">
            <img
              src={nexusOrbImg}
              alt="Holograma N IA NEXUS"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[1.55] nexus-orb-mask drop-shadow-[0_0_18px_rgba(0,229,255,0.95)]"
            />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/80 to-transparent" />
      </div>

      {/* Marca + Barra Holográfica de Inicialização */}
      <div className="relative z-10 w-full max-w-[230px] text-center space-y-2.5">
        <div className="text-2xl font-black tracking-[0.22em] text-white drop-shadow-[0_0_14px_rgba(0,229,255,0.45)]">
          IA <span className="text-[#00e5ff]">NEXUS</span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-900/90 border border-[#00e5ff]/35 overflow-hidden p-[1px]">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-cyan-400 via-[#00e5ff] to-white shadow-[0_0_12px_#00e5ff] animate-nexus-splash-bar" />
        </div>

        <p className="text-[10px] font-mono uppercase tracking-[0.26em] text-cyan-300/85">
          Inicializando Ecossistema...
        </p>
      </div>
    </div>
  );
};
