
import React, { useState, useEffect, useMemo } from 'react';
import { MatchStats, PositionWeightsMap, OpponentTeam, Position } from '../types';
import { Button } from './Button';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { TeamSelector } from './TeamSelector';
import { 
  PlusCircle, Dumbbell, 
  Calendar, Trophy, Clock, Target, Footprints, 
  Crosshair, ArrowRightLeft, Shield, ArrowUpRight, 
  Scan, ArrowUp, CircleStop, Hash, ChevronDown, ChevronUp, AlertCircle, Activity, FileText, ArrowRight, Save, RotateCcw, Pencil
} from 'lucide-react';
import { clsx } from 'clsx';

interface MatchLoggerProps {
  onSave: (stats: MatchStats) => void;
  weightsMap: PositionWeightsMap;
  profilePosition: Position;
  teams: OpponentTeam[];
  onAddTeam: (team: OpponentTeam) => void;
  availableChampionships: string[];
  onAddChampionship: (name: string) => void;
  allStats: MatchStats[];
}

export const MatchLogger: React.FC<MatchLoggerProps> = ({ 
    onSave, 
    weightsMap, 
    profilePosition, 
    teams, 
    onAddTeam,
    availableChampionships = [], 
    onAddChampionship,
    allStats
}) => {
  const initialFormState: Partial<MatchStats> = {
    date: new Date().toISOString().split('T')[0],
    minutesPlayed: 90,
    isStarter: true,
    isCaptain: false,
    
    // Default stats
    goals: 0, assists: 0,
    shotsOnTarget: 0, shotsOffTarget: 0, shotsBlocked: 0,
    bigChancesCreated: 0, bigChancesMissed: 0,
    passesCompleted: 0, keyPasses: 0, progressivePasses: 0,
    crosses: 0, longBalls: 0,
    dribblesCompleted: 0, dribblesLost: 0, touches: 0,
    
    tacklesWon: 0, interceptions: 0, duelsWon: 0, aerialsWon: 0,
    foulsCommitted: 0, foulsSuffered: 0,
    clearances: 0, clearanceOffLine: 0, lastManTackle: 0,
    
    saves: 0, penaltiesSaved: 0, goalsConceded: 0, cleanSheet: false,
    
    xG: 0, xA: 0, possessionLost: 0, errorLeadingToGoal: 0,
    
    rating: 0,
    opponent: '',
    opponentLogo: '',
    type: 'match',
    teamScore: 0,
    opponentScore: 0,
    result: 'draw',
    championship: '',
    status: 'completed'
  };

  const [formData, setFormData] = useState<Partial<MatchStats>>(initialFormState);
  
  const [selectedOpponentId, setSelectedOpponentId] = useState<string>('');
  const [isCreatingChampionship, setIsCreatingChampionship] = useState(false);
  const [newChampionshipName, setNewChampionshipName] = useState('');

  // Sections open state
  const [openSections, setOpenSections] = useState({
      matchInfo: true,
      offensive: true,
      defensive: true,
      gk: false,
      advanced: false
  });

  const { t } = useLanguage();
  const { showToast } = useToast();

  // Filter drafts from allStats
  const drafts = useMemo(() => {
    return allStats.filter(s => s.status === 'draft').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [allStats]);

  useEffect(() => {
    // Open GK section by default for goalkeepers
    if (profilePosition === Position.Goalkeeper) {
        setOpenSections(prev => ({ ...prev, gk: true, offensive: false }));
    }
  }, [profilePosition]);

  const loadDraft = (draft: MatchStats) => {
      setFormData({ ...draft });
      // Restore selected opponent for selector
      const team = teams.find(t => t.name === draft.opponent);
      if (team) setSelectedOpponentId(team.id);
      else setSelectedOpponentId('');
      
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(t('toasts.draftSaved'), 'info'); // Using "Draft Saved" message generically or could add "Draft Loaded"
  };

  const resetForm = () => {
      setFormData(initialFormState);
      setSelectedOpponentId('');
      setIsCreatingChampionship(false);
      setNewChampionshipName('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    let val: any = value;
    if (type === 'checkbox') {
      val = (e.target as HTMLInputElement).checked;
    } else if (type === 'number') {
      val = Number(value);
    }

    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleChampionshipChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      if (val === '__NEW__') {
          setIsCreatingChampionship(true);
          setFormData(prev => ({ ...prev, championship: '' }));
      } else {
          setFormData(prev => ({ ...prev, championship: val }));
      }
  };

  const saveNewChampionship = () => {
      if (newChampionshipName.trim()) {
          onAddChampionship(newChampionshipName.trim());
          setFormData(prev => ({ ...prev, championship: newChampionshipName.trim() }));
          setIsCreatingChampionship(false);
          setNewChampionshipName('');
      } else {
          setIsCreatingChampionship(false);
      }
  };

  // Auto-calculate result
  useEffect(() => {
    if (formData.type === 'match' && formData.teamScore !== undefined && formData.opponentScore !== undefined) {
      let result: 'win' | 'draw' | 'loss' = 'draw';
      if (formData.teamScore > formData.opponentScore) result = 'win';
      else if (formData.teamScore < formData.opponentScore) result = 'loss';
      
      setFormData(prev => ({ ...prev, result }));
      
      // Auto-set clean sheet if GK
      if (profilePosition === Position.Goalkeeper && formData.opponentScore === 0) {
          setFormData(prev => ({ ...prev, cleanSheet: true }));
      }
    }
  }, [formData.teamScore, formData.opponentScore, formData.type, profilePosition]);

  const handleTypeToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
      const isTraining = e.target.checked;
      setFormData(prev => ({
          ...prev,
          type: isTraining ? 'training' : 'match',
          opponent: isTraining ? 'Training Session' : '',
          opponentLogo: '',
          championship: isTraining ? 'Training' : '',
          isHome: true
      }));
      if (isTraining) {
          setSelectedOpponentId('');
          setIsCreatingChampionship(false);
      }
  };

  const handleOpponentSelect = (team: OpponentTeam) => {
    setSelectedOpponentId(team.id);
    setFormData(prev => ({ ...prev, opponent: team.name, opponentLogo: team.logoUrl }));
  };

  const calculateRating = () => {
    if ((formData.minutesPlayed || 0) < 10) return 0;

    const weights = weightsMap[profilePosition];
    const s = formData as MatchStats;
    let score = 6.0; // Base score
    
    // Offensive
    score += (s.goals || 0) * weights.goal;
    score += (s.assists || 0) * weights.assist;
    score += (s.shotsOnTarget || 0) * weights.shotOnTarget;
    score += (s.shotsOffTarget || 0) * weights.shotOffTarget;
    score += (s.shotsBlocked || 0) * weights.shotBlocked;
    score += (s.bigChancesCreated || 0) * weights.bigChanceCreated;
    score += (s.bigChancesMissed || 0) * weights.bigChanceMissed;
    score += (s.passesCompleted || 0) * weights.pass;
    score += (s.keyPasses || 0) * weights.keyPass;
    score += (s.progressivePasses || 0) * weights.progressivePass;
    score += (s.crosses || 0) * weights.cross;
    score += (s.longBalls || 0) * weights.longBall;
    score += (s.dribblesCompleted || 0) * weights.dribbleCompleted;
    score += (s.dribblesLost || 0) * weights.dribbleLost;
    score += (s.touches || 0) * weights.touch;

    // Defensive
    score += (s.tacklesWon || 0) * weights.tackle;
    score += (s.interceptions || 0) * weights.interception;
    score += (s.duelsWon || 0) * weights.duelWon;
    score += (s.aerialsWon || 0) * weights.aerial;
    score += (s.foulsCommitted || 0) * weights.foulCommitted;
    score += (s.foulsSuffered || 0) * weights.foulSuffered;
    score += (s.clearances || 0) * weights.clearance;
    score += (s.clearanceOffLine || 0) * weights.clearanceOffLine;
    score += (s.lastManTackle || 0) * weights.lastManTackle;

    // GK
    score += (s.saves || 0) * weights.saves;
    score += (s.penaltiesSaved || 0) * weights.penaltySaved;
    score += (s.goalsConceded || 0) * weights.goalsConceded;
    score += (s.cleanSheet ? 1 : 0) * weights.cleanSheet;

    // Advanced
    score += (s.xG || 0) * weights.xG;
    score += (s.xA || 0) * weights.xA;
    score += (s.possessionLost || 0) * weights.possessionLost;
    score += (s.errorLeadingToGoal || 0) * weights.errorLeadingToGoal;

    return Math.min(10, Math.max(0, score));
  };

  const handleAction = (status: 'draft' | 'completed') => {
    // Validation for completed games
    if (status === 'completed' && formData.type === 'match' && (!formData.opponent || !formData.championship)) {
        showToast(t('log.validationError'), 'error');
        return;
    }

    // Determine ID: use existing or generate new
    const id = formData.id || crypto.randomUUID();
    
    // Update formData state with ID immediately so subsequent saves update the same record
    setFormData(prev => ({ ...prev, id }));

    const rating = calculateRating();
    const newStats: MatchStats = {
      ...formData as any,
      id: id,
      type: formData.type || 'match',
      status: status,
      rating: Number(rating.toFixed(1))
    };
    
    onSave(newStats);
    
    // Reset form ONLY if completing
    if (status === 'completed') {
        resetForm();
    }
  };

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const isTraining = formData.type === 'training';
  const InputGroup = ({ label, icon: Icon, name, min = 0, step = 1 }: any) => (
      <div>
        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase flex items-center gap-1.5 mb-1 truncate" title={label}>
            {Icon && <Icon size={14} className="text-[#FF6B00] shrink-0" />}
            {label}
        </label>
        <input 
            type="number" 
            name={name} 
            min={min}
            step={step}
            value={formData[name as keyof MatchStats] as number} 
            onChange={handleChange} 
            className="w-full p-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded text-lg font-mono outline-none focus:border-[#FF6B00] text-gray-900 dark:text-white" 
        />
      </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
            <h2 className="text-2xl font-bold text-[#262626] dark:text-white flex items-center mr-4">
                {isTraining ? <Dumbbell className="mr-2 text-[#FF6B00]" /> : <PlusCircle className="mr-2 text-[#FF6B00]" />}
                {t('log.title')}
            </h2>
            {formData.id ? (
                 <span className="flex items-center px-2 py-1 bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 text-xs font-medium rounded-md border border-amber-200 dark:border-amber-800">
                    <Pencil size={12} className="mr-1" />
                    {t('log.editingDraft')}
                 </span>
            ) : (
                <span className="flex items-center px-2 py-1 bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 text-xs font-medium rounded-md border border-gray-200 dark:border-gray-700">
                    {t('log.newGame')}
                </span>
            )}
        </div>
        
        <Button variant="ghost" size="sm" onClick={resetForm} className="text-gray-500 hover:text-red-500">
            <RotateCcw size={16} className="mr-2" />
            {t('log.newGame')}
        </Button>
      </div>

      {/* Drafts Section */}
      {drafts.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
              <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-amber-50 dark:bg-amber-900/10 flex items-center">
                  <FileText className="w-5 h-5 text-amber-600 dark:text-amber-400 mr-2" />
                  <h3 className="font-semibold text-gray-800 dark:text-gray-200">{t('log.drafts')}</h3>
              </div>
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                  {drafts.map(draft => (
                      <div key={draft.id} className={clsx("p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors", formData.id === draft.id && "bg-amber-50/50 dark:bg-amber-900/5")}>
                          <div className="flex items-center space-x-4">
                              <span className="text-sm font-medium text-gray-500 dark:text-gray-400 font-mono">{new Date(draft.date).toLocaleDateString()}</span>
                              <div className="flex flex-col">
                                  <span className="text-gray-900 dark:text-white font-medium">{draft.type === 'match' ? draft.opponent : 'Training'}</span>
                                  <span className="text-xs text-gray-500">{draft.championship}</span>
                              </div>
                              {formData.id === draft.id && (
                                  <span className="text-xs text-[#FF6B00] font-bold border border-[#FF6B00] px-1.5 py-0.5 rounded">Active</span>
                              )}
                          </div>
                          <Button size="sm" variant="secondary" onClick={() => loadDraft(draft)} className="text-xs" disabled={formData.id === draft.id}>
                              {t('log.resume')} <ArrowRight size={14} className="ml-1" />
                          </Button>
                      </div>
                  ))}
              </div>
          </div>
      )}
      
      <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
        
        {/* Match Info - Always Visible */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
             <button type="button" onClick={() => toggleSection('matchInfo')} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <span className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2"><Calendar size={18} /> {t('log.details')}</span>
                {openSections.matchInfo ? <ChevronUp size={20} className="text-gray-400"/> : <ChevronDown size={20} className="text-gray-400"/>}
            </button>
            
            {openSections.matchInfo && (
                <div className="p-4 space-y-4">
                     <div className="grid md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 flex items-center">
                                <Calendar size={16} className="mr-1.5 text-[#FF6B00]" />
                                {t('log.date')}
                            </label>
                            <input type="date" name="date" required value={formData.date} onChange={handleChange} className="w-full p-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded focus:ring-[#FF6B00] outline-none focus:border-[#FF6B00] text-gray-900 dark:text-white" />
                        </div>
                        <div className="md:col-span-1">
                            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 flex items-center">
                                <Shield size={16} className="mr-1.5 text-[#FF6B00]" />
                                {t('log.opponent')}
                            </label>
                            {isTraining ? (
                                <input type="text" disabled value="Training Session" className="w-full p-2 bg-gray-100 dark:bg-gray-700 border dark:border-gray-600 rounded text-gray-500 dark:text-gray-400" />
                            ) : (
                                <TeamSelector 
                                    teams={teams}
                                    selectedTeamId={selectedOpponentId}
                                    onSelect={handleOpponentSelect}
                                    onAddTeam={onAddTeam}
                                />
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 flex items-center">
                                <Trophy size={16} className="mr-1.5 text-[#FF6B00]" />
                                {t('log.championship')}
                            </label>
                            {isTraining ? (
                                <input type="text" disabled value="Training" className="w-full p-2 bg-gray-100 dark:bg-gray-700 border dark:border-gray-600 rounded text-gray-500 dark:text-gray-400" />
                            ) : isCreatingChampionship ? (
                                <div className="flex space-x-2">
                                    <input 
                                        type="text"
                                        value={newChampionshipName}
                                        onChange={(e) => setNewChampionshipName(e.target.value)}
                                        placeholder={t('log.newChampionshipPlaceholder')}
                                        autoFocus
                                        className="w-full p-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded focus:ring-[#FF6B00] outline-none focus:border-[#FF6B00] text-gray-900 dark:text-white"
                                    />
                                    <Button type="button" size="sm" onClick={saveNewChampionship} disabled={!newChampionshipName.trim()}>
                                        {t('log.add')}
                                    </Button>
                                </div>
                            ) : (
                                <div className="relative">
                                    <select 
                                        name="championship" 
                                        value={formData.championship || ''} 
                                        onChange={handleChampionshipChange}
                                        required
                                        className="w-full p-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded focus:ring-[#FF6B00] outline-none focus:border-[#FF6B00] text-gray-900 dark:text-white appearance-none"
                                    >
                                        <option value="" disabled>{t('log.selectChampionship')}</option>
                                        {availableChampionships.map((champ) => (
                                            <option key={champ} value={champ}>{champ}</option>
                                        ))}
                                        {availableChampionships.length > 0 && <option disabled>──────────</option>}
                                        <option value="__NEW__" className="text-[#FF6B00] font-bold">+ {t('log.createChampionship')}</option>
                                    </select>
                                    <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {!isTraining && (
                        <div className="grid grid-cols-3 gap-4 border-t border-gray-100 dark:border-gray-700 pt-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 flex items-center">
                                    <Hash size={16} className="mr-1.5 text-blue-500" />
                                    {t('log.teamScore')}
                                </label>
                                <input type="number" name="teamScore" min="0" value={formData.teamScore} onChange={handleChange} className="w-full p-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded text-lg font-bold text-center outline-none focus:border-[#FF6B00] text-gray-900 dark:text-white" />
                            </div>
                            <div className="flex flex-col items-center justify-center">
                                <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">{t('log.result')}</label>
                                <div className={clsx(
                                    "px-4 py-1.5 rounded-full font-bold text-sm",
                                    formData.result === 'win' ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                                    formData.result === 'loss' ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" :
                                    "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                                )}>
                                    {t(`dashboard.${formData.result}`)}
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1 flex items-center justify-end">
                                    {t('log.opponentScore')}
                                    <Hash size={16} className="ml-1.5 text-red-500" />
                                </label>
                                <input type="number" name="opponentScore" min="0" value={formData.opponentScore} onChange={handleChange} className="w-full p-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded text-lg font-bold text-center outline-none focus:border-[#FF6B00] text-gray-900 dark:text-white" />
                            </div>
                        </div>
                    )}

                    <div className="flex gap-6 pt-2 flex-wrap">
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" name="isHome" checked={formData.isHome || false} onChange={handleChange} disabled={isTraining} className="w-4 h-4 text-[#FF6B00] rounded disabled:opacity-50 accent-[#FF6B00]" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">{t('log.homeGame')}</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer bg-[#FF6B00]/10 px-3 py-1 rounded border border-[#FF6B00]/20">
                            <input type="checkbox" checked={isTraining} onChange={handleTypeToggle} className="w-4 h-4 text-[#FF6B00] rounded accent-[#FF6B00]" />
                            <span className="text-sm font-medium text-[#FF6B00]">{t('log.training')}</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" name="isStarter" checked={formData.isStarter || false} onChange={handleChange} className="w-4 h-4 text-[#FF6B00] rounded accent-[#FF6B00]" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">{t('log.starter')}</span>
                        </label>
                        <label className="flex items-center space-x-2 cursor-pointer">
                            <input type="checkbox" name="isCaptain" checked={formData.isCaptain || false} onChange={handleChange} className="w-4 h-4 text-[#FF6B00] rounded accent-[#FF6B00]" />
                            <span className="text-sm text-gray-700 dark:text-gray-300">{t('log.captain')}</span>
                        </label>
                    </div>

                    <div className="pt-2">
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase flex items-center gap-1.5 mb-1">
                            <Clock size={14} className="text-[#FF6B00]" />
                            {t('log.minutes')}
                        </label>
                        <input type="number" name="minutesPlayed" min="0" max="120" value={formData.minutesPlayed} onChange={handleChange} className="w-full p-2 bg-white dark:bg-gray-800 border dark:border-gray-700 rounded text-lg font-mono outline-none focus:border-[#FF6B00] text-gray-900 dark:text-white" />
                    </div>
                </div>
            )}
        </div>

        {/* Offensive Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button type="button" onClick={() => toggleSection('offensive')} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <span className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2"><Target size={18} /> {t('log.categories.offensive')}</span>
                {openSections.offensive ? <ChevronUp size={20} className="text-gray-400"/> : <ChevronDown size={20} className="text-gray-400"/>}
            </button>
            {openSections.offensive && (
                <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    <InputGroup label={t('settings.weights.goal')} name="goals" />
                    <InputGroup label={t('settings.weights.assist')} name="assists" />
                    <InputGroup label={t('settings.weights.shotOnTarget')} name="shotsOnTarget" />
                    <InputGroup label={t('settings.weights.shotOffTarget')} name="shotsOffTarget" />
                    <InputGroup label={t('settings.weights.shotBlocked')} name="shotsBlocked" />
                    <InputGroup label={t('settings.weights.bigChanceCreated')} name="bigChancesCreated" />
                    <InputGroup label={t('settings.weights.bigChanceMissed')} name="bigChancesMissed" />
                    <InputGroup label={t('settings.weights.pass')} name="passesCompleted" />
                    <InputGroup label={t('settings.weights.keyPass')} name="keyPasses" />
                    <InputGroup label={t('settings.weights.progressivePass')} name="progressivePasses" />
                    <InputGroup label={t('settings.weights.cross')} name="crosses" />
                    <InputGroup label={t('settings.weights.longBall')} name="longBalls" />
                    <InputGroup label={t('settings.weights.dribbleCompleted')} name="dribblesCompleted" />
                    <InputGroup label={t('settings.weights.dribbleLost')} name="dribblesLost" />
                    <InputGroup label={t('settings.weights.touch')} name="touches" />
                </div>
            )}
        </div>

        {/* Defensive Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button type="button" onClick={() => toggleSection('defensive')} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <span className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2"><Shield size={18} /> {t('log.categories.defensive')}</span>
                {openSections.defensive ? <ChevronUp size={20} className="text-gray-400"/> : <ChevronDown size={20} className="text-gray-400"/>}
            </button>
            {openSections.defensive && (
                <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    <InputGroup label={t('settings.weights.tackle')} name="tacklesWon" />
                    <InputGroup label={t('settings.weights.interception')} name="interceptions" />
                    <InputGroup label={t('settings.weights.duelWon')} name="duelsWon" />
                    <InputGroup label={t('settings.weights.aerial')} name="aerialsWon" />
                    <InputGroup label={t('settings.weights.clearance')} name="clearances" />
                    <InputGroup label={t('settings.weights.clearanceOffLine')} name="clearanceOffLine" />
                    <InputGroup label={t('settings.weights.lastManTackle')} name="lastManTackle" />
                    <InputGroup label={t('settings.weights.foulCommitted')} name="foulsCommitted" />
                    <InputGroup label={t('settings.weights.foulSuffered')} name="foulsSuffered" />
                </div>
            )}
        </div>

        {/* Goalkeeper Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button type="button" onClick={() => toggleSection('gk')} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <span className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2"><CircleStop size={18} /> {t('log.categories.goalkeeper')}</span>
                {openSections.gk ? <ChevronUp size={20} className="text-gray-400"/> : <ChevronDown size={20} className="text-gray-400"/>}
            </button>
            {openSections.gk && (
                <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    <InputGroup label={t('settings.weights.saves')} name="saves" />
                    <InputGroup label={t('settings.weights.penaltySaved')} name="penaltiesSaved" />
                    <InputGroup label={t('settings.weights.goalsConceded')} name="goalsConceded" />
                    <div className="flex flex-col justify-end">
                        <label className="flex items-center space-x-2 cursor-pointer h-12 bg-gray-50 dark:bg-gray-700 rounded-lg px-3 border border-gray-200 dark:border-gray-600">
                            <input type="checkbox" name="cleanSheet" checked={formData.cleanSheet || false} onChange={handleChange} className="w-5 h-5 text-[#FF6B00] rounded accent-[#FF6B00]" />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('settings.weights.cleanSheet')}</span>
                        </label>
                    </div>
                </div>
            )}
        </div>

        {/* Advanced Stats */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button type="button" onClick={() => toggleSection('advanced')} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <span className="font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-2"><Activity size={18} /> {t('log.categories.advanced')}</span>
                {openSections.advanced ? <ChevronUp size={20} className="text-gray-400"/> : <ChevronDown size={20} className="text-gray-400"/>}
            </button>
            {openSections.advanced && (
                <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                     <InputGroup label={t('settings.weights.xG')} name="xG" step={0.01} />
                     <InputGroup label={t('settings.weights.xA')} name="xA" step={0.01} />
                     <InputGroup label={t('settings.weights.possessionLost')} name="possessionLost" />
                     <InputGroup label={t('settings.weights.errorLeadingToGoal')} name="errorLeadingToGoal" />
                </div>
            )}
        </div>

        <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => handleAction('draft')} size="lg" className="w-full md:w-auto">
                <Save className="w-4 h-4 mr-2" />
                {t('log.saveDraft')}
            </Button>
            <Button type="button" onClick={() => handleAction('completed')} size="lg" className="w-full md:w-auto shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
                {t('log.submit')}
            </Button>
        </div>
      </form>
    </div>
  );
};
