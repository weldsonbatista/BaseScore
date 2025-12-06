
import React, { useState } from 'react';
import { PlayerProfile, Foot, Position, OpponentTeam } from '../types';
import { Button } from './Button';
import { useLanguage } from '../contexts/LanguageContext';
import { Camera, Save, Upload, User, Shield } from 'lucide-react';
import { TeamSelector } from './TeamSelector';

interface ProfileEditorProps {
  profile: PlayerProfile;
  onSave: (profile: PlayerProfile) => void;
  teams: OpponentTeam[];
  onAddTeam: (team: OpponentTeam) => void;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({ profile, onSave, teams, onAddTeam }) => {
  const [formData, setFormData] = useState<PlayerProfile>(profile);
  const { t } = useLanguage();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' || name === 'height' ? Number(value) : value
    }));
  };

  const resizeImage = (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.src = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Use jpeg for better compression if not transparent
            const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
            resolve(canvas.toDataURL(type, 0.8)); // 0.8 quality
        } else {
            reject(new Error("Canvas context not available"));
        }
        URL.revokeObjectURL(img.src);
      };
      img.onerror = (err) => reject(err);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'photoUrl' | 'fullBodyPhotoUrl') => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        // Resize to max 600x600 for profile, 800x1200 for full body to save local storage space
        const isFullBody = field === 'fullBodyPhotoUrl';
        const maxWidth = isFullBody ? 800 : 600;
        const maxHeight = isFullBody ? 1200 : 600;

        const resizedImage = await resizeImage(file, maxWidth, maxHeight);
        setFormData(prev => ({ ...prev, [field]: resizedImage }));
      } catch (error) {
        console.error("Error resizing image", error);
        // Fallback to original if resize fails
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({ ...prev, [field]: reader.result as string }));
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleTeamSelect = (team: OpponentTeam) => {
    setFormData(prev => ({ ...prev, teamId: team.id }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  // Find the selected team object to get logo and name for header/display
  const currentTeam = teams.find(t => t.id === formData.teamId);

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
      
      {/* Header / Profile Photo Section */}
      <div className="bg-[#262626] dark:bg-gray-900 h-32 relative">
        <div className="absolute -bottom-16 left-8 flex items-end">
          <div className="relative group">
            <div className="w-32 h-32 rounded-full border-4 border-white dark:border-gray-800 bg-gray-200 dark:bg-gray-700 overflow-hidden flex items-center justify-center shadow-lg">
              {formData.photoUrl ? (
                <img src={formData.photoUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl text-gray-400 font-bold">{formData.name.charAt(0)}</span>
              )}
            </div>
            <label className="absolute bottom-1 right-1 bg-[#FF6B00] p-2 rounded-full text-white cursor-pointer hover:bg-[#e56000] transition-colors shadow-lg" title={t('profile.profilePhoto')}>
                <Camera size={16} />
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'photoUrl')} />
            </label>
          </div>
          
          <div className="ml-5 mb-3 hidden sm:block">
            <div className="flex items-center gap-4 mt-14">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{formData.name}</h2>
                {currentTeam && (
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-full p-1.5 w-10 h-10 flex items-center justify-center border border-gray-200 dark:border-gray-600 shadow-sm" title={currentTeam.name}>
                        {currentTeam.logoUrl ? (
                            <img src={currentTeam.logoUrl} className="w-full h-full object-contain" alt={currentTeam.name} />
                        ) : (
                            <Shield size={18} className="text-gray-400" />
                        )}
                    </div>
                )}
            </div>
            <p className="text-gray-500 dark:text-gray-400 font-medium text-sm ml-0.5 mt-1">{t(`profile.positions.${formData.position}`)}</p>
          </div>
        </div>
      </div>

      <div className="pt-20 px-8 pb-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          <div className="grid md:grid-cols-3 gap-8">
            {/* Left Column: Form Fields */}
            <div className="md:col-span-2 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('profile.fullName')}</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full px-4 py-2 bg-white dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#FF6B00] focus:border-[#FF6B00] outline-none text-gray-900 dark:text-white"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('profile.currentTeam')}</label>
                        <TeamSelector 
                            teams={teams}
                            selectedTeamId={formData.teamId}
                            onSelect={handleTeamSelect}
                            onAddTeam={onAddTeam}
                            placeholder={t('profile.selectTeam')}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('profile.age')}</label>
                        <input
                            type="number"
                            name="age"
                            value={formData.age}
                            onChange={handleChange}
                            className="w-full px-4 py-2 bg-white dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#FF6B00] focus:border-[#FF6B00] outline-none text-gray-900 dark:text-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('profile.height')}</label>
                        <input
                            type="number"
                            name="height"
                            value={formData.height}
                            onChange={handleChange}
                            className="w-full px-4 py-2 bg-white dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#FF6B00] focus:border-[#FF6B00] outline-none text-gray-900 dark:text-white"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('profile.preferredFoot')}</label>
                        <select
                            name="foot"
                            value={formData.foot}
                            onChange={handleChange}
                            className="w-full px-4 py-2 bg-white dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#FF6B00] focus:border-[#FF6B00] outline-none text-gray-900 dark:text-white"
                        >
                            {Object.values(Foot).map(f => (
                            <option key={f} value={f}>{t(`profile.feet.${f}`)}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">{t('profile.position')}</label>
                        <select
                            name="position"
                            value={formData.position}
                            onChange={handleChange}
                            className="w-full px-4 py-2 bg-white dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-[#FF6B00] focus:border-[#FF6B00] outline-none text-gray-900 dark:text-white"
                        >
                            {Object.values(Position).map(p => (
                            <option key={p} value={p}>{t(`profile.positions.${p}`)}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Right Column: Full Body Photo */}
            <div className="md:col-span-1">
                <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 h-full flex flex-col">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('profile.fullBodyPhoto')}</label>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">{t('profile.fullBodyDesc')}</p>
                    
                    <div className="flex-1 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 relative hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors flex items-center justify-center overflow-hidden min-h-[300px]">
                        {formData.fullBodyPhotoUrl ? (
                            <img src={formData.fullBodyPhotoUrl} alt="Full Body" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-center p-4">
                                <User className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                                <span className="text-xs text-gray-400">No Image</span>
                            </div>
                        )}
                        
                        <label className="absolute bottom-4 right-4 bg-white dark:bg-gray-700 shadow-md border border-gray-200 dark:border-gray-600 p-2 rounded-full cursor-pointer hover:text-[#FF6B00] text-gray-600 dark:text-gray-300 transition-colors">
                            <Upload size={18} />
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'fullBodyPhotoUrl')} />
                        </label>
                    </div>
                    
                    <div className="mt-2 text-center">
                        <label className="text-xs text-[#FF6B00] font-medium cursor-pointer hover:underline">
                            {t('profile.upload')}
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'fullBodyPhotoUrl')} />
                        </label>
                    </div>
                </div>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-700">
            <Button type="submit" variant="primary">
                <Save className="w-4 h-4 mr-2" />
                {t('profile.save')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
