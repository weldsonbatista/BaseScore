

export enum Foot {
  Left = 'Left',
  Right = 'Right',
  Ambidextrous = 'Ambidextrous'
}

export enum Position {
  Goalkeeper = 'GK',
  RightBack = 'RB',
  CenterBack = 'CB',
  LeftBack = 'LB',
  DefensiveMidfielder = 'DM',
  AttackingMidfielder = 'AM',
  Winger = 'WI',
  CenterForward = 'CF'
}

export interface Team {
  id: string;
  name: string;
  crestUrl: string;
  primaryColor: string;
}

export interface OpponentTeam {
  id: string;
  name: string;
  state: string; // e.g., 'MG', 'SP', 'RJ'
  logoUrl: string;
}

export interface PlayerProfile {
  name: string;
  age: number;
  height: number; // in cm
  foot: Foot;
  position: Position;
  teamId: string;
  photoUrl: string | null;
  fullBodyPhotoUrl: string | null; // New field for body shot
}

export interface MatchStats {
  id: string;
  status: 'draft' | 'completed'; // New field for draft functionality
  type: 'match' | 'training'; 
  date: string;
  opponent: string;
  opponentLogo?: string;
  championship: string;
  isHome: boolean;
  minutesPlayed: number;
  isStarter: boolean;
  isCaptain: boolean;
  
  // Match Result
  teamScore?: number;
  opponentScore?: number;
  result?: 'win' | 'draw' | 'loss';

  // Offensive & Creation
  goals: number;
  assists: number;
  shotsOnTarget: number;
  shotsOffTarget: number;
  shotsBlocked: number;
  bigChancesCreated: number;
  bigChancesMissed: number;
  passesCompleted: number;
  keyPasses: number;
  progressivePasses: number;
  crosses: number;
  longBalls: number;
  dribblesCompleted: number;
  dribblesLost: number;
  touches: number;

  // Defensive
  tacklesWon: number;
  interceptions: number;
  duelsWon: number;
  aerialsWon: number;
  foulsCommitted: number;
  foulsSuffered: number;
  clearances: number;
  clearanceOffLine: number;
  lastManTackle: number;

  // Goalkeeper
  saves: number;
  penaltiesSaved: number;
  goalsConceded: number;
  cleanSheet: boolean;

  // Advanced
  xG: number;
  xA: number;
  possessionLost: number;
  errorLeadingToGoal: number;

  rating: number; // Calculated score
}

export interface StatsWeights {
  // Offensive
  goal: number;
  assist: number;
  shotOnTarget: number;
  shotOffTarget: number;
  shotBlocked: number;
  bigChanceCreated: number;
  bigChanceMissed: number;
  pass: number;
  keyPass: number;
  progressivePass: number;
  cross: number;
  longBall: number;
  dribbleCompleted: number;
  dribbleLost: number;
  touch: number;

  // Defensive
  tackle: number;
  interception: number;
  duelWon: number;
  aerial: number;
  foulCommitted: number;
  foulSuffered: number;
  clearance: number;
  clearanceOffLine: number;
  lastManTackle: number;

  // Goalkeeper
  saves: number;
  penaltySaved: number;
  goalsConceded: number;
  cleanSheet: number;

  // Advanced
  xG: number;
  xA: number;
  possessionLost: number;
  errorLeadingToGoal: number;
}

export type PositionWeightsMap = Record<Position, StatsWeights>;

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export type ImageSize = '1K' | '2K' | '4K';

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface StoryboardFrame {
  id: string;
  description: string;
  imageUrl?: string;
  isLoading: boolean;
  error?: string;
}

export type Language = 'en' | 'pt' | 'es';