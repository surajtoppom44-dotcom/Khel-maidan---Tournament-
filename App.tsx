import React, { useState, useEffect } from 'react';
import { Tournament, Team, Match, AppView } from './types';
import { CreateTournamentForm, MatchManager, TeamEditor, TournamentList, OrganizerDashboard } from './components/Organizer';
import { FanZone } from './components/FanZone';
import { MatchCard, MatchDetailModal } from './components/Shared';
import { LayoutGrid, Trophy, Home, Settings, LogOut, Edit2, ChevronLeft, MapPin, Share2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

// --- Helper: Time Scheduling ---
// Schedules matches starting from the provided Start Date/Time.
// If matches run past 6 PM (18:00), they roll over to 8 AM the next day.
const scheduleMatches = (matches: Match[], startDateStr: string): Match[] => {
  let currentDate = new Date(startDateStr);
  
  // NOTE: We do NOT strictly reset to 8 AM here for the first match. 
  // We respect the user's chosen start time for the very first game.

  return matches.map(match => {
    // If it's a TBD match (later rounds in knockout), don't set fixed date yet or keep it loose
    // But for initial generation, we schedule everything.
    
    // Check if time is past 18:00 (6 PM), if so move to next day 8 AM
    if (currentDate.getHours() >= 18) {
      currentDate.setDate(currentDate.getDate() + 1);
      currentDate.setHours(8, 0, 0, 0);
    }

    const scheduledTime = currentDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const scheduledDate = currentDate.toISOString();

    // Increment 1.5 hours (90 mins) for next match
    currentDate.setMinutes(currentDate.getMinutes() + 90);

    return {
      ...match,
      date: scheduledDate,
      time: scheduledTime
    };
  });
};

// --- Mock Data Generators ---
const generateEmptyTeams = (count: number): Team[] => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `team-${i+1}`,
    name: `Team ${i+1}`, // Placeholders until organizer edits
    coach: '',
    captain: '',
    area: '',
    contact: '',
    stats: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
  }));
};

const generateFixtures = (teams: Team[], type: Tournament['type'], startDate: string): Match[] => {
  const matches: Match[] = [];
  
  if (type === 'LEAGUE') {
    // Round Robin Algorithm (Polygon Method)
    const n = teams.length;
    const isOdd = n % 2 !== 0;
    const workingTeams = isOdd ? [...teams, { id: 'BYE' }] as any[] : [...teams];
    const totalRounds = workingTeams.length - 1;
    const matchesPerRound = workingTeams.length / 2;

    for (let round = 0; round < totalRounds; round++) {
      for (let matchIdx = 0; matchIdx < matchesPerRound; matchIdx++) {
        const home = workingTeams[matchIdx];
        const away = workingTeams[workingTeams.length - 1 - matchIdx];

        if (home.id !== 'BYE' && away.id !== 'BYE') {
          matches.push({
            id: uuidv4(),
            round: round + 1, // Using round as "Match Day"
            matchNumber: matches.length + 1,
            teamAId: home.id,
            teamBId: away.id,
            scoreA: 0,
            scoreB: 0,
            status: 'SCHEDULED',
            date: startDate, // Will be fixed by scheduler
            time: '10:00 AM', // Will be fixed by scheduler
            events: [],
            winnerId: null
          });
        }
      }
      // Rotate teams (keep first fixed, rotate others)
      workingTeams.splice(1, 0, workingTeams.pop());
    }
  } else {
    // KNOCKOUT Logic
    const teamCount = teams.length;
    let round = 1;
    
    // Create first round matches
    // Note: This assumes power of 2 for simplicity as requested, 
    // but a robust system would handle byes here.
    for (let i = 0; i < teamCount / 2; i++) {
      matches.push({
        id: uuidv4(),
        round: round,
        matchNumber: i + 1,
        teamAId: teams[i * 2].id,
        teamBId: teams[i * 2 + 1].id,
        scoreA: 0,
        scoreB: 0,
        status: 'SCHEDULED',
        date: startDate,
        time: '10:00 AM',
        events: [],
        winnerId: null
      });
    }

    // Create subsequent empty slots
    let remainingMatches = teamCount / 4;
    while (remainingMatches >= 1) {
      round++;
      for (let i = 0; i < remainingMatches; i++) {
         matches.push({
          id: uuidv4(),
          round: round,
          matchNumber: matches.length + 1,
          teamAId: null, // Winner of prev round
          teamBId: null,
          scoreA: 0,
          scoreB: 0,
          status: 'SCHEDULED',
          date: startDate,
          time: 'TBD',
          events: [],
          winnerId: null
        });
      }
      remainingMatches /= 2;
    }
  }

  // Apply scheduling to all generated matches
  return scheduleMatches(matches, startDate);
};

// --- Mock Initial Data ---
const MOCK_TOURNAMENT: Tournament = {
  id: 't1',
  name: 'Chandil Monsoon Cup 2025',
  place: 'Kamarbasa Ground',
  type: '8',
  startDate: new Date().toISOString(),
  endDate: new Date().toISOString(),
  entryFee: '4500',
  teamLimit: 8,
  prizes: { first: '50000', second: '25000', third: '10000', manOfSeries: 'Cycle', highestScorer: 'Boot', bestGoalkeeper: 'Gloves' },
  teams: [
    { id: 'tm1', name: 'Jamshedpur FC', area: 'Jamshedpur', captain: 'Rohan', coach: 'Singh', contact: '', stats: {played: 1, won: 0, drawn: 1, lost: 0, goalsFor: 2, goalsAgainst: 2, points: 1} },
    { id: 'tm2', name: 'Ranchi Rhinos', area: 'Ranchi', captain: 'Amit', coach: 'Das', contact: '', stats: {played: 1, won: 0, drawn: 1, lost: 0, goalsFor: 2, goalsAgainst: 2, points: 1} },
    { id: 'tm3', name: 'Chaibasa Arrows', area: 'Chaibasa', captain: 'Soren', coach: 'Munda', contact: '', stats: {played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0} },
    { id: 'tm4', name: 'Bokaro Steel', area: 'Bokaro', captain: 'Kumar', coach: 'Yadav', contact: '', stats: {played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0} },
    { id: 'tm5', name: 'Dhanbad Dynamos', area: 'Dhanbad', captain: 'Ali', coach: 'Khan', contact: '', stats: {played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0} },
    { id: 'tm6', name: 'Giridih Green', area: 'Giridih', captain: 'Mahto', coach: 'Verma', contact: '', stats: {played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0} },
    { id: 'tm7', name: 'Hazaribagh Heroes', area: 'Hazaribagh', captain: 'Tudu', coach: 'Hembrom', contact: '', stats: {played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0} },
    { id: 'tm8', name: 'Dumka Daredevils', area: 'Dumka', captain: 'Besra', coach: 'Murmu', contact: '', stats: {played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0} },
  ],
  matches: [] // Filled in useEffect
};


export default function App() {
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [activeTournamentId, setActiveTournamentId] = useState<string | null>(null);
  
  const [isOrganizerMode, setIsOrganizerMode] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  
  // Organizer Edit State
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);

  // Fan View State
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);

  const activeTournament = tournaments.find(t => t.id === activeTournamentId) || null;

  // Initialize with mock data if empty
  useEffect(() => {
    if (tournaments.length === 0) {
      const initialMatches = generateFixtures(MOCK_TOURNAMENT.teams, '8', new Date().toISOString());
      // Simulate one live match
      if (initialMatches.length > 0) {
        initialMatches[0].status = 'LIVE';
        initialMatches[0].scoreA = 2;
        initialMatches[0].scoreB = 2;
        initialMatches[0].events = [{id: 'e1', type: 'GOAL', minute: 12, description: 'Goal by Team A'}];
      }
      
      const initialTournament = {
        ...MOCK_TOURNAMENT,
        matches: initialMatches
      };
      setTournaments([initialTournament]);
    }
  }, []);

  const handleCreateTournament = (data: Partial<Tournament>) => {
    const teamLimit = data.teamLimit || parseInt(data.type === 'LEAGUE' ? '8' : data.type || '8');
    const newTeams = generateEmptyTeams(teamLimit);
    const startDate = data.startDate || new Date().toISOString();
    
    // Use the explicitly provided endDate, or default to startDate if something goes wrong
    const endDate = data.endDate || startDate;
    
    const newMatches = generateFixtures(newTeams, data.type as any, startDate);
    
    const newTournament: Tournament = {
      id: uuidv4(),
      name: data.name!,
      place: data.place!,
      type: data.type as any,
      startDate: startDate,
      endDate: endDate,
      entryFee: data.entryFee || '0',
      teamLimit: teamLimit,
      prizes: data.prizes || {first: '', second: '', third: ''},
      teams: newTeams,
      matches: newMatches
    };
    setTournaments(prev => [...prev, newTournament]);
    setIsCreating(false);
    setActiveTournamentId(newTournament.id); // Auto-enter new tournament
  };

  const handleDeleteTournament = (id: string) => {
    if (confirm("Are you sure you want to delete this tournament? This cannot be undone.")) {
      setTournaments(prev => prev.filter(t => t.id !== id));
      if (activeTournamentId === id) setActiveTournamentId(null);
    }
  };

  const calculateTeamStats = (teams: Team[], matches: Match[]): Team[] => {
    const newTeams = teams.map(t => ({
      ...t,
      stats: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
    }));

    matches.forEach(m => {
      if (m.status === 'COMPLETED') {
        const teamA = newTeams.find(t => t.id === m.teamAId);
        const teamB = newTeams.find(t => t.id === m.teamBId);
        
        if (teamA) {
          teamA.stats!.played++;
          teamA.stats!.goalsFor += m.scoreA;
          teamA.stats!.goalsAgainst += m.scoreB;
        }
        if (teamB) {
          teamB.stats!.played++;
          teamB.stats!.goalsFor += m.scoreB;
          teamB.stats!.goalsAgainst += m.scoreA;
        }

        if (m.winnerId === 'DRAW') {
          if (teamA) { teamA.stats!.drawn++; teamA.stats!.points += 1; }
          if (teamB) { teamB.stats!.drawn++; teamB.stats!.points += 1; }
        } else if (m.winnerId) {
          if (teamA && m.winnerId === teamA.id) { teamA.stats!.won++; teamA.stats!.points += 3; }
          else if (teamA) { teamA.stats!.lost++; }

          if (teamB && m.winnerId === teamB.id) { teamB.stats!.won++; teamB.stats!.points += 3; }
          else if (teamB) { teamB.stats!.lost++; }
        }
      }
    });

    return newTeams;
  };

  const handleMatchUpdate = (updatedMatch: Match, tournamentAwards?: Tournament['awardWinners']) => {
    if (!activeTournament) return;
    
    let updatedMatches = activeTournament.matches.map(m => m.id === updatedMatch.id ? updatedMatch : m);

    // Automatic Progression Logic (Only for Knockout)
    if (activeTournament.type !== 'LEAGUE' && updatedMatch.status === 'COMPLETED' && updatedMatch.winnerId) {
      const currentRound = updatedMatch.round;
      const currentRoundMatches = updatedMatches
        .filter(m => m.round === currentRound)
        .sort((a, b) => a.matchNumber - b.matchNumber);
      const matchIndex = currentRoundMatches.findIndex(m => m.id === updatedMatch.id);
      
      if (matchIndex !== -1) {
        const nextRound = currentRound + 1;
        const nextRoundMatches = updatedMatches
          .filter(m => m.round === nextRound)
          .sort((a, b) => a.matchNumber - b.matchNumber);
        const targetMatchIndex = Math.floor(matchIndex / 2);
        
        if (nextRoundMatches[targetMatchIndex]) {
          const targetMatch = nextRoundMatches[targetMatchIndex];
          const isTeamA = matchIndex % 2 === 0;
          const newTargetMatch = {
            ...targetMatch,
            [isTeamA ? 'teamAId' : 'teamBId']: updatedMatch.winnerId
          };
          updatedMatches = updatedMatches.map(m => m.id === newTargetMatch.id ? newTargetMatch : m);
        }
      }
    }

    // Update Standings for all types (useful for Leagues)
    const updatedTeams = calculateTeamStats(activeTournament.teams, updatedMatches);

    // Check for Tournament Awards update
    const updatedTournament = {
       ...activeTournament,
       matches: updatedMatches,
       teams: updatedTeams,
       awardWinners: tournamentAwards ? { ...activeTournament.awardWinners, ...tournamentAwards } : activeTournament.awardWinners
    };

    setTournaments(prev => prev.map(t => 
      t.id === activeTournamentId ? updatedTournament : t
    ));
  };

  const handleTeamUpdate = (updatedTeam: Team) => {
    if (!activeTournament) return;
    const updatedTeams = activeTournament.teams.map(t => t.id === updatedTeam.id ? updatedTeam : t);
    
    setTournaments(prev => prev.map(t => 
      t.id === activeTournamentId ? { ...t, teams: updatedTeams } : t
    ));
    setEditingTeam(null);
  };

  const handleMatchClick = (m: Match) => {
    if (isOrganizerMode) {
      setEditingMatch(m);
    } else {
      setSelectedMatch(m); // For Fan View
    }
  };
  
  // Logic to determine if a match is the Final
  const isMatchFinal = (m: Match) => {
     if (!activeTournament) return false;
     // Simple logic: Is it the highest round?
     const maxRound = Math.max(...activeTournament.matches.map(match => match.round));
     return m.round === maxRound;
  };

  const handleShare = async () => {
    if (!activeTournament) return;
    const shareData = {
      title: activeTournament.name,
      text: `Check out the latest updates from ${activeTournament.name} on KhelMaidan!`,
      url: `https://khelmaidan.app/tournament/${activeTournament.id}`,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
        alert('Tournament link copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-24 md:pb-0">
      
      {/* --- Mobile Navigation --- */}
      <nav className="fixed bottom-0 left-0 w-full bg-white/90 backdrop-blur-lg border-t border-slate-200 flex justify-around py-2 z-40 md:hidden shadow-[0_-4px_10px_rgba(0,0,0,0.03)] safe-area-pb">
        <button 
          onClick={() => { setView(AppView.HOME); setIsOrganizerMode(false); setActiveTournamentId(null); setSelectedMatch(null); }}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${!isOrganizerMode ? 'text-emerald-600 bg-emerald-50/50' : 'text-slate-400'}`}
        >
          <Home size={22} className={!isOrganizerMode ? "fill-current" : ""} />
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button 
          onClick={() => { setView(AppView.ORGANIZER); setIsOrganizerMode(true); }}
          className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isOrganizerMode ? 'text-emerald-600 bg-emerald-50/50' : 'text-slate-400'}`}
        >
          <Settings size={22} className={isOrganizerMode ? "fill-current" : ""} />
          <span className="text-[10px] font-bold">Admin</span>
        </button>
      </nav>

      {/* --- Header --- */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-200 z-30 px-4 py-3 md:py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-2.5">
           <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-2 rounded-xl shadow-emerald-200 shadow-md">
             <Trophy size={20} />
           </div>
           <div>
             <h1 className="font-extrabold text-slate-800 text-lg leading-none tracking-tight">KhelMaidan</h1>
             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tournament Manager</p>
           </div>
        </div>
        
        <div className="flex items-center gap-3">
          {activeTournament && (
            <button 
              onClick={handleShare}
              className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all flex items-center gap-2"
              title="Share Tournament"
            >
              <Share2 size={20} />
              <span className="hidden sm:inline text-xs font-bold">Share</span>
            </button>
          )}

          {/* Desktop Nav */}
          <div className="hidden md:flex gap-3 bg-slate-100 p-1 rounded-full">
            <button onClick={() => { setView(AppView.HOME); setIsOrganizerMode(false); setActiveTournamentId(null); setSelectedMatch(null); }} className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${!isOrganizerMode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Fan Zone</button>
            <button onClick={() => { setView(AppView.ORGANIZER); setIsOrganizerMode(true); }} className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${isOrganizerMode ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Organizer</button>
          </div>
        </div>
      </header>

      {/* --- Main Content --- */}
      <main className="max-w-5xl mx-auto p-4 md:p-8">
        
        {/* Navigation Breadcrumb (Mobile/Desktop) */}
        {activeTournamentId && (
          <button 
            onClick={() => setActiveTournamentId(null)}
            className="mb-6 group flex items-center gap-2 text-sm font-bold text-slate-400 hover:text-emerald-600 transition-colors bg-white w-fit px-3 py-1.5 rounded-full border border-slate-100 shadow-sm"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
            Back to Tournaments
          </button>
        )}

        {/* View Router */}
        {isCreating && (
          <CreateTournamentForm onCreate={handleCreateTournament} onCancel={() => setIsCreating(false)} />
        )}

        {!isCreating && !activeTournamentId && (
           <TournamentList 
             tournaments={tournaments} 
             isOrganizer={isOrganizerMode} 
             onSelect={(t) => setActiveTournamentId(t.id)}
             onDelete={handleDeleteTournament}
             onCreateNew={() => setIsCreating(true)}
           />
        )}

        {activeTournament && !isOrganizerMode && (
          <FanZone tournament={activeTournament} onMatchClick={handleMatchClick} />
        )}

        {activeTournament && isOrganizerMode && (
          <OrganizerDashboard
            tournament={activeTournament}
            onSwitch={() => setActiveTournamentId(null)}
            onMatchClick={handleMatchClick}
            onEditTeam={setEditingTeam}
          />
        )}
      </main>

      {/* --- Modals --- */}
      {/* Organizer Match Editor */}
      {editingMatch && activeTournament && (
        <MatchManager 
          match={editingMatch} 
          teams={activeTournament.teams} 
          isFinal={isMatchFinal(editingMatch)}
          onUpdate={handleMatchUpdate} 
          onClose={() => setEditingMatch(null)} 
        />
      )}

      {/* Fan Match Detail View (Winner Post) */}
      {selectedMatch && activeTournament && !isOrganizerMode && (
        <MatchDetailModal 
          match={selectedMatch}
          teams={activeTournament.teams}
          onClose={() => setSelectedMatch(null)}
        />
      )}

      {editingTeam && (
        <TeamEditor 
          team={editingTeam}
          onSave={handleTeamUpdate}
          onCancel={() => setEditingTeam(null)}
        />
      )}
    </div>
  );
}
