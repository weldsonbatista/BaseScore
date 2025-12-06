
import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line 
} from 'recharts';
import { MatchStats } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { Trophy, Activity, Target, Footprints, ClipboardList, Dumbbell, Shield, Medal } from 'lucide-react';
import { clsx } from 'clsx';
import { useTheme } from '../contexts/ThemeContext';

interface DashboardProps {
  stats: MatchStats[];
}

export const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [filterType, setFilterType] = useState<'all' | 'match' | 'training' | 'championship'>('all');
  
  // Filter stats based on selection
  const filteredStats = useMemo(() => {
    return stats.filter(s => {
      // Handle legacy data that might not have 'type' yet (default to match)
      const type = s.type || 'match';
      if (filterType === 'all') return true;
      if (filterType === 'championship') return type === 'match'; // Championship view uses match data
      return type === filterType;
    });
  }, [stats, filterType]);

  // Group by championship for the championship view
  const championshipStats = useMemo(() => {
    if (filterType !== 'championship') return [];

    const grouped: Record<string, { matches: number, goals: number, assists: number, totalRating: number }> = {};

    filteredStats.forEach(stat => {
        const champ = stat.championship || 'Unknown';
        if (!grouped[champ]) {
            grouped[champ] = { matches: 0, goals: 0, assists: 0, totalRating: 0 };
        }
        grouped[champ].matches += 1;
        grouped[champ].goals += stat.goals;
        grouped[champ].assists += stat.assists;
        grouped[champ].totalRating += stat.rating;
    });

    return Object.entries(grouped).map(([name, data]) => ({
        name,
        matches: data.matches,
        goals: data.goals,
        assists: data.assists,
        avgRating: (data.totalRating / data.matches).toFixed(1)
    }));
  }, [filteredStats, filterType]);

  // Aggregate data
  const totalGoals = filteredStats.reduce((acc, curr) => acc + curr.goals, 0);
  const totalAssists = filteredStats.reduce((acc, curr) => acc + curr.assists, 0);
  const totalSessions = filteredStats.length;
  const avgRating = totalSessions > 0 ? (filteredStats.reduce((acc, curr) => acc + curr.rating, 0) / totalSessions).toFixed(1) : '0';

  // Prepare chart data (chronological) with fallback strings to prevent 'trim' errors
  const chartData = [...filteredStats].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(s => ({
    date: new Date(s.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    goals: s.goals || 0,
    assists: s.assists || 0,
    rating: s.rating || 0,
    opponent: s.type === 'training' ? 'Training' : (s.opponent || 'Unknown'),
    type: s.type || 'match'
  }));

  // Recent Matches List (Reverse Chronological)
  const recentActivity = [...filteredStats].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (stats.length === 0) {
      return (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 transition-colors">
              <div className="bg-[#FF6B00]/10 p-4 rounded-full mb-4">
                  <ClipboardList className="w-10 h-10 text-[#FF6B00]" />
              </div>
              <h3 className="text-2xl font-bold text-[#262626] dark:text-white mb-2">{t('dashboard.emptyTitle')}</h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-md mb-6">{t('dashboard.emptyDesc')}</p>
          </div>
      );
  }

  // Define chart styles based on theme
  const chartTextColor = theme === 'dark' ? '#9CA3AF' : '#6B7280';
  const chartGridColor = theme === 'dark' ? '#374151' : '#E5E7EB';
  const tooltipBgColor = theme === 'dark' ? '#1f2937' : 'rgba(255, 255, 255, 0.95)';
  const tooltipTextColor = theme === 'dark' ? '#fff' : '#000';

  return (
    <div className="space-y-6">
      
      {/* Filters */}
      <div className="flex flex-wrap gap-2 bg-white dark:bg-gray-800 rounded-lg p-1 shadow-sm border border-gray-200 dark:border-gray-700 w-fit transition-colors">
        <button 
            onClick={() => setFilterType('all')}
            className={clsx("px-4 py-2 text-sm font-medium rounded-md transition-all", filterType === 'all' ? "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200")}
        >
            {t('dashboard.filter.all')}
        </button>
        <button 
            onClick={() => setFilterType('match')}
            className={clsx("px-4 py-2 text-sm font-medium rounded-md transition-all", filterType === 'match' ? "bg-[#FF6B00]/10 text-[#FF6B00]" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200")}
        >
            {t('dashboard.filter.match')}
        </button>
        <button 
            onClick={() => setFilterType('training')}
            className={clsx("px-4 py-2 text-sm font-medium rounded-md transition-all", filterType === 'training' ? "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200")}
        >
            {t('dashboard.filter.training')}
        </button>
        <button 
            onClick={() => setFilterType('championship')}
            className={clsx("px-4 py-2 text-sm font-medium rounded-md transition-all", filterType === 'championship' ? "bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200")}
        >
            {t('dashboard.filter.championships')}
        </button>
      </div>

      {filterType === 'championship' ? (
          /* Championship View */
          <div className="space-y-6">
             {championshipStats.length === 0 ? (
                 <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-center text-gray-500 dark:text-gray-400 transition-colors">
                     No championship data available.
                 </div>
             ) : (
                <>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {championshipStats.map((champ) => (
                            <div key={champ.name} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all">
                                <div className="flex items-center space-x-3 mb-4">
                                    <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                                        <Trophy size={20} />
                                    </div>
                                    <h3 className="font-bold text-gray-900 dark:text-white truncate" title={champ.name}>{champ.name}</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Matches</p>
                                        <p className="text-lg font-bold text-gray-900 dark:text-white">{champ.matches}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Avg Rating</p>
                                        <p className="text-lg font-bold text-[#FF6B00]">{champ.avgRating}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Goals</p>
                                        <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{champ.goals}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase">Assists</p>
                                        <p className="text-lg font-bold text-amber-500 dark:text-amber-400">{champ.assists}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Detailed List for Championship Context */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-[#262626] dark:text-white">Competition Breakdown</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                                        <th className="p-4 font-medium">Competition</th>
                                        <th className="p-4 font-medium text-center">Matches</th>
                                        <th className="p-4 font-medium text-center">Goals</th>
                                        <th className="p-4 font-medium text-center">Assists</th>
                                        <th className="p-4 font-medium text-right">Avg Rating</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {championshipStats.map((champ) => (
                                        <tr key={champ.name} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                            <td className="p-4 text-gray-800 dark:text-gray-200 font-medium">
                                                {champ.name}
                                            </td>
                                            <td className="p-4 text-center text-gray-600 dark:text-gray-300">{champ.matches}</td>
                                            <td className="p-4 text-center text-blue-600 dark:text-blue-400 font-medium">{champ.goals}</td>
                                            <td className="p-4 text-center text-amber-500 dark:text-amber-400 font-medium">{champ.assists}</td>
                                            <td className="p-4 text-right">
                                                <span className={`font-bold px-2 py-1 rounded ${
                                                    Number(champ.avgRating) >= 8 ? 'text-[#FF6B00] bg-[#FF6B00]/10' : 
                                                    Number(champ.avgRating) >= 6 ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30' : 
                                                    'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700'
                                                }`}>
                                                    {champ.avgRating}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
             )}
          </div>
      ) : filteredStats.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-center text-gray-500 dark:text-gray-400 transition-colors">
              No data for this filter.
          </div>
      ) : (
        <>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-all hover:scale-105">
                <div className="flex items-center space-x-3 text-[#FF6B00] mb-2">
                    <Trophy className="w-5 h-5" />
                    <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-500 dark:text-gray-400">{t('dashboard.matches')}</h3>
                </div>
                <p className="text-3xl font-bold text-[#262626] dark:text-white">{totalSessions}</p>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-all hover:scale-105">
                <div className="flex items-center space-x-3 text-blue-600 dark:text-blue-400 mb-2">
                    <Target className="w-5 h-5" />
                    <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-500 dark:text-gray-400">{t('dashboard.goals')}</h3>
                </div>
                <p className="text-3xl font-bold text-[#262626] dark:text-white">{totalGoals}</p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-all hover:scale-105">
                <div className="flex items-center space-x-3 text-amber-600 dark:text-amber-400 mb-2">
                    <Footprints className="w-5 h-5" />
                    <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-500 dark:text-gray-400">{t('dashboard.assists')}</h3>
                </div>
                <p className="text-3xl font-bold text-[#262626] dark:text-white">{totalAssists}</p>
                </div>

                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-all hover:scale-105">
                <div className="flex items-center space-x-3 text-purple-600 dark:text-purple-400 mb-2">
                    <Activity className="w-5 h-5" />
                    <h3 className="font-semibold text-sm uppercase tracking-wide text-gray-500 dark:text-gray-400">{t('dashboard.avgRating')}</h3>
                </div>
                <p className="text-3xl font-bold text-[#262626] dark:text-white">{avgRating}</p>
                </div>
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
                <h3 className="text-lg font-semibold mb-4 text-[#262626] dark:text-white">{t('dashboard.history')}</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridColor} />
                        <XAxis dataKey="date" stroke={chartTextColor} fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis domain={[0, 10]} stroke={chartTextColor} fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: tooltipBgColor, color: tooltipTextColor }}
                            cursor={{ stroke: '#D1D5DB' }}
                        />
                        <Line type="monotone" dataKey="rating" stroke="#FF6B00" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: "#FF6B00" }} activeDot={{ r: 6 }} />
                    </LineChart>
                    </ResponsiveContainer>
                </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 transition-colors">
                <h3 className="text-lg font-semibold mb-4 text-[#262626] dark:text-white">{t('dashboard.contribution')}</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridColor} />
                        <XAxis dataKey="date" stroke={chartTextColor} fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke={chartTextColor} fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                        <Tooltip 
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: tooltipBgColor, color: tooltipTextColor }}
                        />
                        <Legend wrapperStyle={{ color: chartTextColor }} />
                        <Bar dataKey="goals" fill="#3B82F6" radius={[4, 4, 0, 0]} name={t('dashboard.goals')} />
                        <Bar dataKey="assists" fill="#FF6B00" radius={[4, 4, 0, 0]} name={t('dashboard.assists')} />
                    </BarChart>
                    </ResponsiveContainer>
                </div>
                </div>
            </div>
            
            {/* Recent Activity List */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
                <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-[#262626] dark:text-white">Recent Activity</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-gray-900 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Type</th>
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Details</th>
                                <th className="p-4 font-medium text-center">Stats</th>
                                <th className="p-4 font-medium text-right">Rating</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {recentActivity.map((match) => {
                                const isTraining = match.type === 'training';
                                return (
                                <tr key={match.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                    <td className="p-4">
                                        <div className={clsx("w-8 h-8 rounded-full flex items-center justify-center", isTraining ? "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" : "bg-[#FF6B00]/10 text-[#FF6B00]")}>
                                            {isTraining ? <Dumbbell size={16} /> : <Trophy size={16} />}
                                        </div>
                                    </td>
                                    <td className="p-4 text-gray-600 dark:text-gray-300 text-sm whitespace-nowrap">
                                        {new Date(match.date).toLocaleDateString()}
                                    </td>
                                    <td className="p-4 text-gray-800 dark:text-gray-200 font-medium">
                                        {isTraining ? (
                                            <span className="text-gray-500 dark:text-gray-400">Training Session</span>
                                        ) : (
                                            <div className="flex items-center space-x-3">
                                                {match.opponentLogo ? (
                                                    <img src={match.opponentLogo} alt={match.opponent || 'Opponent'} className="w-6 h-6 object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
                                                ) : (
                                                    <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-[10px] text-gray-500 dark:text-gray-400"><Shield size={12}/></div>
                                                )}
                                                <div className="flex flex-col">
                                                    <span>{match.opponent || 'Unknown Opponent'}</span>
                                                    <span className="text-[10px] text-gray-400 dark:text-gray-500 font-normal">{match.championship || 'Unknown League'}</span>
                                                </div>
                                                {!match.isHome && <span className="text-xs text-gray-400 dark:text-gray-500 font-normal ml-1">(Away)</span>}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className="inline-flex items-center space-x-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-2 py-1 rounded text-xs mr-2">
                                            <span>{match.goals}G</span>
                                        </span>
                                        <span className="inline-flex items-center space-x-1 bg-[#FF6B00]/10 text-[#FF6B00] px-2 py-1 rounded text-xs">
                                            <span>{match.assists}A</span>
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <span className={`font-bold px-2 py-1 rounded ${
                                            match.rating >= 8 ? 'text-[#FF6B00] bg-[#FF6B00]/10' : 
                                            match.rating >= 6 ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30' : 
                                            'text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700'
                                        }`}>
                                            {match.rating}
                                        </span>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
      )}
    </div>
  );
};
