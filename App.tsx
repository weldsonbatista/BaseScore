
import React, { useState, useEffect, useMemo } from 'react';
import { PlayerProfile, MatchStats, PositionWeightsMap, OpponentTeam } from './types';
import { INITIAL_PROFILE, MOCK_STATS, DEFAULT_POSITION_WEIGHTS, INITIAL_OPPONENTS } from './constants';
import { ProfileEditor } from './components/ProfileEditor';
import { MatchLogger } from './components/MatchLogger';
import { Dashboard } from './components/Dashboard';
import { AIChat } from './components/AIChat';
import { StoryboardGen } from './components/StoryboardGen';
import { Settings } from './components/Settings';
import { useLanguage } from './contexts/LanguageContext';
import { useToast } from './contexts/ToastContext';
import { useTheme } from './contexts/ThemeContext';
import { LayoutDashboard, PenTool, User, MessageSquare, Image, Menu, X, Settings as SettingsIcon, Sun, Moon } from 'lucide-react';
import { clsx } from 'clsx';
import { api } from './services/api';

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'log' | 'profile' | 'chat' | 'storyboard' | 'settings'>('dashboard');
  
  // State initialization
  const [profile, setProfile] = useState<PlayerProfile>(INITIAL_PROFILE);
  const [stats, setStats] = useState<MatchStats[]>([]);
  const [positionWeights, setPositionWeights] = useState<PositionWeightsMap>(DEFAULT_POSITION_WEIGHTS);
  const [opponents, setOpponents] = useState<OpponentTeam[]>(INITIAL_OPPONENTS);
  const [championships, setChampionships] = useState<string[]>([]);
  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  const { language, setLanguage, t } = useLanguage();
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  // Load data from Backend API on mount
  useEffect(() => {
    const fetchData = async () => {
        try {
            const [p, s, w, t] = await Promise.all([
                api.getProfile(),
                api.getStats(),
                api.getWeights(),
                api.getTeams()
            ]);
            
            if (p) setProfile(p);
            if (s) setStats(s);
            if (w) setPositionWeights(w);
            if (t) setOpponents(t);
            
            // Extract championships from stats for the list
            const champs = Array.from(new Set(s.map(stat => stat.championship))).filter(Boolean) as string[];
            setChampionships(champs);
            
        } catch (error) {
            console.error("Failed to load data from backend", error);
            // Fallback for demo if API fails
            setStats(MOCK_STATS);
        } finally {
            setIsLoading(false);
        }
    };
    
    fetchData();
  }, []);

  // Filter stats for dashboard (exclude drafts)
  const completedStats = useMemo(() => {
      return stats.filter(s => s.status === 'completed');
  }, [stats]);

  // API Actions
  const handleSaveProfile = async (newProfile: PlayerProfile) => {
    try {
        const saved = await api.updateProfile(newProfile);
        setProfile(saved);
        showToast(t('toasts.profileSaved'), 'success');
    } catch (e) {
        showToast('Error saving profile', 'error');
    }
  };

  const handleSaveStats = async (newStats: MatchStats) => {
    try {
        const saved = await api.saveStat(newStats);
        
        // Optimistic update
        setStats(prev => {
            const index = prev.findIndex(s => s.id === saved.id);
            if (index >= 0) {
                const updated = [...prev];
                updated[index] = saved;
                return updated;
            }
            return [...prev, saved];
        });

        if (saved.status === 'draft') {
            showToast(t('toasts.draftSaved'), 'info');
        } else {
            showToast(t('toasts.statsSaved'), 'success');
            setActiveTab('dashboard');
        }
    } catch (e) {
        showToast('Error saving stats', 'error');
    }
  };

  const handleSaveWeights = async (newWeightsMap: PositionWeightsMap) => {
    try {
        const saved = await api.updateWeights(newWeightsMap);
        setPositionWeights(saved);
        showToast(t('toasts.configSaved'), 'success');
    } catch (e) {
        showToast('Error saving settings', 'error');
    }
  };

  const handleAddOpponent = async (newTeam: OpponentTeam) => {
    try {
        const saved = await api.addTeam(newTeam);
        setOpponents(prev => [...prev, saved]);
        showToast(t('toasts.teamAdded'), 'success');
    } catch (e) {
        showToast('Error adding team', 'error');
    }
  };

  const handleAddChampionship = (newChamp: string) => {
    if (!newChamp || championships.includes(newChamp)) return;
    setChampionships(prev => [...prev, newChamp].sort());
    // Note: Championships are implicitly saved when matches are saved with them
  };

  const NavItem = ({ id, label, icon: Icon }: any) => (
    <button
      onClick={() => { setActiveTab(id); setIsMobileMenuOpen(false); }}
      className={clsx(
        "flex items-center w-full px-4 py-3 rounded-lg transition-all mb-1",
        activeTab === id 
            ? "bg-[#FF6B00]/10 text-[#FF6B00] font-semibold dark:bg-[#FF6B00]/20" 
            : "text-gray-600 hover:bg-gray-50 hover:text-[#262626] dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-200"
      )}
    >
      <Icon className="w-5 h-5 mr-3" />
      {label}
    </button>
  );

  const LanguageSelector = () => (
    <div className="flex space-x-2 p-4 pt-0">
        <button 
            onClick={() => setLanguage('en')}
            className={clsx("px-2 py-1 text-xs rounded border transition-colors", language === 'en' ? "bg-[#FF6B00]/10 border-[#FF6B00] text-[#FF6B00] dark:bg-[#FF6B00]/20" : "border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400")}
        >
            EN
        </button>
        <button 
            onClick={() => setLanguage('pt')}
            className={clsx("px-2 py-1 text-xs rounded border transition-colors", language === 'pt' ? "bg-[#FF6B00]/10 border-[#FF6B00] text-[#FF6B00] dark:bg-[#FF6B00]/20" : "border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400")}
        >
            PT
        </button>
        <button 
            onClick={() => setLanguage('es')}
            className={clsx("px-2 py-1 text-xs rounded border transition-colors", language === 'es' ? "bg-[#FF6B00]/10 border-[#FF6B00] text-[#FF6B00] dark:bg-[#FF6B00]/20" : "border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400")}
        >
            ES
        </button>
    </div>
  );
  
  const BrandLogo = () => {
    const [imgError, setImgError] = useState(false);
    return (
        <div className="flex items-center justify-center">
            {!imgError ? (
                <img 
                    src="/logo.png" 
                    alt="BaseScore" 
                    className="h-12 w-auto object-contain" 
                    onError={() => setImgError(true)}
                />
            ) : (
                <div className="flex items-center space-x-2">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 29C16 29 26 24 26 16V6L16 2L6 6V16C6 24 16 29 16 29Z" stroke="#FF6B00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M16 22V12" stroke="#FF6B00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M12 18V14" stroke="#FF6B00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M20 18V14" stroke="#FF6B00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <circle cx="16" cy="9" r="1.5" fill="#FF6B00"/>
                        <circle cx="12" cy="11" r="1.5" fill="#FF6B00"/>
                        <circle cx="20" cy="11" r="1.5" fill="#FF6B00"/>
                    </svg>
                    <div className="flex flex-col leading-none">
                        <span className="font-brand font-bold italic text-[#262626] dark:text-gray-100 text-xl tracking-tight">BASE</span>
                        <span className="font-brand font-normal italic text-[#FF6B00] text-lg tracking-widest -mt-1">SCORE</span>
                    </div>
                </div>
            )}
        </div>
    );
  };

  if (isLoading) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#FF6B00]"></div>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex font-sans transition-colors duration-200">
      {/* Sidebar Navigation (Desktop) */}
      <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-screen fixed left-0 top-0 z-10 transition-colors duration-200">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-center">
            <BrandLogo />
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
            <div className="mb-8">
                <p className="px-4 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">{t('nav.main')}</p>
                <NavItem id="dashboard" label={t('nav.dashboard')} icon={LayoutDashboard} />
                <NavItem id="log" label={t('nav.log')} icon={PenTool} />
                <NavItem id="profile" label={t('nav.profile')} icon={User} />
            </div>

            <div className="mb-8">
                <p className="px-4 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">{t('nav.aiStudio')}</p>
                <NavItem id="chat" label={t('nav.chat')} icon={MessageSquare} />
                <NavItem id="storyboard" label={t('nav.storyboard')} icon={Image} />
            </div>

            <div>
                 <p className="px-4 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">{t('nav.config')}</p>
                 <NavItem id="settings" label={t('nav.settings')} icon={SettingsIcon} />
            </div>
        </div>

        <div className="px-4">
             <button 
                onClick={toggleTheme}
                className="flex items-center w-full px-4 py-2 mb-4 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
             >
                {theme === 'light' ? <Moon size={16} className="mr-2" /> : <Sun size={16} className="mr-2" />}
                {theme === 'light' ? t('nav.darkMode') : t('nav.lightMode')}
             </button>
        </div>

        <LanguageSelector />

        <div className="p-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center space-x-3 px-4 py-2">
                <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                    {profile.photoUrl ? <img src={profile.photoUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-[#FF6B00]/20 flex items-center justify-center text-[#FF6B00] font-bold">{profile.name.charAt(0)}</div>}
                </div>
                <div className="overflow-hidden">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{profile.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{t(`profile.positions.${profile.position}`) || profile.position}</p>
                </div>
            </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 w-full bg-white dark:bg-gray-900 z-20 border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between transition-colors duration-200">
         <BrandLogo />
         <div className="flex items-center space-x-2">
             <div className="flex space-x-1 mr-2">
                <button onClick={() => setLanguage('en')} className={clsx("text-xs font-bold", language === 'en' ? "text-[#FF6B00]" : "text-gray-400")}>EN</button>
                <button onClick={() => setLanguage('pt')} className={clsx("text-xs font-bold", language === 'pt' ? "text-[#FF6B00]" : "text-gray-400")}>PT</button>
                <button onClick={() => setLanguage('es')} className={clsx("text-xs font-bold", language === 'es' ? "text-[#FF6B00]" : "text-gray-400")}>ES</button>
             </div>
             <button onClick={toggleTheme} className="p-2 text-gray-600 dark:text-gray-400">
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
             </button>
             <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-600 dark:text-gray-400">
                {isMobileMenuOpen ? <X /> : <Menu />}
             </button>
         </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-white dark:bg-gray-900 z-10 pt-20 px-4 lg:hidden overflow-y-auto">
            <NavItem id="dashboard" label={t('nav.dashboard')} icon={LayoutDashboard} />
            <NavItem id="log" label={t('nav.log')} icon={PenTool} />
            <NavItem id="profile" label={t('nav.profile')} icon={User} />
            <div className="h-px bg-gray-100 dark:bg-gray-800 my-2" />
            <NavItem id="chat" label={t('nav.chat')} icon={MessageSquare} />
            <NavItem id="storyboard" label={t('nav.storyboard')} icon={Image} />
            <div className="h-px bg-gray-100 dark:bg-gray-800 my-2" />
            <NavItem id="settings" label={t('nav.settings')} icon={SettingsIcon} />
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-4 lg:p-8 pt-20 lg:pt-8 min-h-screen">
        <header className="mb-8 hidden lg:block">
            <h1 className="text-2xl font-bold text-[#262626] dark:text-white">
                {activeTab === 'dashboard' && t('header.dashboard')}
                {activeTab === 'log' && t('header.log')}
                {activeTab === 'profile' && t('header.profile')}
                {activeTab === 'chat' && t('header.chat')}
                {activeTab === 'storyboard' && t('header.storyboard')}
                {activeTab === 'settings' && t('header.settings')}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
                {activeTab === 'dashboard' && `${t('header.dashboardSub')} ${profile.name.split(' ')[0]}`}
                {activeTab === 'log' && t('header.logSub')}
                {activeTab === 'profile' && t('header.profileSub')}
                {activeTab === 'chat' && t('header.chatSub')}
                {activeTab === 'storyboard' && t('header.storyboardSub')}
                {activeTab === 'settings' && t('header.settingsSub')}
            </p>
        </header>

        {activeTab === 'dashboard' && <Dashboard stats={completedStats} />}
        {activeTab === 'log' && (
            <MatchLogger 
                onSave={handleSaveStats} 
                weightsMap={positionWeights}
                profilePosition={profile.position} 
                teams={opponents} 
                onAddTeam={handleAddOpponent}
                availableChampionships={championships}
                onAddChampionship={handleAddChampionship}
                allStats={stats}
            />
        )}
        {activeTab === 'profile' && <ProfileEditor profile={profile} onSave={handleSaveProfile} teams={opponents} onAddTeam={handleAddOpponent} />}
        {activeTab === 'chat' && <AIChat />}
        {activeTab === 'storyboard' && <StoryboardGen teams={opponents} onAddTeam={handleAddOpponent} userProfile={profile} />}
        {activeTab === 'settings' && <Settings weightsMap={positionWeights} onSave={handleSaveWeights} />}
      </main>
    </div>
  );
}

export default App;
