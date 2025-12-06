
import { Team, Foot, Position, MatchStats, PlayerProfile, StatsWeights, OpponentTeam, PositionWeightsMap } from './types';

// Helper to proxy images for better reliability/caching and to avoid hotlink blocks
// We use weserv.nl which is very reliable for Wikimedia images
const proxyParams = '&w=64&h=64&fit=contain&output=png';
const getProxyUrl = (url: string) => {
    // If it's a data URL (Base64), return it as is
    if (url.startsWith('data:')) return url;
    // Remove protocol for weserv
    const cleanUrl = url.replace(/^https?:\/\//, '');
    return `https://images.weserv.nl/?url=${encodeURIComponent(cleanUrl)}${proxyParams}`;
};

export const TEAMS: Team[] = [
  { id: '1', name: 'Real Madrid', crestUrl: getProxyUrl('upload.wikimedia.org/wikipedia/en/5/56/Real_Madrid_CF.svg'), primaryColor: '#FEBE10' },
  { id: '2', name: 'FC Barcelona', crestUrl: getProxyUrl('upload.wikimedia.org/wikipedia/en/4/47/FC_Barcelona_(crest).svg'), primaryColor: '#A50044' },
  { id: '3', name: 'Manchester City', crestUrl: getProxyUrl('upload.wikimedia.org/wikipedia/en/e/eb/Manchester_City_FC_badge.svg'), primaryColor: '#6CABDD' },
  { id: '4', name: 'Bayern Munich', crestUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/1/1b/FC_Bayern_München_logo_(2017).svg'), primaryColor: '#DC052D' },
  { id: '5', name: 'Paris Saint-Germain', crestUrl: getProxyUrl('upload.wikimedia.org/wikipedia/en/a/a7/Paris_Saint-Germain_F.C..svg'), primaryColor: '#004171' },
  { id: '6', name: 'Flamengo', crestUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/9/93/Flamengo-RJ_(BRA).png'), primaryColor: '#C3281E' },
];

export const INITIAL_OPPONENTS: OpponentTeam[] = [
  // Minas Gerais (MG) - Using verified Wikimedia Commons URLs
  { id: 'mg-1', name: 'América Mineiro', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/a/ac/América_Mineiro_logo.png') },
  { id: 'mg-2', name: 'Atlético Mineiro', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/2/27/Clube_Atlético_Mineiro_logo.svg') },
  { id: 'mg-3', name: 'Cruzeiro', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/b/bc/Cruzeiro_Esporte_Clube_(logo).svg') },
  { id: 'mg-4', name: 'Villa Nova', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/1/1a/Villa_Nova_AC_logo.png') },
  { id: 'mg-5', name: 'Caldense', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/f/f7/Associação_Atlética_Caldense.png') },
  { id: 'mg-6', name: 'Tombense', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/b/b3/Tombense_Futebol_Clube.png') },
  { id: 'mg-7', name: 'Pouso Alegre', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/5/52/Pouso_Alegre_Futebol_Clube.png') },
  { id: 'mg-8', name: 'Athletic Club', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/2/2f/Athletic_Club_(Minas_Gerais)_logo.png') },
  { id: 'mg-9', name: 'Democrata GV', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/f/f6/Esporte_Clube_Democrata_logo.png') },
  { id: 'mg-10', name: 'Ipatinga', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/d/d4/Ipatinga_Futebol_Clube.png') },
  { id: 'mg-11', name: 'Patrocinense', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/8/82/Clube_Atlético_Patrocinense.png') },
  { id: 'mg-12', name: 'Democrata SL', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/thumb/1/12/Democrata_Futebol_Clube.svg/600px-Democrata_Futebol_Clube.svg.png') },
  { id: 'mg-13', name: 'Betim Futebol', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/8/8a/Betim_Futebol.png') },
  { id: 'mg-14', name: 'Uberlândia', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/a/a2/Uberlândia_Esporte_Clube.png') },
  { id: 'mg-15', name: 'Itabirito', state: 'MG', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/3/30/Itabirito_Futebol_Clube.png') },
  
  // RJ
  { id: 'rj-1', name: 'Flamengo', state: 'RJ', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/9/93/Flamengo-RJ_(BRA).png') },
  { id: 'rj-2', name: 'Vasco da Gama', state: 'RJ', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/6/67/Club_de_Regatas_Vasco_da_Gama_-_2021.svg') },
  { id: 'rj-3', name: 'Fluminense', state: 'RJ', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/a/ad/Fluminense_FC_escudo.png') },
  { id: 'rj-4', name: 'Botafogo', state: 'RJ', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/c/cb/Botafogo_de_Futebol_e_Regatas_logo.svg') },

  // SP
  { id: 'sp-1', name: 'Palmeiras', state: 'SP', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/1/10/Palmeiras_logo.svg') },
  { id: 'sp-2', name: 'São Paulo', state: 'SP', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/6/6f/Brasao_do_Sao_Paulo_Futebol_Clube.svg') },
  { id: 'sp-3', name: 'Corinthians', state: 'SP', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/5/5a/Sport_Club_Corinthians_Paulista_crest.svg') },
  { id: 'sp-4', name: 'Santos', state: 'SP', logoUrl: getProxyUrl('upload.wikimedia.org/wikipedia/commons/1/15/Santos_Logo.png') },
];

export const INITIAL_PROFILE: PlayerProfile = {
  name: 'Alex Silva',
  age: 24,
  height: 182,
  foot: Foot.Right,
  position: Position.AttackingMidfielder,
  teamId: '6',
  photoUrl: null,
  fullBodyPhotoUrl: null,
};

export const MOCK_STATS: MatchStats[] = [
  {
    id: '101',
    status: 'completed',
    type: 'match',
    date: '2023-02-15',
    opponent: 'Vasco da Gama',
    opponentLogo: getProxyUrl('upload.wikimedia.org/wikipedia/commons/6/67/Club_de_Regatas_Vasco_da_Gama_-_2021.svg'),
    championship: 'Campeonato Carioca',
    isHome: true,
    minutesPlayed: 90,
    isStarter: true,
    isCaptain: false,
    goals: 1,
    assists: 0,
    shotsOnTarget: 2,
    shotsOffTarget: 1,
    shotsBlocked: 0,
    bigChancesCreated: 1,
    bigChancesMissed: 0,
    passesCompleted: 45,
    keyPasses: 2,
    progressivePasses: 5,
    crosses: 3,
    longBalls: 2,
    dribblesCompleted: 3,
    dribblesLost: 1,
    touches: 65,
    tacklesWon: 3,
    interceptions: 2,
    duelsWon: 5,
    aerialsWon: 2,
    foulsCommitted: 1,
    foulsSuffered: 2,
    clearances: 1,
    clearanceOffLine: 0,
    lastManTackle: 0,
    saves: 0,
    penaltiesSaved: 0,
    goalsConceded: 0,
    cleanSheet: false,
    xG: 0.45,
    xA: 0.2,
    possessionLost: 8,
    errorLeadingToGoal: 0,
    rating: 8.5,
    teamScore: 2,
    opponentScore: 1,
    result: 'win'
  },
];

const BASE_WEIGHTS: StatsWeights = {
    // Offensive
    goal: 5,
    assist: 3,
    shotOnTarget: 0.5,
    shotOffTarget: 0,
    shotBlocked: 0.1,
    bigChanceCreated: 1.5,
    bigChanceMissed: -1.0,
    pass: 0.05,
    keyPass: 0.5,
    progressivePass: 0.3,
    cross: 0.2,
    longBall: 0.2,
    dribbleCompleted: 0.5,
    dribbleLost: -0.2,
    touch: 0.01,
  
    // Defensive
    tackle: 1.0,
    interception: 1.0,
    duelWon: 0.5,
    aerial: 0.8,
    foulCommitted: -0.5,
    foulSuffered: 0.3,
    clearance: 0.5,
    clearanceOffLine: 3.0,
    lastManTackle: 2.0,
  
    // Goalkeeper
    saves: 1.5,
    penaltySaved: 5.0,
    goalsConceded: -2.0,
    cleanSheet: 4.0,
  
    // Advanced
    xG: 1.0, // Multiplier usually not used directly like this but as a bonus
    xA: 1.0,
    possessionLost: -0.1,
    errorLeadingToGoal: -3.0
};

// Default weights optimized for each position
export const DEFAULT_POSITION_WEIGHTS: PositionWeightsMap = {
    [Position.Goalkeeper]: { 
        ...BASE_WEIGHTS,
        goal: 10, assist: 6, pass: 0.1, longBall: 0.5, saves: 2.0, penaltySaved: 6.0, cleanSheet: 5.0, goalsConceded: -2.0, errorLeadingToGoal: -4.0 
    },
    [Position.RightBack]: { 
        ...BASE_WEIGHTS,
        tackle: 1.5, interception: 1.2, cross: 0.8, duelWon: 0.8, cleanSheet: 2.0 
    },
    [Position.CenterBack]: { 
        ...BASE_WEIGHTS,
        tackle: 1.8, interception: 1.5, clearance: 1.0, aerial: 1.2, cleanSheet: 3.0, errorLeadingToGoal: -3.0 
    },
    [Position.LeftBack]: { 
        ...BASE_WEIGHTS,
        tackle: 1.5, interception: 1.2, cross: 0.8, duelWon: 0.8, cleanSheet: 2.0 
    },
    [Position.DefensiveMidfielder]: { 
        ...BASE_WEIGHTS,
        tackle: 1.5, interception: 1.8, pass: 0.08, progressivePass: 0.5, duelWon: 1.0 
    },
    [Position.AttackingMidfielder]: { 
        ...BASE_WEIGHTS,
        goal: 4.0, assist: 3.0, keyPass: 1.0, bigChanceCreated: 2.0, dribbleCompleted: 0.8 
    },
    [Position.Winger]: { 
        ...BASE_WEIGHTS,
        goal: 4.0, assist: 3.0, cross: 1.0, dribbleCompleted: 1.0, keyPass: 0.8 
    },
    [Position.CenterForward]: { 
        ...BASE_WEIGHTS,
        goal: 5.0, assist: 2.5, shotOnTarget: 1.0, bigChanceMissed: -1.5, aerial: 1.0 
    },
};