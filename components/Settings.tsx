
import React, { useState, useEffect } from 'react';
import { StatsWeights, PositionWeightsMap, Position } from '../types';
import { DEFAULT_POSITION_WEIGHTS } from '../constants';
import { Button } from './Button';
import { useLanguage } from '../contexts/LanguageContext';
import { Settings as SettingsIcon, Save, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

interface SettingsProps {
  weightsMap: PositionWeightsMap;
  onSave: (weights: PositionWeightsMap) => void;
}

export const Settings: React.FC<SettingsProps> = ({ weightsMap, onSave }) => {
  const [selectedPosition, setSelectedPosition] = useState<Position>(Position.AttackingMidfielder);
  const [currentWeights, setCurrentWeights] = useState<StatsWeights>(weightsMap[Position.AttackingMidfielder]);
  const [fullMap, setFullMap] = useState<PositionWeightsMap>(weightsMap);
  const { t } = useLanguage();

  // Categories for grouping sliders
  const [expandedSections, setExpandedSections] = useState({
      offensive: true,
      defensive: true,
      gk: true,
      advanced: false
  });

  useEffect(() => {
    setFullMap(weightsMap);
    setCurrentWeights(weightsMap[selectedPosition]);
  }, [weightsMap]);

  // When position changes, update the form to show weights for that position
  useEffect(() => {
    setCurrentWeights(fullMap[selectedPosition]);
  }, [selectedPosition, fullMap]);

  const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const newVal = parseFloat(value) || 0;
    
    const updatedWeights = {
        ...currentWeights,
        [name]: newVal
    };
    
    setCurrentWeights(updatedWeights);

    // Update the full map in local state
    setFullMap(prev => ({
        ...prev,
        [selectedPosition]: updatedWeights
    }));
  };

  const handleReset = () => {
    const defaultForPos = DEFAULT_POSITION_WEIGHTS[selectedPosition];
    setCurrentWeights(defaultForPos);
    setFullMap(prev => ({
        ...prev,
        [selectedPosition]: defaultForPos
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(fullMap);
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
      setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const renderSlider = (key: keyof StatsWeights, min = -5, max = 5, step = 0.1) => (
    <div className="space-y-2">
        <div className="flex justify-between">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t(`settings.weights.${key}`)}</label>
            <span className={`text-xs font-mono px-2 py-0.5 rounded ${currentWeights[key] < 0 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'}`}>
                {currentWeights[key]} pts
            </span>
        </div>
        <input
            type="range"
            name={key}
            min={min}
            max={max}
            step={step}
            value={currentWeights[key] || 0}
            onChange={handleWeightChange}
            className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-[#FF6B00]"
        />
        <div className="flex justify-between text-xs text-gray-400">
                <span>{min}</span>
                <span>{max}</span>
        </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="flex items-center space-x-3 mb-2">
            <SettingsIcon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('settings.title')}</h2>
        </div>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{t('settings.description')}</p>
        
        {/* Position Selector */}
        <div className="mb-8 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-700">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('settings.selectPosition')}</label>
            <select
                value={selectedPosition}
                onChange={(e) => setSelectedPosition(e.target.value as Position)}
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#FF6B00] outline-none text-gray-900 dark:text-white"
            >
                {Object.values(Position).map(p => (
                    <option key={p} value={p}>{t(`profile.positions.${p}`)}</option>
                ))}
            </select>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Offensive Section */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <button type="button" onClick={() => toggleSection('offensive')} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <span className="font-semibold text-gray-700 dark:text-gray-200">{t('settings.categories.offensive')}</span>
                    {expandedSections.offensive ? <ChevronUp size={20} className="text-gray-500"/> : <ChevronDown size={20} className="text-gray-500"/>}
                </button>
                {expandedSections.offensive && (
                    <div className="p-4 grid md:grid-cols-2 gap-x-8 gap-y-6 bg-white dark:bg-gray-800">
                        {renderSlider('goal', 0, 10)}
                        {renderSlider('assist', 0, 10)}
                        {renderSlider('shotOnTarget', 0, 5)}
                        {renderSlider('shotOffTarget', -2, 2)}
                        {renderSlider('shotBlocked', 0, 2)}
                        {renderSlider('bigChanceCreated', 0, 5)}
                        {renderSlider('bigChanceMissed', -5, 0)}
                        {renderSlider('keyPass', 0, 3)}
                        {renderSlider('progressivePass', 0, 2)}
                        {renderSlider('dribbleCompleted', 0, 3)}
                        {renderSlider('dribbleLost', -2, 0)}
                        {renderSlider('cross', 0, 2)}
                        {renderSlider('longBall', 0, 2)}
                        {renderSlider('pass', 0, 0.5, 0.01)}
                        {renderSlider('touch', 0, 0.2, 0.01)}
                    </div>
                )}
            </div>

            {/* Defensive Section */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <button type="button" onClick={() => toggleSection('defensive')} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <span className="font-semibold text-gray-700 dark:text-gray-200">{t('settings.categories.defensive')}</span>
                    {expandedSections.defensive ? <ChevronUp size={20} className="text-gray-500"/> : <ChevronDown size={20} className="text-gray-500"/>}
                </button>
                {expandedSections.defensive && (
                    <div className="p-4 grid md:grid-cols-2 gap-x-8 gap-y-6 bg-white dark:bg-gray-800">
                        {renderSlider('tackle', 0, 3)}
                        {renderSlider('interception', 0, 3)}
                        {renderSlider('duelWon', 0, 3)}
                        {renderSlider('aerial', 0, 3)}
                        {renderSlider('clearance', 0, 2)}
                        {renderSlider('clearanceOffLine', 0, 5)}
                        {renderSlider('lastManTackle', 0, 5)}
                        {renderSlider('foulCommitted', -3, 0)}
                        {renderSlider('foulSuffered', 0, 3)}
                        {renderSlider('cleanSheet', 0, 10)}
                    </div>
                )}
            </div>

            {/* Goalkeeper Section */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <button type="button" onClick={() => toggleSection('gk')} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <span className="font-semibold text-gray-700 dark:text-gray-200">{t('settings.categories.goalkeeper')}</span>
                    {expandedSections.gk ? <ChevronUp size={20} className="text-gray-500"/> : <ChevronDown size={20} className="text-gray-500"/>}
                </button>
                {expandedSections.gk && (
                    <div className="p-4 grid md:grid-cols-2 gap-x-8 gap-y-6 bg-white dark:bg-gray-800">
                        {renderSlider('saves', 0, 5)}
                        {renderSlider('penaltySaved', 0, 10)}
                        {renderSlider('goalsConceded', -5, 0)}
                    </div>
                )}
            </div>

            {/* Advanced Section */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                <button type="button" onClick={() => toggleSection('advanced')} className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <span className="font-semibold text-gray-700 dark:text-gray-200">{t('settings.categories.advanced')}</span>
                    {expandedSections.advanced ? <ChevronUp size={20} className="text-gray-500"/> : <ChevronDown size={20} className="text-gray-500"/>}
                </button>
                {expandedSections.advanced && (
                    <div className="p-4 grid md:grid-cols-2 gap-x-8 gap-y-6 bg-white dark:bg-gray-800">
                        {renderSlider('xG', 0, 5)}
                        {renderSlider('xA', 0, 5)}
                        {renderSlider('possessionLost', -1, 0)}
                        {renderSlider('errorLeadingToGoal', -5, 0)}
                    </div>
                )}
            </div>

            <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                <Button type="button" variant="secondary" onClick={handleReset}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    {t('settings.reset')}
                </Button>
                <Button type="submit" variant="primary">
                    <Save className="w-4 h-4 mr-2" />
                    {t('settings.save')}
                </Button>
            </div>
        </form>
      </div>
    </div>
  );
};
