
import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';
import { Button } from './Button';
import { ImageSize, StoryboardFrame, AspectRatio, OpponentTeam, PlayerProfile } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Film, Image as ImageIcon, Loader2, Calendar, Clock, MapPin, Shield } from 'lucide-react';
import { TeamSelector } from './TeamSelector';

interface StoryboardGenProps {
    teams: OpponentTeam[];
    onAddTeam: (team: OpponentTeam) => void;
    userProfile: PlayerProfile;
}

export const StoryboardGen: React.FC<StoryboardGenProps> = ({ teams, onAddTeam, userProfile }) => {
  const [matchData, setMatchData] = useState({
      opponentId: '',
      date: '',
      time: '',
      location: '',
      notes: ''
  });
  
  const [size, setSize] = useState<ImageSize>('1K');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('3:4');
  const [isProcessing, setIsProcessing] = useState(false);
  const [frames, setFrames] = useState<StoryboardFrame[]>([]);
  const { t } = useLanguage();

  const handleMatchDataChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setMatchData(prev => ({ ...prev, [name]: value }));
  };

  const handleOpponentSelect = (team: OpponentTeam) => {
      setMatchData(prev => ({ ...prev, opponentId: team.id }));
  };

  const handleGenerate = async () => {
    // Validate inputs
    if (!matchData.opponentId || !matchData.date) {
        return;
    }

    setIsProcessing(true);
    setFrames([]);

    // Find team names
    const opponentTeam = teams.find(t => t.id === matchData.opponentId);
    const opponentName = opponentTeam ? opponentTeam.name : 'Opponent Team';
    
    const userTeam = teams.find(t => t.id === userProfile.teamId);
    const userTeamName = userTeam ? userTeam.name : 'Home Team';

    const cleanNotes = matchData.notes?.trim();

    // Construct detailed prompt
    const prompt = `Create a high-quality, professional football match day poster/flyer. 
    Match Details:
    Home Team: ${userTeamName} (featuring player ${userProfile.name})
    Opponent: ${opponentName}
    Date: ${matchData.date}
    Time: ${matchData.time}
    Location: ${matchData.location}
    
    Visual Style: Dynamic sports graphic design, cinematic lighting, high resolution, 4k.
    Additional Instructions: ${cleanNotes}`;

    try {
      const id = crypto.randomUUID();
      const initialFrame: StoryboardFrame = {
        id,
        description: prompt,
        isLoading: true
      };
      setFrames([initialFrame]);

      try {
          const imageUrl = await generateImage(prompt, size, aspectRatio);
          setFrames(prev => prev.map(f => f.id === id ? { ...f, imageUrl, isLoading: false } : f));
      } catch (err) {
          setFrames(prev => prev.map(f => f.id === id ? { ...f, error: 'Failed to generate image', isLoading: false } : f));
      }

    } catch (error) {
      console.error("Art generation error", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
        <div className="flex items-center space-x-3 mb-4 text-gray-900 dark:text-white">
            <Film className="w-6 h-6 text-[#FF6B00]" />
            <h2 className="text-xl font-bold">{t('storyboard.title')}</h2>
        </div>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{t('storyboard.description')}</p>
        
        <div className="grid md:grid-cols-3 gap-8">
            {/* Left Column: Form */}
            <div className="md:col-span-2 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                            <Shield size={16} className="mr-1.5 text-[#FF6B00]" />
                            {t('storyboard.opponent')}
                        </label>
                        <TeamSelector 
                            teams={teams}
                            selectedTeamId={matchData.opponentId}
                            onSelect={handleOpponentSelect}
                            onAddTeam={onAddTeam}
                            placeholder={t('log.selectOpponent')}
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                            <Calendar size={16} className="mr-1.5 text-[#FF6B00]" />
                            {t('storyboard.date')}
                        </label>
                        <input
                            type="date"
                            name="date"
                            value={matchData.date}
                            onChange={handleMatchDataChange}
                            className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FF6B00] outline-none text-gray-900 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                            <Clock size={16} className="mr-1.5 text-[#FF6B00]" />
                            {t('storyboard.time')}
                        </label>
                        <input
                            type="time"
                            name="time"
                            value={matchData.time}
                            onChange={handleMatchDataChange}
                            className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FF6B00] outline-none text-gray-900 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center">
                            <MapPin size={16} className="mr-1.5 text-[#FF6B00]" />
                            {t('storyboard.location')}
                        </label>
                        <input
                            type="text"
                            name="location"
                            value={matchData.location}
                            onChange={handleMatchDataChange}
                            placeholder="e.g. Estadio Santiago Bernabeu"
                            className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FF6B00] outline-none text-gray-900 dark:text-white"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {t('storyboard.extraInfo')}
                    </label>
                    <textarea 
                        name="notes"
                        value={matchData.notes}
                        onChange={handleMatchDataChange}
                        placeholder={t('storyboard.placeholder')}
                        className="w-full h-24 p-4 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#FF6B00] outline-none resize-none text-gray-900 dark:text-white"
                    />
                </div>
            </div>

            {/* Right Column: Settings */}
            <div className="space-y-4 bg-gray-50 dark:bg-gray-900 p-6 rounded-lg border border-gray-100 dark:border-gray-800 h-fit">
                <h3 className="font-medium text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2 mb-4">{t('storyboard.settings')}</h3>
                
                {/* Image Quality */}
                <div>
                    <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">{t('storyboard.quality')}</label>
                    <div className="flex space-x-2">
                        {(['1K', '2K', '4K'] as ImageSize[]).map((s) => (
                            <button
                                key={s}
                                onClick={() => setSize(s)}
                                className={`flex-1 py-2 px-3 rounded text-sm font-medium transition-all ${
                                    size === s 
                                    ? 'bg-[#FF6B00] text-white shadow-md' 
                                    : 'bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-600'
                                }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Aspect Ratio */}
                <div>
                    <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">{t('storyboard.format')}</label>
                    <div className="grid grid-cols-2 gap-2">
                        {(['1:1', '3:4', '9:16', '16:9'] as AspectRatio[]).map((r) => (
                            <button
                                key={r}
                                onClick={() => setAspectRatio(r)}
                                className={`py-2 px-2 rounded text-xs font-medium transition-all ${
                                    aspectRatio === r 
                                    ? 'bg-[#FF6B00] text-white shadow-md' 
                                    : 'bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-orange-50 dark:hover:bg-gray-600'
                                }`}
                            >
                                {t(`storyboard.formats.${r}`)}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="pt-6">
                     <Button 
                        onClick={handleGenerate} 
                        isLoading={isProcessing} 
                        disabled={!matchData.opponentId || !matchData.date}
                        className="w-full bg-[#FF6B00] hover:bg-[#e56000] focus:ring-[#FF6B00] py-3 text-lg shadow-lg"
                    >
                        <ImageIcon className="w-5 h-5 mr-2" />
                        {t('storyboard.generate')}
                    </Button>
                </div>
            </div>
        </div>
      </div>

      {frames.length > 0 && (
        <div className="flex justify-center">
            {frames.map((frame) => (
                <div key={frame.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden group transition-colors flex flex-col max-w-2xl w-full">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 dark:text-white">{t('storyboard.scene')}</h3>
                        {frame.imageUrl && (
                             <a 
                                href={frame.imageUrl} 
                                download="match-day-art.png" 
                                className="text-sm text-[#FF6B00] hover:underline font-medium"
                             >
                                Download
                             </a>
                        )}
                    </div>
                    <div className={`bg-gray-100 dark:bg-gray-900 relative flex items-center justify-center ${
                        aspectRatio === '1:1' ? 'aspect-square' : 
                        aspectRatio === '9:16' ? 'aspect-[9/16]' : 
                        aspectRatio === '3:4' ? 'aspect-[3/4]' : 
                        'aspect-video'
                    }`}>
                        {frame.isLoading ? (
                            <div className="flex flex-col items-center text-gray-400">
                                <Loader2 className="w-12 h-12 animate-spin mb-4 text-[#FF6B00]" />
                                <span className="text-lg font-medium">{t('storyboard.generating')}</span>
                            </div>
                        ) : frame.imageUrl ? (
                            <img src={frame.imageUrl} alt="Generated Art" className="w-full h-full object-contain" />
                        ) : (
                            <div className="text-red-400 text-sm">{t('storyboard.failed')}</div>
                        )}
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};
