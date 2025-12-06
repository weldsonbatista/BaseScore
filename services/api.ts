import { PlayerProfile, MatchStats, PositionWeightsMap, OpponentTeam } from '../types';

// Helper to handle API requests
async function fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api/${endpoint}`, options);
  if (!res.ok) {
    throw new Error(`API Error: ${res.statusText}`);
  }
  return res.json();
}

export const api = {
  // Profile
  getProfile: () => fetchApi<PlayerProfile>('profile'),
  updateProfile: (data: PlayerProfile) => fetchApi<PlayerProfile>('profile', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  // Stats
  getStats: () => fetchApi<MatchStats[]>('matches'),
  saveStat: (data: MatchStats) => fetchApi<MatchStats>('matches', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  // Settings
  getWeights: () => fetchApi<PositionWeightsMap>('settings'),
  updateWeights: (data: PositionWeightsMap) => fetchApi<PositionWeightsMap>('settings', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  // Teams
  getTeams: () => fetchApi<OpponentTeam[]>('teams'),
  addTeam: (data: OpponentTeam) => fetchApi<OpponentTeam>('teams', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
};
