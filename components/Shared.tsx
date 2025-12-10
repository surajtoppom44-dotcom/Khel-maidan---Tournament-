
import React from 'react';
import { Match, Team, MatchEvent } from '../types';
import { Clock, CircleDot, RefreshCw, Flag, StopCircle, PlayCircle, MapPin, Trophy, TrendingUp, Shield, Goal, X, Share2, Sparkles, Star } from 'lucide-react';

// --- Helper Functions ---
export const getTeamName = (id: string | null, teams: Team[]) => {
  if (!id) return 'TBD';
  return teams.find(t => t.id === id)?.name || 'Unknown';
};

// --- Components ---

interface MatchCardProps {
  match: Match;
  teams: Team[];
  onClick?: () => void;
  showDate?: boolean;
}

export const MatchCard: React.FC<MatchCardProps> = ({ match, teams, onClick, showDate = false }) => {
  const teamA = teams.find(t => t.id === match.teamAId);
  const teamB = teams.find(t => t.id === match.teamBId);

  return (
    <div 
      onClick={onClick}
      className={`relative bg-white border border-slate-100 rounded-2xl p-4 shadow-sm active:scale-[0.98] transition-all cursor-pointer overflow-hidden ${match.status === 'LIVE' ? 'ring-2 ring-emerald-400 shadow-emerald-100' : 'hover:shadow-md hover:border-slate-300'}`}
    >
      {match.status === 'LIVE' && (
        <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl animate-pulse flex items-center gap-1 z-10 shadow-sm">
          <CircleDot size={10} /> LIVE
        </div>
      )}
      
      {showDate && (
        <div className="text-xs text-slate-400 font-medium mb-4 flex items-center justify-between">
           <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md">
             <Clock size={12} className="text-slate-500" /> 
             <span>{new Date(match.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} • {match.time}</span>
           </div>
           <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
             {match.round > 100 ? `MD ${match.round - 100}` : `M#${match.matchNumber}`}
           </span>
        </div>
      )}

      <div className="flex justify-between items-center gap-2">
        {/* Team A */}
        <div className="flex flex-col items-center flex-1 min-w-0">
          <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center font-bold text-lg mb-2 shadow-sm border-2 ${teamA ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>
            {teamA ? teamA.name.charAt(0) : '?'}
          </div>
          <span className={`text-xs md:text-sm font-bold text-center leading-tight truncate w-full px-1 ${!teamA ? 'text-slate-400 italic' : 'text-slate-800'}`}>{teamA ? teamA.name : 'TBD'}</span>
          {teamA && <span className="text-[10px] text-slate-400 truncate max-w-full hidden md:block">{teamA.area}</span>}
        </div>

        {/* Score */}
        <div className="flex flex-col items-center shrink-0 w-28">
          <div className="flex items-center justify-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 min-w-[80px]">
            <span className={`text-2xl md:text-3xl font-black tracking-tighter ${match.status === 'LIVE' ? 'text-emerald-600' : 'text-slate-800'}`}>{match.scoreA}</span>
            <span className="text-slate-300 font-light text-xl">:</span>
            <span className={`text-2xl md:text-3xl font-black tracking-tighter ${match.status === 'LIVE' ? 'text-emerald-600' : 'text-slate-800'}`}>{match.scoreB}</span>
          </div>
          
          {/* Victory Type Indicators - VERY PROMINENT */}
          {match.status === 'COMPLETED' && (
            <div className="flex flex-col items-center mt-1">
               {match.winType === 'PENALTY' && (
                 <span className="text-[9px] font-black text-white bg-slate-800 px-2 py-0.5 rounded-full shadow-sm whitespace-nowrap mb-0.5">
                   Penalties ({match.penaltyScoreA || 0}-{match.penaltyScoreB || 0})
                 </span>
               )}
               {match.winType === 'TOSS' && (
                 <span className="text-[9px] font-black text-amber-800 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full shadow-sm whitespace-nowrap mb-0.5">
                   Won by Toss
                 </span>
               )}
               {(!match.winType || match.winType === 'REGULAR') && match.winnerId && match.winnerId !== 'DRAW' && (
                 <span className="text-[9px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full">
                   Full Time
                 </span>
               )}
            </div>
          )}

          <span className={`text-[10px] uppercase font-bold mt-1 px-2 py-0.5 rounded-full ${match.status === 'COMPLETED' ? 'text-slate-400' : match.status === 'LIVE' ? 'text-emerald-600' : 'text-slate-400'}`}>
            {match.status === 'SCHEDULED' ? 'Upcoming' : match.status === 'LIVE' ? 'Playing Now' : ''}
          </span>
        </div>

        {/* Team B */}
        <div className="flex flex-col items-center flex-1 min-w-0">
           <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center font-bold text-lg mb-2 shadow-sm border-2 ${teamB ? 'bg-rose-50 text-rose-600 border-rose-100' : 'bg-slate-50 text-slate-300 border-slate-100'}`}>
            {teamB ? teamB.name.charAt(0) : '?'}
          </div>
          <span className={`text-xs md:text-sm font-bold text-center leading-tight truncate w-full px-1 ${!teamB ? 'text-slate-400 italic' : 'text-slate-800'}`}>{teamB ? teamB.name : 'TBD'}</span>
          {teamB && <span className="text-[10px] text-slate-400 truncate max-w-full hidden md:block">{teamB.area}</span>}
        </div>
      </div>
    </div>
  );
};


interface FixtureBracketProps {
  matches: Match[];
  teams: Team[];
  onMatchClick: (m: Match) => void;
}

export const FixtureBracket: React.FC<FixtureBracketProps> = ({ matches, teams, onMatchClick }) => {
  // Group matches by round
  const rounds = matches.reduce((acc, match) => {
    if (!acc[match.round]) acc[match.round] = [];
    acc[match.round].push(match);
    return acc;
  }, {} as Record<number, Match[]>);

  const roundKeys = Object.keys(rounds).map(Number).sort((a, b) => a - b);

  return (
    <div className="overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
      <div className="flex gap-6 min-w-max">
        {roundKeys.map((round) => (
          <div key={round} className="flex flex-col justify-center gap-4 w-[280px]">
            <h3 className="text-center text-slate-400 text-[10px] font-black uppercase tracking-widest bg-slate-100 py-1 rounded-full mb-2 sticky left-0">
              {round === Math.max(...roundKeys) ? 'Finals' : 
               round === Math.max(...roundKeys) - 1 ? 'Semis' : 
               `Round ${round}`}
            </h3>
            {rounds[round].sort((a,b) => a.matchNumber - b.matchNumber).map((match) => (
              <div key={match.id} className="relative transform transition-transform hover:scale-[1.02]">
                <MatchCard match={match} teams={teams} onClick={() => onMatchClick(match)} />
                {/* Connector Lines (Visual Only - simplified) */}
                {round < Math.max(...roundKeys) && (
                   <div className="absolute top-1/2 -right-6 w-6 h-[2px] bg-slate-200 hidden md:block"></div>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const LeagueTable: React.FC<{ teams: Team[] }> = ({ teams }) => {
  // Sort by Points > Goal Difference > Goals For
  const sortedTeams = [...teams].sort((a, b) => {
    const ptsA = a.stats?.points || 0;
    const ptsB = b.stats?.points || 0;
    if (ptsA !== ptsB) return ptsB - ptsA;

    const gdA = (a.stats?.goalsFor || 0) - (a.stats?.goalsAgainst || 0);
    const gdB = (b.stats?.goalsFor || 0) - (b.stats?.goalsAgainst || 0);
    if (gdA !== gdB) return gdB - gdA;

    return (b.stats?.goalsFor || 0) - (a.stats?.goalsFor || 0);
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-100">
            <tr>
              <th className="px-4 py-3">Pos</th>
              <th className="px-4 py-3">Team</th>
              <th className="px-2 py-3 text-center" title="Played">P</th>
              <th className="px-2 py-3 text-center hidden md:table-cell" title="Won">W</th>
              <th className="px-2 py-3 text-center hidden md:table-cell" title="Drawn">D</th>
              <th className="px-2 py-3 text-center hidden md:table-cell" title="Lost">L</th>
              <th className="px-2 py-3 text-center" title="Goal Difference">GD</th>
              <th className="px-4 py-3 text-center bg-slate-100 text-slate-800">Pts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {sortedTeams.map((team, index) => {
              const stats = team.stats || { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 };
              const gd = stats.goalsFor - stats.goalsAgainst;
              return (
                <tr key={team.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-bold text-slate-400">
                    <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs ${index === 0 ? 'bg-emerald-100 text-emerald-700' : index < 4 ? 'bg-blue-50 text-blue-600' : ''}`}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-800">
                    <div className="flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-[10px] border border-slate-200">
                         {team.name.charAt(0)}
                       </div>
                       <span className="truncate max-w-[120px] md:max-w-none">{team.name}</span>
                    </div>
                  </td>
                  <td className="px-2 py-3 text-center text-slate-600">{stats.played}</td>
                  <td className="px-2 py-3 text-center hidden md:table-cell text-slate-400">{stats.won}</td>
                  <td className="px-2 py-3 text-center hidden md:table-cell text-slate-400">{stats.drawn}</td>
                  <td className="px-2 py-3 text-center hidden md:table-cell text-slate-400">{stats.lost}</td>
                  <td className={`px-2 py-3 text-center font-medium ${gd > 0 ? 'text-emerald-600' : gd < 0 ? 'text-red-500' : 'text-slate-400'}`}>
                    {gd > 0 ? `+${gd}` : gd}
                  </td>
                  <td className="px-4 py-3 text-center font-black text-slate-800 bg-slate-50/50">{stats.points}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const EventBadge: React.FC<{ type: MatchEvent['type'] }> = ({ type }) => {
  switch (type) {
    case 'GOAL': 
      return <span className="bg-emerald-100 text-emerald-800 text-[10px] uppercase px-2 py-0.5 rounded shadow-sm font-bold flex items-center gap-1 border border-emerald-200">⚽ Goal</span>;
    case 'YELLOW_CARD': 
      return <span className="bg-yellow-100 text-yellow-800 text-[10px] uppercase px-2 py-0.5 rounded shadow-sm font-bold flex items-center gap-1 border border-yellow-200">🟨 Card</span>;
    case 'RED_CARD': 
      return <span className="bg-red-100 text-red-800 text-[10px] uppercase px-2 py-0.5 rounded shadow-sm font-bold flex items-center gap-1 border border-red-200">🟥 Red</span>;
    case 'SUBSTITUTION': 
      return <span className="bg-blue-100 text-blue-800 text-[10px] uppercase px-2 py-0.5 rounded shadow-sm font-bold flex items-center gap-1 border border-blue-200"><RefreshCw size={10} /> Sub</span>;
    case 'START':
      return <span className="bg-slate-800 text-white text-[10px] uppercase px-2 py-0.5 rounded shadow-sm font-bold flex items-center gap-1"><PlayCircle size={10} /> Start</span>;
    case 'HALF_TIME':
      return <span className="bg-slate-200 text-slate-700 text-[10px] uppercase px-2 py-0.5 rounded shadow-sm font-bold flex items-center gap-1 border border-slate-300"><Flag size={10} /> HT</span>;
    case 'FULL_TIME':
      return <span className="bg-slate-900 text-white text-[10px] uppercase px-2 py-0.5 rounded shadow-sm font-bold flex items-center gap-1"><StopCircle size={10} /> FT</span>;
    default: 
      return <span className="bg-slate-100 text-slate-800 text-[10px] uppercase px-2 py-0.5 rounded shadow-sm font-bold border border-slate-200">{type}</span>;
  }
};

export const MatchDetailModal: React.FC<{ match: Match, teams: Team[], onClose: () => void }> = ({ match, teams, onClose }) => {
  const teamA = teams.find(t => t.id === match.teamAId);
  const teamB = teams.find(t => t.id === match.teamBId);
  const winner = teams.find(t => t.id === match.winnerId);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
       <div className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
          {/* Header Image / Gradient */}
          <div className="shrink-0 h-36 bg-gradient-to-br from-slate-900 to-slate-800 relative flex items-center justify-center overflow-hidden">
             {/* Decorative Elements */}
             <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
             
             {/* Winner Celebration */}
             {match.status === 'COMPLETED' && winner && (
               <div className="text-center animate-in zoom-in slide-in-from-bottom-4 duration-700 z-10 flex flex-col items-center">
                  <div className="flex items-center gap-2 text-amber-400 font-black text-xs tracking-[0.2em] uppercase mb-1 bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm border border-amber-500/30">
                    <Trophy size={12} className="text-amber-400" />
                    Winner
                  </div>
                  <h2 className="text-3xl font-black text-white drop-shadow-xl tracking-tight">{winner.name}</h2>
                  
                  {match.winType === 'PENALTY' && (
                    <div className="mt-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold text-white border border-white/20">
                      Won on Penalties ({match.penaltyScoreA}-{match.penaltyScoreB})
                    </div>
                  )}
                  {match.winType === 'TOSS' && (
                    <div className="mt-2 bg-amber-500/20 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-bold text-amber-200 border border-amber-500/30">
                      Won by Toss
                    </div>
                  )}
               </div>
             )}
             
             {/* Close & Share */}
             <button onClick={onClose} className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full backdrop-blur-md transition-colors z-20">
               <X size={20} />
             </button>
          </div>

          <div className="flex-1 overflow-y-auto bg-white relative">
             <div className="p-6 -mt-6 bg-white rounded-t-3xl relative z-10 min-h-full">
               
               {/* Scoreboard */}
               <div className="flex justify-between items-center mb-6 bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-slate-100 p-4">
                  {/* Team A */}
                  <div className={`flex flex-col items-center flex-1 transition-all ${match.winnerId === match.teamAId ? 'scale-105 opacity-100' : match.winnerId ? 'opacity-60 grayscale-[0.5]' : 'opacity-100'}`}>
                     <div className="w-16 h-16 rounded-full bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center text-xl font-bold text-indigo-700 mb-2 shadow-sm">
                       {teamA ? teamA.name.charAt(0) : '?'}
                     </div>
                     <span className="text-xs font-black text-slate-800 text-center leading-tight">{teamA?.name || 'TBD'}</span>
                  </div>

                  {/* Score */}
                  <div className="flex flex-col items-center px-4">
                    <div className="text-4xl font-black text-slate-800 tracking-tighter flex items-center gap-1">
                      <span>{match.scoreA}</span>
                      <span className="text-slate-300 text-2xl">:</span>
                      <span>{match.scoreB}</span>
                    </div>
                    <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase mt-1 ${match.status === 'LIVE' ? 'bg-emerald-100 text-emerald-600 animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
                      {match.status}
                    </div>
                  </div>

                  {/* Team B */}
                  <div className={`flex flex-col items-center flex-1 transition-all ${match.winnerId === match.teamBId ? 'scale-105 opacity-100' : match.winnerId ? 'opacity-60 grayscale-[0.5]' : 'opacity-100'}`}>
                     <div className="w-16 h-16 rounded-full bg-rose-50 border-2 border-rose-100 flex items-center justify-center text-xl font-bold text-rose-700 mb-2 shadow-sm">
                       {teamB ? teamB.name.charAt(0) : '?'}
                     </div>
                     <span className="text-xs font-black text-slate-800 text-center leading-tight">{teamB?.name || 'TBD'}</span>
                  </div>
               </div>

               {/* Man of the Match Badge */}
               {match.manOfTheMatch && (
                  <div className="flex items-center justify-center gap-2 mb-6 bg-amber-50 border border-amber-100 py-2 rounded-xl">
                    <Star size={16} className="text-amber-500 fill-current" />
                    <span className="text-xs font-bold text-amber-800 uppercase">Man of the Match:</span>
                    <span className="text-sm font-black text-slate-800">{match.manOfTheMatch}</span>
                  </div>
               )}

               {/* AI Commentary */}
               {match.aiAnalysis && (
                 <div className="mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 p-4 rounded-2xl border border-indigo-100 relative overflow-hidden">
                    <Sparkles className="absolute top-2 right-2 text-indigo-200" size={40} />
                    <h4 className="text-xs font-bold text-indigo-800 uppercase mb-2 flex items-center gap-1 relative z-10"><Sparkles size={12}/> Match Report</h4>
                    <p className="text-sm text-indigo-900 leading-relaxed italic relative z-10">
                      "{match.aiAnalysis}"
                    </p>
                 </div>
               )}

               {/* Events Timeline */}
               <div>
                 <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">Match Events</h3>
                 <div className="relative pl-4 space-y-6 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                    {match.events.length === 0 ? (
                      <div className="text-sm text-slate-400 italic pl-4">No events recorded.</div>
                    ) : (
                      match.events.sort((a,b) => b.minute - a.minute).map((event) => (
                        <div key={event.id} className="relative pl-6">
                           <div className="absolute left-[-5px] top-1 w-3 h-3 rounded-full bg-slate-300 border-2 border-white ring-1 ring-slate-100"></div>
                           <div className="flex items-start justify-between">
                              <div>
                                <div className="flex items-center gap-2 mb-0.5">
                                   <span className="font-black text-slate-400 text-xs">{event.minute}'</span>
                                   <EventBadge type={event.type} />
                                </div>
                                <div className="text-sm font-bold text-slate-700">{event.player || 'System Event'}</div>
                                {event.teamId && <div className="text-xs text-slate-400">{getTeamName(event.teamId, teams)}</div>}
                              </div>
                           </div>
                        </div>
                      ))
                    )}
                 </div>
               </div>

             </div>
          </div>
       </div>
    </div>
  )
};
