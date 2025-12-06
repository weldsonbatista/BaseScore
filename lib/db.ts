import { INITIAL_PROFILE, MOCK_STATS, DEFAULT_POSITION_WEIGHTS, INITIAL_OPPONENTS } from '../constants';
import { PlayerProfile, MatchStats, PositionWeightsMap, OpponentTeam } from '../types';

// This simulates a real database connection (e.g., PrismaClient or Mongoose)
// We use a global variable to persist data across hot reloads in development
class Database {
  private profile: PlayerProfile;
  private stats: MatchStats[];
  private weights: PositionWeightsMap;
  private opponents: OpponentTeam[];
  private championships: string[];

  constructor() {
    this.profile = INITIAL_PROFILE;
    this.stats = [...MOCK_STATS];
    this.weights = { ...DEFAULT_POSITION_WEIGHTS };
    this.opponents = [...INITIAL_OPPONENTS];
    this.championships = [];
  }

  // Profile Methods
  getProfile() { return this.profile; }
  updateProfile(data: PlayerProfile) { 
    this.profile = data; 
    return this.profile; 
  }

  // Stats Methods
  getStats() { return this.stats; }
  saveStat(stat: MatchStats) {
    const index = this.stats.findIndex(s => s.id === stat.id);
    if (index >= 0) {
      this.stats[index] = stat;
    } else {
      this.stats.push(stat);
    }
    return stat;
  }

  // Settings Methods
  getWeights() { return this.weights; }
  updateWeights(weights: PositionWeightsMap) {
    this.weights = weights;
    return this.weights;
  }

  // Teams Methods
  getTeams() { return this.opponents; }
  addTeam(team: OpponentTeam) {
    this.opponents.push(team);
    return team;
  }

  // Championship Methods
  getChampionships() { return this.championships; }
  addChampionship(name: string) {
    if (!this.championships.includes(name)) {
        this.championships.push(name);
    }
    return this.championships;
  }
}

// Singleton pattern for the "Database"
let db: Database;

if (!(global as any)._mongoClientPromise) {
    db = new Database();
    (global as any)._mongoClientPromise = db;
} else {
    db = (global as any)._mongoClientPromise;
}

export { db };
