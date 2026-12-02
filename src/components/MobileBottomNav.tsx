import React from 'react';
import { Home, Grid, Bot, Heart, History, BookOpen } from 'lucide-react';
import { feedback } from '../utils/feedback';

export type NavTab = 'home' | 'tools' | 'library' | 'favorites' | 'history';

interface MobileBottomNavProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  favoritesCount: number;
  onOpenChat: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  setActiveTab,
  favoritesCount,
  onOpenChat,
}) => {
  return (
    <div className="md:hidden fixed bottom-2 left-2.5 right-2.5 z-40 pb-safe pointer-events-none">
      <nav
        className="pointer-events-auto max-w-lg mx-auto rounded-[24px] bg-[#030916]/76 backdrop-blur-xl border border-[#00e5ff]/35 shadow-[0_10px_32px_rgba(0,0,0,0.82),0_0_22px_rgba(0,229,255,0.16)] px-1.5"
        aria-label="Navegação Principal Mobile"
      >
        <div className="grid grid-cols-6 items-center h-[62px]">
          {/* Início */}
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              setActiveTab('home');
            }}
            className={`relative w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center transition-all active:scale-95 ${
              activeTab === 'home' ? 'text-[#00e5ff] font-bold' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span className="text-[9px] tracking-tight mt-1 truncate max-w-full">Início</span>
            {activeTab === 'home' && (
              <span className="absolute bottom-1 w-5 h-[2.5px] rounded-full bg-[#00e5ff] shadow-[0_0_10px_#00e5ff]" />
            )}
          </button>

          {/* 100 Ferramentas */}
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              setActiveTab('tools');
            }}
            className={`relative w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center transition-all active:scale-95 ${
              activeTab === 'tools' ? 'text-[#00e5ff] font-bold' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <Grid className="w-4 h-4 shrink-0" />
            <span className="text-[9px] tracking-tight mt-1 truncate max-w-full">Catálogo</span>
            {activeTab === 'tools' && (
              <span className="absolute bottom-1 w-5 h-[2.5px] rounded-full bg-[#00e5ff] shadow-[0_0_10px_#00e5ff]" />
            )}
          </button>

          {/* Biblioteca */}
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              setActiveTab('library');
            }}
            className={`relative w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center transition-all active:scale-95 ${
              activeTab === 'library' ? 'text-[#00e5ff] font-bold' : 'text-slate-300 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#00e5ff] shrink-0" />
            <span className="text-[9px] tracking-tight mt-1 text-[#00e5ff] truncate max-w-full">Biblio</span>
            {activeTab === 'library' && (
              <span className="absolute bottom-1 w-5 h-[2.5px] rounded-full bg-[#00e5ff] shadow-[0_0_10px_#00e5ff]" />
            )}
          </button>

          {/* Chat Nexus (Central HUD highlight) */}
          <button
            type="button"
            onClick={() => {
              feedback.feedback('launch');
              onOpenChat();
            }}
            className="w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center -mt-3 group active:scale-95 transition-transform"
            aria-label="Abrir Chat com Nexus"
          >
            <div className="nexus-btn-sheen w-10 h-10 rounded-full bg-[#00e5ff] text-black flex items-center justify-center border-2 border-cyan-200/80 shadow-[0_0_20px_rgba(0,229,255,0.7)] shrink-0">
              <Bot className="w-4 h-4 text-black" />
            </div>
            <span className="text-[9px] font-extrabold text-[#00e5ff] mt-0.5 truncate max-w-full">Nexus</span>
          </button>

          {/* Favoritos */}
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              setActiveTab('favorites');
            }}
            className={`relative w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center transition-all active:scale-95 ${
              activeTab === 'favorites' ? 'text-[#00e5ff] font-bold' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <div className="relative">
              <Heart className={`w-4 h-4 shrink-0 ${activeTab === 'favorites' ? 'fill-[#00e5ff]' : ''}`} />
              {favoritesCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-0.5 bg-rose-500 text-white rounded-full text-[8px] font-mono flex items-center justify-center font-bold">
                  {favoritesCount}
                </span>
              )}
            </div>
            <span className="text-[9px] tracking-tight mt-1 truncate max-w-full">Favoritos</span>
            {activeTab === 'favorites' && (
              <span className="absolute bottom-1 w-5 h-[2.5px] rounded-full bg-[#00e5ff] shadow-[0_0_10px_#00e5ff]" />
            )}
          </button>

          {/* Histórico */}
          <button
            type="button"
            onClick={() => {
              feedback.feedback('click');
              setActiveTab('history');
            }}
            className={`relative w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center transition-all active:scale-95 ${
              activeTab === 'history' ? 'text-[#00e5ff] font-bold' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            <History className="w-4 h-4 shrink-0" />
            <span className="text-[9px] tracking-tight mt-1 truncate max-w-full">Histórico</span>
            {activeTab === 'history' && (
              <span className="absolute bottom-1 w-5 h-[2.5px] rounded-full bg-[#00e5ff] shadow-[0_0_10px_#00e5ff]" />
            )}
          </button>
        </div>
      </nav>
    </div>
  );
};
