
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { OpponentTeam } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Search, Plus, MapPin, Shield, Upload, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from './Button';

interface TeamSelectorProps {
  teams: OpponentTeam[];
  selectedTeamId?: string;
  onSelect: (team: OpponentTeam) => void;
  onAddTeam: (team: OpponentTeam) => void;
  placeholder?: string;
}

export const TeamSelector: React.FC<TeamSelectorProps> = ({ teams, selectedTeamId, onSelect, onAddTeam, placeholder }) => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedState, setSelectedState] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newTeamData, setNewTeamData] = useState({ name: '', state: 'MG', logoUrl: '' });
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  // Get unique states for filter
  const states = useMemo(() => {
    const s = Array.from(new Set(teams.map(t => t.state))).sort();
    return ['All', ...s];
  }, [teams]);

  // Filter teams based on state and search term
  const filteredTeams = useMemo(() => {
    return teams.filter(team => {
      const matchesState = selectedState === 'All' || team.state === selectedState;
      const matchesSearch = team.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesState && matchesSearch;
    });
  }, [teams, selectedState, searchTerm]);

  const handleAddNewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamData.name || !newTeamData.state) return;

    const newTeam: OpponentTeam = {
      id: crypto.randomUUID(),
      name: newTeamData.name,
      state: newTeamData.state,
      logoUrl: newTeamData.logoUrl || '' // Empty string if no logo, fallback will handle it
    };

    onAddTeam(newTeam);
    onSelect(newTeam);
    setIsAddingNew(false);
    setIsOpen(false);
    setNewTeamData({ name: '', state: 'MG', logoUrl: '' });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewTeamData(prev => ({ ...prev, logoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectTeam = (team: OpponentTeam) => {
    onSelect(team);
    setIsOpen(false);
  };

  const selectedTeam = teams.find(t => t.id === selectedTeamId);

  if (isAddingNew) {
    return (
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 space-y-3 shadow-lg transition-colors">
        <h4 className="font-semibold text-gray-700 dark:text-gray-300">{t('log.addOpponent')}</h4>
        <div className="space-y-3">
            <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">{t('log.newTeamName')}</label>
                <input 
                    type="text" 
                    value={newTeamData.name} 
                    onChange={e => setNewTeamData({...newTeamData, name: e.target.value})}
                    className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-[#FF6B00] outline-none text-gray-900 dark:text-white"
                    placeholder="e.g. Athletic Club"
                />
            </div>
            <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">{t('log.newTeamState')}</label>
                <input 
                    type="text" 
                    value={newTeamData.state} 
                    onChange={e => setNewTeamData({...newTeamData, state: e.target.value.toUpperCase()})}
                    className="w-full p-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-[#FF6B00] outline-none text-gray-900 dark:text-white"
                    placeholder="e.g. MG"
                    maxLength={2}
                />
            </div>
            <div>
                <label className="text-xs text-gray-500 dark:text-gray-400 block mb-1">{t('log.newTeamLogo')}</label>
                <div className="flex items-center space-x-3">
                    <label className="flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors bg-white dark:bg-gray-700">
                        <Upload size={16} className="text-gray-500 dark:text-gray-400 mr-2" />
                        <span className="text-sm text-gray-600 dark:text-gray-300">Upload Image</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleLogoUpload} />
                    </label>
                    {newTeamData.logoUrl && (
                        <div className="w-10 h-10 border border-gray-200 dark:border-gray-600 rounded flex items-center justify-center p-1 bg-white dark:bg-gray-800">
                            <img src={newTeamData.logoUrl} alt="Preview" className="w-full h-full object-contain" />
                        </div>
                    )}
                </div>
            </div>
        </div>
        <div className="flex justify-end space-x-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setIsAddingNew(false)} className="text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">{t('log.cancel')}</Button>
            <Button variant="primary" size="sm" onClick={handleAddNewSubmit} disabled={!newTeamData.name}>{t('log.add')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Selection Trigger */}
      <div 
        className={`flex items-center justify-between p-3 border rounded-lg bg-white dark:bg-gray-800 cursor-pointer transition-colors shadow-sm relative z-10 ${isOpen ? 'border-[#FF6B00] ring-1 ring-[#FF6B00]' : 'border-gray-300 dark:border-gray-600 hover:border-[#FF6B00]'}`}
        onClick={() => setIsOpen(!isOpen)} 
      >
        {selectedTeam ? (
            <div className="flex items-center space-x-3">
                {selectedTeam.logoUrl ? (
                    <>
                        <img 
                            src={selectedTeam.logoUrl} 
                            alt={selectedTeam.name} 
                            className="w-8 h-8 object-contain" 
                            onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} 
                        />
                        <div className="hidden w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-400">
                             <Shield size={16} />
                        </div>
                    </>
                ) : (
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-gray-400">
                            <Shield size={16} />
                    </div>
                )}
                <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200 leading-tight">{selectedTeam.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center mt-0.5"><MapPin size={10} className="mr-1"/> {selectedTeam.state}</p>
                </div>
            </div>
        ) : (
            <span className="text-gray-400 dark:text-gray-500">{placeholder || t('log.selectOpponent')}</span>
        )}
        {isOpen ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
      </div>

      {/* Dropdown Content */}
      {isOpen && (
        <div className="absolute z-20 w-full bg-white dark:bg-gray-800 shadow-xl rounded-lg border border-gray-200 dark:border-gray-700 mt-2 p-3 transition-colors">
            <div className="flex space-x-2 mb-3">
                <div className="w-1/3">
                    <select 
                        value={selectedState} 
                        onChange={e => setSelectedState(e.target.value)}
                        className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-[#FF6B00] bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {states.map(s => <option key={s} value={s}>{s === 'All' ? t('log.filterState') : s}</option>)}
                    </select>
                </div>
                <div className="flex-1 relative">
                    <Search className="absolute left-2 top-2.5 w-4 h-4 text-gray-400" />
                    <input 
                        type="text" 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder={t('log.searchTeam')}
                        className="w-full pl-8 p-2 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:border-[#FF6B00] text-gray-900 dark:text-white"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                {filteredTeams.map(team => (
                    <button
                        key={team.id}
                        type="button"
                        onClick={() => handleSelectTeam(team)}
                        className={`w-full flex items-center space-x-3 p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition-all ${selectedTeamId === team.id ? 'bg-[#FF6B00]/10 ring-1 ring-[#FF6B00]' : ''}`}
                    >
                        <div className="w-8 h-8 flex items-center justify-center bg-white dark:bg-gray-800 rounded-full border border-gray-100 dark:border-gray-700 p-1 shrink-0">
                            {team.logoUrl ? (
                                    <>
                                        <img 
                                            src={team.logoUrl} 
                                            alt={team.name} 
                                            className="w-full h-full object-contain" 
                                            onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} 
                                        />
                                        <div className="hidden w-full h-full flex items-center justify-center text-[10px] font-bold text-gray-500">
                                            {team.name.substring(0, 2).toUpperCase()}
                                        </div>
                                    </>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-gray-500">
                                    {team.name.substring(0, 2).toUpperCase()}
                                </div>
                            )}
                        </div>
                        <div className="text-left flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate">{team.name}</p>
                            <p className="text-[10px] text-gray-400">{team.state}</p>
                        </div>
                    </button>
                ))}
                {filteredTeams.length === 0 && (
                    <div className="text-center py-4 text-gray-400 text-sm">
                        No teams found.
                    </div>
                )}
            </div>

            <div className="pt-2 mt-2 border-t border-gray-100 dark:border-gray-700">
                <button 
                    type="button"
                    onClick={() => setIsAddingNew(true)}
                    className="w-full py-2 text-xs font-medium text-[#FF6B00] bg-[#FF6B00]/10 hover:bg-[#FF6B00]/20 rounded flex items-center justify-center transition-colors border border-[#FF6B00]/20"
                >
                    <Plus size={14} className="mr-1" />
                    {t('log.addOpponent')}
                </button>
            </div>
        </div>
      )}
    </div>
  );
};
