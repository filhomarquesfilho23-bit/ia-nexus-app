import React, { useState, useEffect, useMemo, useRef } from 'react';
import { TOOLS_DATA, CATEGORIES, CATEGORY_DESCRIPTIONS } from './data/toolsData';
import { AITool, ChatMessage, ToolExecutionHistoryItem, ToolCategory, AssistantTone, UserSyncPayload } from './types';
import { useAuth } from './context/AuthContext';
import { saveUserSyncData, subscribeUserSyncData } from './services/firebase';
import { sendChatMessageWithPollinations } from './services/pollinationsService';
import { Header } from './components/Header';
import { AssistantHero } from './components/AssistantHero';
import { HeroSection } from './components/HeroSection';
import { ToolsCatalog } from './components/ToolsCatalog';
import { ToolDetailModal } from './components/ToolDetailModal';
import { SecurityScannerModal } from './components/SecurityScannerModal';
import { SiteBuilderModal } from './components/SiteBuilderModal';
import { GameBuilderModal } from './components/GameBuilderModal';
import { UniversalScannerModal, ScannerMode } from './components/UniversalScannerModal';
import { AgenteTelaModal, TelaTab } from './components/AgenteTelaModal';
import {
  initTelaErrorMonitor,
  ensureDailyMaintenanceRun,
  getCapturedErrors,
  subscribeTelaErrors,
} from './services/telaMaintenanceService';
import agenteTelaAvatar from './assets/images/agente_tela_avatar_1796049213790.jpg';
import { PricingSection } from './components/PricingSection';
import { AdBannerPlaceholder } from './components/AdBannerPlaceholder';
import { ChatModalOrDrawer } from './components/ChatModalOrDrawer';
import { SettingsModal } from './components/SettingsModal';
import { QuickGuideModal } from './components/QuickGuideModal';
import { FavoritesView } from './components/FavoritesView';
import { HistoryView } from './components/HistoryView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { IconRenderer } from './components/IconRenderer';
import { AILibrarySection } from './components/AILibrary/AILibrarySection';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { AppSplashScreen } from './components/AppSplashScreen';
import { AppUpdateToast } from './components/AppUpdateToast';
import { feedback } from './utils/feedback';
import { getToolRobotImage, getCategoryRobotImage } from './utils/robotAvatars';
import { speakAsNexus } from './utils/nexusVoice';
import {
  Sparkles,
  Zap,
  Shield,
  Layers,
  ArrowRight,
  Smartphone,
  ExternalLink,
  Bot,
  BookOpen,
  ScanLine,
  FileText,
  Box,
  QrCode,
  Mic,
} from 'lucide-react';

const normalizeStr = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export default function App() {
  const { user, setIsSyncing, setLastSyncTime, setSyncError } = useAuth();
  const isRemoteUpdateRef = useRef(false);

  const [activeTab, setActiveTab] = useState<'home' | 'tools' | 'library' | 'favorites' | 'history'>('home');
  const [selectedTool, setSelectedTool] = useState<AITool | null>(null);
  const [toolAutoStartVoice, setToolAutoStartVoice] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSecurityScannerOpen, setIsSecurityScannerOpen] = useState(false);
  const [isSiteBuilderOpen, setIsSiteBuilderOpen] = useState(false);
  const [isGameBuilderOpen, setIsGameBuilderOpen] = useState(false);
  const [isUniversalScannerOpen, setIsUniversalScannerOpen] = useState(false);
  const [universalScannerMode, setUniversalScannerMode] = useState<ScannerMode>('document');
  const [isAgenteTelaOpen, setIsAgenteTelaOpen] = useState(false);
  const [agenteTelaTab, setAgenteTelaTab] = useState<TelaTab>('guide');
  const [telaErrorCount, setTelaErrorCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSelectTool = (tool: AITool, autoStartVoice = false) => {
    setToolAutoStartVoice(autoStartVoice);
    setSelectedTool(tool);
  };

  const openUniversalScanner = (initialMode: ScannerMode = 'document') => {
    setUniversalScannerMode(initialMode);
    setIsUniversalScannerOpen(true);
  };

  const openAgenteTela = (tab: TelaTab = 'guide') => {
    setAgenteTelaTab(tab);
    setIsAgenteTelaOpen(true);
  };

  // Atalhos nativos do Aplicativo Instalado (PWA Shortcuts: ?action=scanner|tools|tela|antivirus|chat)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const action = params.get('action');
      if (!action) return;

      if (action === 'tools') setActiveTab('tools');
      else if (action === 'scanner') openUniversalScanner('document');
      else if (action === 'tela') openAgenteTela('guide');
      else if (action === 'antivirus') setIsSecurityScannerOpen(true);
      else if (action === 'chat') setIsChatOpen(true);

      // Limpa o parâmetro da URL após executar o atalho
      window.history.replaceState({}, '', window.location.pathname);
    } catch {}
  }, []);

  // Agente Tela: inicia monitoramento de erros e executa manutenção automática diária
  useEffect(() => {
    initTelaErrorMonitor();
    setTelaErrorCount(getCapturedErrors().length);
    const unsubscribe = subscribeTelaErrors(() => {
      setTelaErrorCount(getCapturedErrors().length);
    });
    const timer = window.setTimeout(() => {
      ensureDailyMaintenanceRun().catch(() => {});
    }, 1500);
    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  // Quick Guide Modal (Appears automatically only on first visit)
  const [isQuickGuideOpen, setIsQuickGuideOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nexus_quick_guide_seen') !== 'true';
    } catch {
      return false;
    }
  });

  // Assistant tone preference with localStorage persistence
  const [assistantTone, setAssistantTone] = useState<AssistantTone>(() => {
    try {
      const saved = localStorage.getItem('nexus_assistant_tone');
      const validTones: AssistantTone[] = ['Profissional', 'Criativo', 'Analítico', 'Didático', 'Futurista'];
      return saved && validTones.includes(saved as AssistantTone) ? (saved as AssistantTone) : 'Profissional';
    } catch {
      return 'Profissional';
    }
  });

  // Speech rate preference with localStorage persistence
  const [speechRate, setSpeechRate] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('nexus_speech_rate');
      return saved ? parseFloat(saved) : 1.0;
    } catch {
      return 1.0;
    }
  });

  // Favorites state with localStorage persistence
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('nexus_favorites');
      return saved ? JSON.parse(saved) : ['tool-1', 'tool-9', 'tool-18', 'tool-42', 'tool-85'];
    } catch {
      return ['tool-1', 'tool-9', 'tool-18', 'tool-42', 'tool-85'];
    }
  });

  // Chat messages with localStorage persistence
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem('nexus_chat_history');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'init-1',
              role: 'assistant',
              text: 'Olá! Sou a Nexus, sua assistente virtual de inteligência artificial. Como posso ajudar você hoje entre as nossas 100 ferramentas especializadas?',
              timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
            },
          ];
    } catch {
      return [];
    }
  });

  // Tool executions history with localStorage persistence
  const [toolHistory, setToolHistory] = useState<ToolExecutionHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('nexus_tool_history');
      if (saved) return JSON.parse(saved);
      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1000;
      return [
        {
          id: 'seed-1',
          toolId: 'tool-1',
          toolName: 'ChatNexus Core',
          category: 'Conversacional',
          prompt: 'Resumir tendências de IA generativa para 2026',
          result: 'As principais tendências para 2026 incluem agentes autônomos multimodais e raciocínio de alta precisão.',
          timestamp: new Date(now - 0.2 * oneDay).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          createdAt: now - 0.2 * oneDay,
        },
        {
          id: 'seed-2',
          toolId: 'tool-9',
          toolName: 'PixelNexus Pro',
          category: 'Imagens',
          prompt: 'Render 3D de robô futurista em cidade cyberpunk neon',
          result: 'Imagem ultra-realista gerada em resolução 4K com iluminação volumétrica azul neon.',
          timestamp: new Date(now - 0.8 * oneDay).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          createdAt: now - 0.8 * oneDay,
        },
        {
          id: 'seed-3',
          toolId: 'tool-85',
          toolName: 'CleanCode Architect',
          category: 'Programação',
          prompt: 'Refatorar hook React customizado com useMemo e useCallback',
          result: 'Código refatorado com tipagem TypeScript estrita e memoização eficiente.',
          timestamp: new Date(now - 1.5 * oneDay).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          createdAt: now - 1.5 * oneDay,
        },
        {
          id: 'seed-4',
          toolId: 'tool-42',
          toolName: 'NexusFin Flow',
          category: 'Financeira',
          prompt: 'Análise de fluxo de caixa projetado para SaaS B2B',
          result: 'Projeção de runway estendido para 18 meses com CAC payback em 6 meses.',
          timestamp: new Date(now - 2.3 * oneDay).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          createdAt: now - 2.3 * oneDay,
        },
        {
          id: 'seed-5',
          toolId: 'tool-93',
          toolName: 'DailyPulse Automator',
          category: 'Produtividade',
          prompt: 'Gerar ata executiva e roadmap de sprint',
          result: 'Checklist de entregáveis distribuído por prioridade e metas ágeis.',
          timestamp: new Date(now - 3.2 * oneDay).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          createdAt: now - 3.2 * oneDay,
        },
        {
          id: 'seed-6',
          toolId: 'tool-18',
          toolName: 'CineNexus 4K',
          category: 'Vídeos',
          prompt: 'Storyboard de anúncio tech em formato 9:16 para Reels',
          result: 'Roteiro com cortes dinâmicos de 3s e legendas contrastantes de alta conversão.',
          timestamp: new Date(now - 4.1 * oneDay).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          createdAt: now - 4.1 * oneDay,
        },
        {
          id: 'seed-7',
          toolId: 'tool-86',
          toolName: 'BugHunter AI',
          category: 'Programação',
          prompt: 'Auditoria de memory leak em stream SSE de evento contínuo',
          result: 'Identificada retenção indevida de event listeners na desmontagem do componente.',
          timestamp: new Date(now - 5.0 * oneDay).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          createdAt: now - 5.0 * oneDay,
        },
        {
          id: 'seed-8',
          toolId: 'tool-10',
          toolName: 'StudioPortrait Master',
          category: 'Imagens',
          prompt: 'Retrato executivo corporativo para perfil profissional',
          result: 'Foto executiva calibrada em tons sóbrios e desfoque óptico natural.',
          timestamp: new Date(now - 6.0 * oneDay).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          createdAt: now - 6.0 * oneDay,
        },
      ];
    } catch {
      return [];
    }
  });

  // Sync assistant tone to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('nexus_assistant_tone', assistantTone);
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [assistantTone]);

  // Sync speech rate to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('nexus_speech_rate', String(speechRate));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [speechRate]);

  // Sync favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('nexus_favorites', JSON.stringify(favorites));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [favorites]);

  // Sync chat messages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('nexus_chat_history', JSON.stringify(chatMessages));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [chatMessages]);

  // Sync tool history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('nexus_tool_history', JSON.stringify(toolHistory));
    } catch (e) {
      console.warn('LocalStorage error:', e);
    }
  }, [toolHistory]);

  // 1. Real-time Firebase Firestore Sync Listener
  useEffect(() => {
    if (!user) return;

    setIsSyncing(true);
    const unsubscribe = subscribeUserSyncData(
      user.uid,
      (cloudData) => {
        setIsSyncing(false);
        if (cloudData) {
          isRemoteUpdateRef.current = true;
          // Merge favorites
          if (Array.isArray(cloudData.favorites)) {
            setFavorites((prev) => {
              const merged = Array.from(new Set([...cloudData.favorites, ...prev]));
              return merged;
            });
          }
          // Merge tool executions history
          if (Array.isArray(cloudData.toolHistory) && cloudData.toolHistory.length > 0) {
            setToolHistory((prev) => {
              const currentIds = new Set(prev.map((i) => i.id));
              const cloudNew = cloudData.toolHistory.filter((i) => !currentIds.has(i.id));
              const merged = [...cloudNew, ...prev].sort(
                (a, b) => (b.createdAt || 0) - (a.createdAt || 0)
              );
              return merged;
            });
          }
          if (cloudData.assistantTone) {
            setAssistantTone(cloudData.assistantTone);
          }
          if (cloudData.speechRate) {
            setSpeechRate(cloudData.speechRate);
          }
          if (cloudData.updatedAt) {
            setLastSyncTime(cloudData.updatedAt);
          }
          setTimeout(() => {
            isRemoteUpdateRef.current = false;
          }, 400);
        } else {
          // Initial sync push to seed the document in Firestore
          const nowIso = new Date().toISOString();
          const initialPayload: UserSyncPayload = {
            userId: user.uid,
            email: user.email || undefined,
            displayName: user.displayName || undefined,
            favorites,
            toolHistory: toolHistory.slice(0, 100),
            assistantTone,
            speechRate,
            updatedAt: nowIso,
          };
          saveUserSyncData(initialPayload)
            .then(() => setLastSyncTime(nowIso))
            .catch((err) => console.warn('First sync setup notice:', err));
        }
      },
      (err) => {
        setIsSyncing(false);
        setSyncError('Erro ao sincronizar Firestore: ' + err.message);
      }
    );

    return () => unsubscribe();
  }, [user?.uid]);

  // 2. Push state changes to Firebase Cloud (debounced)
  useEffect(() => {
    if (!user || isRemoteUpdateRef.current) return;

    const timer = setTimeout(async () => {
      try {
        setIsSyncing(true);
        const nowIso = new Date().toISOString();
        const payload: UserSyncPayload = {
          userId: user.uid,
          email: user.email || undefined,
          displayName: user.displayName || undefined,
          favorites,
          toolHistory: toolHistory.slice(0, 100),
          assistantTone,
          speechRate,
          updatedAt: nowIso,
        };
        await saveUserSyncData(payload);
        setLastSyncTime(nowIso);
      } catch (err: any) {
        console.warn('Auto-sync error:', err);
      } finally {
        setIsSyncing(false);
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [favorites, toolHistory, assistantTone, speechRate, user?.uid]);

  // 3. Manual sync handler
  const handleManualSync = async () => {
    if (!user) {
      throw new Error('Vincule sua Conta Google para sincronizar.');
    }
    setIsSyncing(true);
    try {
      const nowIso = new Date().toISOString();
      const payload: UserSyncPayload = {
        userId: user.uid,
        email: user.email || undefined,
        displayName: user.displayName || undefined,
        favorites,
        toolHistory: toolHistory.slice(0, 100),
        assistantTone,
        speechRate,
        updatedAt: nowIso,
      };
      await saveUserSyncData(payload);
      setLastSyncTime(nowIso);
    } finally {
      setIsSyncing(false);
    }
  };

  const toggleFavorite = (toolId: string) => {
    setFavorites((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId]
    );
  };

  const handleRecordToolHistory = (tool: AITool, prompt: string, result: string) => {
    const now = Date.now();
    const newItem: ToolExecutionHistoryItem = {
      id: `exec-${now}`,
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      prompt,
      result,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      createdAt: now,
      dateStr: new Date(now).toISOString().slice(0, 10),
    };
    setToolHistory((prev) => [newItem, ...prev]);
  };

  const handleSendMessage = async (userText: string, speakResponse = false) => {
    if (!userText.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setIsSendingChat(true);

    // Open chat drawer if sending from Hero
    setIsChatOpen(true);

    try {
      const reply = await sendChatMessageWithPollinations({
        message: userText,
        tone: assistantTone,
        history: chatMessages.slice(-6).map((m) => ({
          role: m.role,
          text: m.text,
        })),
      });

      const finalReply = reply || 'Sem resposta disponível.';
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: finalReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };

      setChatMessages((prev) => [...prev, assistantMessage]);
      if (speakResponse) {
        speakAsNexus(finalReply, { rate: speechRate });
      }
    } catch (err: any) {
      console.warn('Chat request notice:', err?.message || err);
      const fallbackReply =
        'Olá! Sou o NEXUS Core. Estou pronto para apoiar você em qualquer uma das 100 ferramentas de IA do ecossistema. Como posso orientar você hoje?';
      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, assistantMessage]);
      if (speakResponse) {
        speakAsNexus(fallbackReply, { rate: speechRate });
      }
    } finally {
      setIsSendingChat(false);
    }
  };

  // Calculate matching tools count in real time
  const matchingToolsCount = useMemo(() => {
    const q = normalizeStr(searchQuery);
    if (!q) return TOOLS_DATA.length;
    return TOOLS_DATA.filter((tool) => {
      return (
        normalizeStr(tool.name).includes(q) ||
        normalizeStr(tool.category).includes(q) ||
        normalizeStr(tool.tagline).includes(q) ||
        normalizeStr(tool.description).includes(q) ||
        tool.number.toString() === q ||
        tool.number.toString().padStart(2, '0') === q ||
        tool.capabilities.some((cap) => normalizeStr(cap).includes(q))
      );
    }).length;
  }, [searchQuery]);

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (query.trim() && activeTab !== 'tools' && activeTab !== 'home') {
      setActiveTab('tools');
    }
  };

  const favoriteTools = TOOLS_DATA.filter(
    (tool) => favorites.includes(tool.id) || favorites.includes(`tool-${tool.number}`)
  );

  const handleScrollToPricing = () => {
    if (activeTab !== 'home') {
      setActiveTab('home');
    }
    setTimeout(() => {
      const el = document.getElementById('pricing-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 flex flex-col font-sans pb-20 md:pb-8 selection:bg-cyan-500/30 selection:text-cyan-200 pt-safe">
      <AppSplashScreen />
      <AppUpdateToast />
      {/* Top Bar Header with Persistent Search */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        favoritesCount={favorites.length}
        historyCount={toolHistory.length + chatMessages.length}
        currentTone={assistantTone}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenQuickGuide={() => setIsQuickGuideOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        matchingCount={matchingToolsCount}
        totalCount={TOOLS_DATA.length}
        onManualSync={handleManualSync}
        onOpenSecurityScanner={() => setIsSecurityScannerOpen(true)}
        onOpenUniversalScanner={() => openUniversalScanner('document')}
        onOpenAgenteTela={() => openAgenteTela('guide')}
        onNavigateToPricing={handleScrollToPricing}
      />

      {/* Main Content Areas */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <div className="space-y-8 sm:space-y-12">
            {/* Hero Section with pure black, cyan neon accents and professional human photo */}
            <HeroSection
              onSendMessage={handleSendMessage}
              onExploreTools={() => setActiveTab('tools')}
              onOpenSecurityScanner={() => setIsSecurityScannerOpen(true)}
              onOpenSiteBuilder={() => setIsSiteBuilderOpen(true)}
              onOpenGameBuilder={() => setIsGameBuilderOpen(true)}
              onOpenUniversalScanner={(mode) => openUniversalScanner(mode || 'document')}
              isSending={isSendingChat}
              currentTone={assistantTone}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />

            {/* Universal Document, Object & QR Scanner Feature Banner */}
            <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#03070d] via-[#050b14] to-black border border-[#00e5ff]/60 p-5 sm:p-7 shadow-[0_0_35px_rgba(0,229,255,0.2)]">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center gap-2 text-[#00e5ff] text-xs font-semibold">
                      <ScanLine className="w-4 h-4" />
                      <span>Câmera ao Vivo · Leitura OCR · Reconhecimento Visual</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                      Scanner Universal de Documentos, Objetos e Qualquer Coisa
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Digitalize contratos, comprovantes e anotações com extração de texto em português, identifique objetos, cores e produtos pela câmera ou foto e leia QR Codes instantaneamente.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        feedback.feedback('launch');
                        openUniversalScanner('document');
                      }}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#00e5ff] hover:bg-cyan-300 text-black font-extrabold text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] active:scale-95 transition-all"
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>Escanear Documento</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        feedback.feedback('launch');
                        openUniversalScanner('object');
                      }}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#050b14] hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-all"
                    >
                      <Box className="w-4 h-4 shrink-0" />
                      <span>Escanear Objetos</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        feedback.feedback('launch');
                        openUniversalScanner('qr');
                      }}
                      className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#050b14] hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 font-bold text-xs flex items-center justify-center gap-2 active:scale-95 transition-all"
                    >
                      <QrCode className="w-4 h-4 shrink-0" />
                      <span>Ler QR & Barras</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Installable Mobile & Desktop App (PWA) Banner — auto-hides when installed */}
            <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              <PWAInstallButton variant="banner" />
            </div>

            {/* 16 Categories Overview Strip */}
            <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                    16 Categorias Especializadas
                  </h3>
                  <p className="text-xs text-slate-400">
                    Navegue pelas 100 ferramentas agrupadas por área de domínio
                  </p>
                </div>
                <button
                  onClick={() => {
                    feedback.feedback('click');
                    setActiveTab('tools');
                  }}
                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-semibold"
                >
                  <span>Ver todas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8 gap-3">
                {CATEGORIES.map((cat, idx) => {
                  const toolsCount = TOOLS_DATA.filter((t) => t.category === cat).length;
                  const catRobotPhoto = getCategoryRobotImage(idx, cat);
                  return (
                    <div
                      key={cat}
                      onClick={() => {
                        feedback.feedback('click');
                        setSearchQuery(cat);
                        setActiveTab('tools');
                      }}
                      className="text-center p-3 bg-[#050a11] hover:bg-[#081422] border border-cyan-950/90 hover:border-[#00e5ff] rounded-[26px] transition-all duration-200 group cursor-pointer flex flex-col items-center justify-between gap-2 shadow-sm hover:shadow-[0_0_22px_rgba(0,229,255,0.22)] hover:-translate-y-0.5"
                    >
                      <div className="w-full flex items-center justify-between text-[10px]">
                        <span className="font-mono text-[#00e5ff] font-bold">
                          {(idx + 1).toString().padStart(2, '0')}
                        </span>
                        <span className="font-mono text-slate-400 group-hover:text-[#00e5ff] tabular-nums">
                          {toolsCount} IAs
                        </span>
                      </div>

                      {/* Exclusive Category Robot Photo */}
                      <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#00e5ff]/60 group-hover:border-[#00e5ff] bg-black shadow-[0_0_16px_rgba(0,229,255,0.25)] group-hover:shadow-[0_0_22px_rgba(0,229,255,0.48)] transition-all duration-300">
                        <img
                          src={catRobotPhoto}
                          alt={`Robô Categoria ${cat}`}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>

                      <div className="w-full">
                        <h4 className="text-xs font-bold text-white group-hover:text-[#00e5ff] transition-colors line-clamp-1">
                          {cat}
                        </h4>
                        <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                          {CATEGORY_DESCRIPTIONS[cat]}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          feedback.feedback('launch');
                          setSearchQuery(cat);
                          setActiveTab('tools');
                        }}
                        className="w-full py-1.5 px-2.5 rounded-full bg-[#00e5ff]/12 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/45 hover:border-[#00e5ff] text-[10px] font-bold flex items-center justify-center gap-1 transition-all active:scale-95"
                      >
                        <span>Explorar</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Featured AI Library Gateway Banner */}
            <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#03070d] via-[#050b14] to-black border border-[#00e5ff]/60 p-5 sm:p-7 shadow-[0_0_35px_rgba(0,229,255,0.2)]">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                  <div className="space-y-2 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-[#00e5ff]/50 text-[#00e5ff] text-[11px] font-mono font-bold">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>NOVA SEÇÃO OFICIAL</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                      <span>Biblioteca de Inteligências Artificiais</span>
                      <span className="text-xs font-mono font-bold text-black bg-[#00e5ff] px-2 py-0.5 rounded-full shadow-[0_0_10px_rgba(0,229,255,0.5)]">
                        100 IAs
                      </span>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      Catálogo definitivo com as 100 maiores ferramentas de IA do mercado mundial, distribuídas em 10 categorias com 10 ferramentas por seção, links oficiais e informações reais de preços.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      feedback.feedback('launch');
                      setActiveTab('library');
                    }}
                    className="px-5 py-3 rounded-xl bg-[#00e5ff] hover:bg-[#38bdf8] text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,229,255,0.4)] active:scale-95 transition-all shrink-0"
                  >
                    <BookOpen className="w-4 h-4 text-black" />
                    <span>Explorar Biblioteca (100 IAs)</span>
                    <ArrowRight className="w-4 h-4 text-black" />
                  </button>
                </div>
              </div>
            </section>

            {/* Featured Tools Spotlight */}
            <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-4 pt-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-400" />
                    <span>Destaques de Alta Produtividade</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Ferramentas essenciais prontas para executar imediatamente
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    feedback.feedback('click');
                    setActiveTab('tools');
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#00e5ff]/10 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/50 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
                >
                  <span>Ver 100 Ferramentas</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {TOOLS_DATA.filter((t) => [1, 9, 18, 42, 60, 85].includes(t.number)).map((tool) => {
                  const robotPhoto = getToolRobotImage(tool.number, tool.category);
                  return (
                    <div
                      key={tool.id}
                      onClick={() => {
                        feedback.feedback('launch');
                        setSelectedTool(tool);
                      }}
                      className="group p-3.5 bg-[#050a11] hover:bg-[#081422] border border-cyan-950/90 hover:border-[#00e5ff] rounded-[28px] flex flex-col items-center text-center justify-between transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_0_22px_rgba(0,229,255,0.22)]"
                    >
                      <div className="w-full flex items-center justify-between text-[10px] mb-1.5">
                        <span className="font-mono text-[#00e5ff] font-bold">
                          #{tool.number.toString().padStart(2, '0')}
                        </span>
                        <span className="text-slate-400 truncate max-w-[80px]">{tool.category}</span>
                      </div>

                      <div className="relative mb-2.5">
                        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#00e5ff]/60 group-hover:border-[#00e5ff] bg-black shadow-[0_0_16px_rgba(0,229,255,0.25)] transition-all">
                          <img
                            src={robotPhoto}
                            alt={`Robô IA ${tool.name}`}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-300"
                          />
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-black border border-[#00e5ff]/70 flex items-center justify-center text-[#00e5ff]">
                          <IconRenderer name={tool.icon} className="w-3 h-3" />
                        </div>
                      </div>

                      <div className="w-full mb-3">
                        <h4 className="text-xs font-bold text-white group-hover:text-[#00e5ff] transition-colors line-clamp-1">
                          {tool.name}
                        </h4>
                        <p className="text-[10px] text-slate-400 line-clamp-2 leading-snug mt-0.5 min-h-[26px]">
                          {tool.tagline}
                        </p>
                      </div>

                      <div className="w-full flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            feedback.feedback('launch');
                            handleSelectTool(tool, false);
                          }}
                          className="flex-1 py-2 px-2.5 bg-[#00e5ff]/12 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black text-[11px] font-bold rounded-full border border-[#00e5ff]/50 hover:border-[#00e5ff] flex items-center justify-center gap-1 transition-all active:scale-95 min-w-0"
                        >
                          <span className="truncate">Abrir</span>
                          <ArrowRight className="w-3 h-3 shrink-0" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            feedback.feedback('launch');
                            handleSelectTool(tool, true);
                          }}
                          className="w-8 h-8 rounded-full bg-cyan-950/80 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/60 flex items-center justify-center shrink-0 transition-all active:scale-95"
                          title={`Falar por voz com ${tool.name}`}
                          aria-label={`Usar microfone em ${tool.name}`}
                        >
                          <Mic className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Embedded 100 Tools Full Catalog */}
            <div className="pt-6">
              <ToolsCatalog
                tools={TOOLS_DATA}
                onSelectTool={handleSelectTool}
                favorites={favorites}
                onToggleFavorite={toggleFavorite}
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                onOpenSecurityScanner={() => setIsSecurityScannerOpen(true)}
              />
            </div>

            {/* Sponsored Cyber Partner Ad Banner */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
              <AdBannerPlaceholder />
            </div>

            {/* Monetization & Subscription Plans Section */}
            <PricingSection />
          </div>
        )}

        {activeTab === 'tools' && (
          <ToolsCatalog
            tools={TOOLS_DATA}
            onSelectTool={handleSelectTool}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            onOpenSecurityScanner={() => setIsSecurityScannerOpen(true)}
          />
        )}

        {activeTab === 'library' && (
          <AILibrarySection onOpenAssistantChat={() => setIsChatOpen(true)} />
        )}

        {activeTab === 'favorites' && (
          <FavoritesView
            favoriteTools={favoriteTools}
            onSelectTool={handleSelectTool}
            onToggleFavorite={toggleFavorite}
            onExploreCatalog={() => setActiveTab('tools')}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            chatHistory={chatMessages}
            toolHistory={toolHistory}
            onClearChatHistory={() => setChatMessages([])}
            onClearToolHistory={() => setToolHistory([])}
            onOpenChat={() => setIsChatOpen(true)}
          />
        )}
      </main>

      {/* Individual Tool Screen Modal */}
      {selectedTool && (
        <ToolDetailModal
          tool={selectedTool}
          onClose={() => {
            setSelectedTool(null);
            setToolAutoStartVoice(false);
          }}
          isFavorite={favorites.includes(selectedTool.id) || favorites.includes(`tool-${selectedTool.number}`)}
          onToggleFavorite={toggleFavorite}
          onRecordHistory={handleRecordToolHistory}
          speechRate={speechRate}
          autoStartVoice={toolAutoStartVoice}
        />
      )}

      {/* Predictive Security Scanner Modal (#079) */}
      {isSecurityScannerOpen && (
        <SecurityScannerModal
          isOpen={isSecurityScannerOpen}
          onClose={() => setIsSecurityScannerOpen(false)}
          speechRate={speechRate}
          onRecordHistory={(toolName, url, reportSummary) => {
            const scannerTool = TOOLS_DATA.find((t) => t.id === '079') || TOOLS_DATA[78];
            handleRecordToolHistory(scannerTool, `URL: ${url}`, reportSummary);
          }}
        />
      )}

      {/* AI Website Builder Modal (Keyless Pollinations GET) */}
      {isSiteBuilderOpen && (
        <SiteBuilderModal
          isOpen={isSiteBuilderOpen}
          onClose={() => setIsSiteBuilderOpen(false)}
          speechRate={speechRate}
          onRecordHistory={(siteName, promptSummary, generatedHtml) => {
            const builderTool =
              TOOLS_DATA.find((t) => t.category === 'Design' || t.category === 'Programação') ||
              TOOLS_DATA[0];
            handleRecordToolHistory(
              { ...builderTool, name: `Criador de Sites IA (${siteName})` },
              promptSummary,
              generatedHtml
            );
          }}
        />
      )}

      {/* AI HTML5 Game Builder Modal (Keyless Pollinations GET) */}
      {isGameBuilderOpen && (
        <GameBuilderModal
          isOpen={isGameBuilderOpen}
          onClose={() => setIsGameBuilderOpen(false)}
          speechRate={speechRate}
          onRecordHistory={(gameTitle, promptSummary, generatedHtml) => {
            const gameTool =
              TOOLS_DATA.find((t) => t.category === 'Programação' || t.category === 'Design') ||
              TOOLS_DATA[0];
            handleRecordToolHistory(
              { ...gameTool, name: `Criador de Jogos HTML5 (${gameTitle})` },
              promptSummary,
              generatedHtml
            );
          }}
        />
      )}

      {/* Universal Document, Object & QR Scanner Modal */}
      {isUniversalScannerOpen && (
        <UniversalScannerModal
          isOpen={isUniversalScannerOpen}
          onClose={() => setIsUniversalScannerOpen(false)}
          initialMode={universalScannerMode}
          speechRate={speechRate}
          onCheckLinkSecurity={() => setIsSecurityScannerOpen(true)}
          onRecordHistory={(toolName, promptSummary, scanSummary) => {
            const baseTool =
              TOOLS_DATA.find((t) => t.category === 'Produtividade' || t.category === 'Imagens') ||
              TOOLS_DATA[0];
            handleRecordToolHistory(
              { ...baseTool, name: toolName },
              promptSummary,
              scanSummary
            );
          }}
        />
      )}

      {/* Virtual Assistant Conversational Chat Modal/Drawer */}
      {isChatOpen && (
        <ChatModalOrDrawer
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          messages={chatMessages}
          onSendMessage={handleSendMessage}
          onClearHistory={() => setChatMessages([])}
          isSending={isSendingChat}
          currentTone={assistantTone}
          speechRate={speechRate}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenSecurityScanner={() => setIsSecurityScannerOpen(true)}
          onNavigateToPricing={handleScrollToPricing}
        />
      )}

      {/* Settings Modal (Tone of Voice, Speed, Preferences, Firebase Account Linking & Cloud Sync) */}
      {isSettingsOpen && (
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          currentTone={assistantTone}
          onSaveTone={(newTone) => setAssistantTone(newTone)}
          speechRate={speechRate}
          onSaveSpeechRate={(newRate) => setSpeechRate(newRate)}
          onOpenQuickGuide={() => setIsQuickGuideOpen(true)}
          onManualSync={handleManualSync}
        />
      )}

      {/* Quick Guide Modal (Appears automatically on first visit or on demand) */}
      {isQuickGuideOpen && (
        <QuickGuideModal
          isOpen={isQuickGuideOpen}
          onClose={() => {
            setIsQuickGuideOpen(false);
            try {
              localStorage.setItem('nexus_quick_guide_seen', 'true');
            } catch {}
          }}
          onOpenChat={() => {
            setIsQuickGuideOpen(false);
            setIsChatOpen(true);
          }}
          onExploreTools={() => {
            setIsQuickGuideOpen(false);
            setActiveTab('tools');
          }}
        />
      )}

      {/* Agente Tela — Guia Interativo, Manutenção Diária e Correção de Erros */}
      {isAgenteTelaOpen && (
        <AgenteTelaModal
          isOpen={isAgenteTelaOpen}
          onClose={() => setIsAgenteTelaOpen(false)}
          initialTab={agenteTelaTab}
          onNavigateTab={(tab) => setActiveTab(tab)}
          onOpenScanner={(mode) => openUniversalScanner(mode || 'document')}
          onOpenSiteBuilder={() => setIsSiteBuilderOpen(true)}
          onOpenGameBuilder={() => setIsGameBuilderOpen(true)}
          onOpenSecurityScanner={() => setIsSecurityScannerOpen(true)}
          onMaintenanceCompleted={(report) => {
            const baseTool = TOOLS_DATA[0];
            handleRecordToolHistory(
              { ...baseTool, name: 'Agente Tela (Manutenção Diária)' },
              `Manutenção ${report.trigger === 'repair' ? 'e correção de erros' : 'diária'}`,
              `Status: ${report.overallStatus} · Correções aplicadas: ${report.fixesApplied}`
            );
          }}
        />
      )}

      {/* Floating Agente Tela Button (Always Accessible) */}
      <button
        type="button"
        onClick={() => {
          feedback.feedback('launch');
          openAgenteTela(telaErrorCount > 0 ? 'maintenance' : 'guide');
        }}
        className="fixed bottom-20 md:bottom-6 right-4 z-40 group flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-black/95 hover:bg-[#051422] border-2 border-[#00e5ff] shadow-[0_0_28px_rgba(0,229,255,0.45)] hover:shadow-[0_0_38px_rgba(0,229,255,0.7)] transition-all duration-200 active:scale-95"
        aria-label="Abrir Agente Tela — Guia do Aplicativo e Manutenção Diária"
      >
        <div className="relative w-11 h-11 rounded-full overflow-hidden border border-[#00e5ff]/80 bg-black shrink-0">
          <img
            src={agenteTelaAvatar}
            alt="Agente Tela"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-300"
          />
          {telaErrorCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold flex items-center justify-center">
              {telaErrorCount}
            </span>
          )}
        </div>
        <div className="text-left leading-tight">
          <div className="text-xs font-black text-white group-hover:text-[#00e5ff] transition-colors">
            Agente Tela
          </div>
          <div className="text-[10px] text-[#00e5ff] font-semibold">
            {telaErrorCount > 0 ? 'Corrigir Erros' : 'Ajuda & Manutenção'}
          </div>
        </div>
      </button>

      {/* Always-visible Floating Download App Button (Bottom-Left) */}
      <PWAInstallButton variant="floating" />

      {/* Offline Connectivity Indicator */}
      <OfflineIndicator />

      {/* Mobile-First Bottom Navigation Bar for Android Smartphones */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        favoritesCount={favorites.length}
        onOpenChat={() => setIsChatOpen(true)}
      />

      {/* Quiet Professional Footer with Quick Action Buttons */}
      <footer className="mt-16 border-t border-cyan-950/60 bg-black/60 px-4 sm:px-6 lg:px-8 py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto space-y-5">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setActiveTab('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-[#00e5ff] text-slate-300 hover:text-black border border-cyan-950 hover:border-[#00e5ff] font-semibold transition-all"
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setActiveTab('tools');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-[#00e5ff] text-slate-300 hover:text-black border border-cyan-950 hover:border-[#00e5ff] font-semibold transition-all"
            >
              100 Ferramentas
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('click');
                setActiveTab('library');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-[#00e5ff] text-slate-300 hover:text-black border border-cyan-950 hover:border-[#00e5ff] font-semibold transition-all"
            >
              Biblioteca de IAs
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('launch');
                setIsSiteBuilderOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/40 font-semibold transition-all"
            >
              Criador de Sites IA
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('launch');
                setIsGameBuilderOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/40 font-semibold transition-all"
            >
              Criador de Jogos HTML5
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('launch');
                openUniversalScanner('document');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/40 font-semibold transition-all"
            >
              Scanner Docs & Objetos
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('launch');
                setIsSecurityScannerOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/40 font-semibold transition-all"
            >
              Scanner #079
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('launch');
                openAgenteTela('maintenance');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-[#00e5ff] text-[#00e5ff] hover:text-black border border-[#00e5ff]/50 font-semibold transition-all"
            >
              Agente Tela (Manutenção)
            </button>
            <button
              type="button"
              onClick={() => {
                feedback.feedback('launch');
                setIsChatOpen(true);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#00e5ff] hover:bg-cyan-300 text-black font-bold transition-all"
            >
              Falar com IA
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left pt-3 border-t border-slate-900/80">
            <div className="flex items-center gap-2">
              <img
                src="/pwa-192x192.png"
                alt="Logo IA NEXUS"
                className="w-6 h-6 rounded-md object-cover border border-[#00e5ff]/50 bg-black"
              />
              <span className="font-bold text-white tracking-wider">IA NEXUS</span>
              <span>·</span>
              <span>Plataforma com 100 Ferramentas de Inteligência Artificial</span>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-slate-400">
              <span className="flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                Aplicativo Instalável (Android / iOS / PC)
              </span>
              <span>·</span>
              <span className="text-cyan-400 font-mono">IA Gratuita Ativa</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
