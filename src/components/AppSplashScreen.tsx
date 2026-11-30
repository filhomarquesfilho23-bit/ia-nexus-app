import React, { useEffect, useState } from 'react';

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

    const fadeTimer = window.setTimeout(() => setFading(true), 620);
    const hideTimer = window.setTimeout(() => setVisible(false), 920);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center gap-5 transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      <div className="relative flex items-center justify-center">
        <div className="absolute w-32 h-32 rounded-full bg-[#00e5ff]/20 blur-2xl animate-pulse" />
        <div className="relative w-24 h-24 rounded-3xl overflow-hidden border-2 border-[#00e5ff] shadow-[0_0_35px_rgba(0,229,255,0.55)] bg-black">
          <img
            src="/pwa-512x512.png"
            alt="IA NEXUS"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <div className="text-center space-y-1.5">
        <div className="text-2xl font-black tracking-widest text-white">
          IA <span className="text-[#00e5ff]">NEXUS</span>
        </div>
        <p className="text-[11px] font-mono uppercase tracking-[0.22em] text-cyan-400/80">
          Iniciando Aplicativo...
        </p>
      </div>
    </div>
  );
};
