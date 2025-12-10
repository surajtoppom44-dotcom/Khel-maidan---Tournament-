
export interface Team {
  id: string;
  name: string;
  coach: string;
  captain: string;
  area: string;
  contact: string;
  logo?: string;
  stats?: {
    played: number;
    won: number;
    drawn: number;
    lost: number;
    goalsFor: number;
    goalsAgainst: number;
    points: number;
  };
}

export interface MatchEvent {
  id: string;
  type: 'GOAL' | 'YELLOW_CARD' | 'RED_CARD' | 'SUBSTITUTION' | 'START' | 'HALF_TIME' | 'FULL_TIME';
  teamId?: string; // If applicable
  minute: number;
  player?: string;
  description?: string;
}

export interface Match {
  id: string;
  round: number; // 1 = Round of 16, 2 = Quarters, etc. OR Match Day for Leagues
  matchNumber: number; // For ordering
  teamAId: string | null;
  teamBId: string | null;
  scoreA: number;
  scoreB: number;
  status: 'SCHEDULED' | 'LIVE' | 'COMPLETED';
  date: string; // ISO String
  time: string;
  events: MatchEvent[];
  winnerId: string | null;
  winType?: 'REGULAR' | 'PENALTY' | 'TOSS'; // Method of victory
  penaltyScoreA?: number; // Score if winType is PENALTY
  penaltyScoreB?: number; // Score if winType is PENALTY
  aiAnalysis?: string; // Gemini generated content
  manOfTheMatch?: string; // Name of the player
}

export interface Tournament {
  id: string;
  name: string;
  place: string;
  type: '8' | '16' | '24' | '32' | 'LEAGUE' | 'CUSTOM';
  startDate: string;
  endDate: string;
  prizes: {
    first: string;
    second: string;
    third: string;
    fourth?: string;
    manOfSeries?: string;
    highestScorer?: string;
    bestGoalkeeper?: string;
    manOfTheMatch?: string; // Prize per match or generally
  };
  awardWinners?: {
    manOfSeries?: string;
    highestScorer?: string;
    bestGoalkeeper?: string;
  };
  entryFee: string;
  teamLimit: number;
  teams: Team[];
  matches: Match[]; // The fixture list
}

export enum AppView {
  HOME = 'HOME',
  ORGANIZER = 'ORGANIZER',
  TOURNAMENT_DETAIL = 'TOURNAMENT_DETAIL',
  MATCH_DETAIL = 'MATCH_DETAIL',
  TEAM_PROFILE = 'TEAM_PROFILE'
}
