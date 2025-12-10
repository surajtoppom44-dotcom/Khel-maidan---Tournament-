
import React, { useState } from 'react';
import { Tournament, Match, Team } from '../types';
import { MatchCard, FixtureBracket, LeagueTable } from './Shared';
import { Trophy, Flame, Calendar, MapPin, Users, Vote, Table, Medal, Target, Shield, Star } from 'lucide-react';
import { predictMatchOutcome } from '../services/geminiService';

interface FanZoneProps {
  tournament: Tournament;
  onMatchClick: (m: Match) => void;
}

export const FanZone: React.FC<FanZoneProps> = ({ tournament, onMatchClick }) => {
  const [attendance, setAttendance] = useState(1240);
  const [hasVoted, setHasVoted] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [predicting, setPredicting] = useState(false);

  // Filter today's matches (mock logic: assuming tournament dates cover today)
  const todaysMatches = tournament.matches.filter(m => m.status === 'LIVE' || m.status === 'SCHEDULED').slice(0, 3);
  const liveMatch = tournament.matches.find(m => m.status === 'LIVE');

  const handlePredict = async () => {
    if (!liveMatch) return;
    const teamA = tournament.teams.find(t => t.id === liveMatch.teamAId);
    const teamB = tournament.teams.find(t => t.id === liveMatch.teamBId);
    if (!teamA || !teamB) return;

    setPredicting(true);
    const result = await predictMatchOutcome(teamA, teamB);
    setPrediction(result);
    setPredicting(false);
  };

  return (
    <div className="space-y-4 md:space-y-6 pb-20">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-800 text-white p-5 md:p-6 rounded-3xl shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-emerald-100 mb-1 text-sm font-medium">
            <Trophy size={16} />
            <span>Official Tournament</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold mb-2">{tournament.name}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-emerald-50">
            <div className="flex items-center gap-1"><MapPin size={14}/> {tournament.place}</div>
            <div className="flex items-center gap-1"><Calendar size={14}/> {new Date(tournament.startDate).toLocaleDateString()}</div>
          </div>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10">
          <Trophy size={180} />
        </div>
      </div>

      {/* Tournament Awards Hall of Fame (Visible if awards announced) */}
      {tournament.awardWinners && Object.keys(tournament.awardWinners).length > 0 && (
        <section className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-100 shadow-sm">
           <div className="flex items-center justify-center gap-2 mb-4">
              <Star className="text-amber-500 fill-amber-500" />
              <h2 className="text-lg font-black text-amber-900 uppercase tracking-widest">Tournament Hall of Fame</h2>
              <Star className="text-amber-500 fill-amber-500" />
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {tournament.awardWinners.manOfSeries && (
                <div className="bg-white p-4 rounded-xl border border-amber-200 text-center shadow-sm">
                   <div className="flex justify-center mb-2"><Medal size={28} className="text-amber-500" /></div>
                   <div className="text-[10px] font-bold text-amber-700 uppercase mb-1">Man of the Series</div>
                   <div className="font-black text-slate-800 text-lg">{tournament.awardWinners.manOfSeries}</div>
                   {tournament.prizes.manOfSeries && <div className="text-xs text-slate-500 mt-1">{tournament.prizes.manOfSeries}</div>}
                </div>
              )}
              {tournament.awardWinners.highestScorer && (
                <div className="bg-white p-4 rounded-xl border border-amber-200 text-center shadow-sm">
                   <div className="flex justify-center mb-2"><Target size={28} className="text-blue-500" /></div>
                   <div className="text-[10px] font-bold text-blue-700 uppercase mb-1">Golden Boot</div>
                   <div className="font-black text-slate-800 text-lg">{tournament.awardWinners.highestScorer}</div>
                   {tournament.prizes.highestScorer && <div className="text-xs text-slate-500 mt-1">{tournament.prizes.highestScorer}</div>}
                </div>
              )}
              {tournament.awardWinners.bestGoalkeeper && (
                <div className="bg-white p-4 rounded-xl border border-amber-200 text-center shadow-sm">
                   <div className="flex justify-center mb-2"><Shield size={28} className="text-emerald-500" /></div>
                   <div className="text-[10px] font-bold text-emerald-700 uppercase mb-1">Golden Glove</div>
                   <div className="font-black text-slate-800 text-lg">{tournament.awardWinners.bestGoalkeeper}</div>
                   {tournament.prizes.bestGoalkeeper && <div className="text-xs text-slate-500 mt-1">{tournament.prizes.bestGoalkeeper}</div>}
                </div>
              )}
           </div>
        </section>
      )}

      {/* Featured / Today's Matches */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Flame className="text-orange-500" /> Match Day
          </h2>
          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">Live Updates</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {todaysMatches.length > 0 ? (
            todaysMatches.map(m => (
              <MatchCard key={m.id} match={m} teams={tournament.teams} onClick={() => onMatchClick(m)} showDate />
            ))
          ) : (
            <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300 col-span-full">
              No matches scheduled for today.
            </div>
          )}
        </div>
      </section>

      {/* Live AI Prediction */}
      {liveMatch && (
        <section className="bg-indigo-50 border border-indigo-100 p-4 rounded-xl">
           <div className="flex justify-between items-start mb-2">
             <h3 className="text-indigo-900 font-bold flex items-center gap-2">
               <Vote size={18} /> AI Prophet
             </h3>
           </div>
           
           {!prediction ? (
             <button 
              onClick={handlePredict}
              disabled={predicting}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 md:py-2 rounded-lg text-sm font-medium transition-colors"
             >
               {predicting ? "Consulting the Football Gods..." : "Ask AI Who Will Win?"}
             </button>
           ) : (
             <div className="bg-white p-3 rounded-lg border border-indigo-100 text-indigo-800 text-sm italic">
               "{prediction}"
             </div>
           )}
        </section>
      )}

      {/* Polls & Engagement */}
      <section className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => setAttendance(p => p + 1)}
          className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col items-center justify-center gap-2 active:scale-95 transition-transform"
        >
          <Users className="text-blue-500" size={24} />
          <span className="text-2xl font-bold text-slate-800">{attendance}</span>
          <span className="text-xs text-slate-500">Fans Attending</span>
        </button>
        <button 
          onClick={() => setHasVoted(true)}
          disabled={hasVoted}
          className={`p-4 rounded-xl shadow-sm border flex flex-col items-center justify-center gap-2 transition-all ${hasVoted ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200 active:scale-95'}`}
        >
          <Vote className={hasVoted ? "text-emerald-500" : "text-purple-500"} size={24} />
          <span className="text-2xl font-bold text-slate-800">{hasVoted ? "Voted!" : "Vote Now"}</span>
          <span className="text-xs text-slate-500">Who will win?</span>
        </button>
      </section>

      {/* Bracket / Standings */}
      <section>
         <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
           {tournament.type === 'LEAGUE' ? <Table size={20} className="text-slate-500"/> : <Trophy size={20} className="text-slate-500"/>}
           {tournament.type === 'LEAGUE' ? 'League Table & Fixtures' : 'Tournament Tree'}
         </h2>
         
         {tournament.type === 'LEAGUE' ? (
           <div className="space-y-6">
             <LeagueTable teams={tournament.teams} />
             <div className="space-y-4">
               <h3 className="font-bold text-slate-600">All Matches</h3>
               <div className="grid md:grid-cols-2 gap-4">
                 {tournament.matches.map(m => (
                    <MatchCard key={m.id} match={m} teams={tournament.teams} onClick={() => onMatchClick(m)} showDate />
                 ))}
               </div>
             </div>
           </div>
         ) : (
           <FixtureBracket matches={tournament.matches} teams={tournament.teams} onMatchClick={onMatchClick} />
         )}
      </section>
    </div>
  );
};
