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
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-black/95 backdrop-blur-lg border-t border-cyan-950/80 px-1 pb-safe"
      aria-label="Navegação Principal Mobile"
    >
      <div className="grid grid-cols-6 items-center h-16 max-w-lg mx-auto">
        {/* Início */}
        <button
          type="button"
          onClick={() => {
            feedback.feedback('click');
            setActiveTab('home');
          }}
          className={`w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center transition-colors active:scale-95 ${
            activeTab === 'home' ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Home className="w-4 h-4 shrink-0" />
          <span className="text-[9px] tracking-tight mt-1 truncate max-w-full">Início</span>
        </button>

        {/* 100 Ferramentas */}
        <button
          type="button"
          onClick={() => {
            feedback.feedback('click');
            setActiveTab('tools');
          }}
          className={`w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center transition-colors active:scale-95 ${
            activeTab === 'tools' ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Grid className="w-4 h-4 shrink-0" />
          <span className="text-[9px] tracking-tight mt-1 truncate max-w-full">Catálogo</span>
        </button>

        {/* Biblioteca */}
        <button
          type="button"
          onClick={() => {
            feedback.feedback('click');
            setActiveTab('library');
          }}
          className={`w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center transition-colors active:scale-95 ${
            activeTab === 'library' ? 'text-[#00e5ff] font-bold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4 text-[#00e5ff] shrink-0" />
          <span className="text-[9px] tracking-tight mt-1 text-[#00e5ff] truncate max-w-full">Biblio</span>
        </button>

        {/* Chat Nexus (Central highlight) */}
        <button
          type="button"
          onClick={() => {
            feedback.feedback('launch');
            onOpenChat();
          }}
          className="w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center -mt-1.5 group active:scale-95 transition-transform"
          aria-label="Abrir Chat com Nexus"
        >
          <div className="w-9 h-9 rounded-full bg-cyan-400 text-black flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.6)] shrink-0">
            <Bot className="w-4 h-4 text-black" />
          </div>
          <span className="text-[9px] font-bold text-cyan-400 mt-0.5 truncate max-w-full">Nexus</span>
        </button>

        {/* Favoritos */}
        <button
          type="button"
          onClick={() => {
            feedback.feedback('click');
            setActiveTab('favorites');
          }}
          className={`w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center relative transition-colors active:scale-95 ${
            activeTab === 'favorites' ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="relative">
            <Heart className={`w-4 h-4 shrink-0 ${activeTab === 'favorites' ? 'fill-cyan-400' : ''}`} />
            {favoritesCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-0.5 bg-rose-500 text-white rounded-full text-[8px] font-mono flex items-center justify-center font-bold">
                {favoritesCount}
              </span>
            )}
          </div>
          <span className="text-[9px] tracking-tight mt-1 truncate max-w-full">Favoritos</span>
        </button>

        {/* Histórico */}
        <button
          type="button"
          onClick={() => {
            feedback.feedback('click');
            setActiveTab('history');
          }}
          className={`w-full min-w-0 min-h-[48px] px-0.5 flex flex-col items-center justify-center transition-colors active:scale-95 ${
            activeTab === 'history' ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="w-4 h-4 shrink-0" />
          <span className="text-[9px] tracking-tight mt-1 truncate max-w-full">Histórico</span>
        </button>
      </div>
    </nav>
  );
};
