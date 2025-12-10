
import React, { useState } from 'react';
import { Tournament, Team, Match, MatchEvent } from '../types';
import { Save, Trash2, Trophy, RefreshCw, Play, Square, Flag, Edit2, Sparkles, Calendar, Clock, ChevronDown, ChevronUp, Plus, MapPin, Users, ArrowLeft, X, LayoutGrid, StopCircle, Minus, List, User, Timer, Medal, Target, Shield, Star } from 'lucide-react';
import { generateMatchCommentary } from '../services/geminiService';
import { EventBadge, MatchCard } from './Shared';

// --- Tournament List Component ---

interface TournamentListProps {
  tournaments: Tournament[];
  isOrganizer: boolean;
  onSelect: (t: Tournament) => void;
  onDelete?: (id: string) => void;
  onCreateNew?: () => void;
}

export const TournamentList: React.FC<TournamentListProps> = ({ tournaments, isOrganizer, onSelect, onDelete, onCreateNew }) => {
  
  const getStatus = (t: Tournament) => {
    const now = new Date();
    // Normalize dates to comparable timestamps
    const start = new Date(t.startDate);
    const end = new Date(t.endDate);
    
    // Check if it's strictly in the future (Upcoming)
    if (now < start) {
      return { label: 'Upcoming', color: 'bg-blue-500 text-white shadow-blue-200' };
    }
    // Check if it's strictly in the past (Ended)
    if (now > end) {
      return { label: 'Ended', color: 'bg-slate-100 text-slate-500' };
    }
    // Otherwise it is Live
    return { label: 'Live', color: 'bg-emerald-500 text-white shadow-emerald-200 animate-pulse' };
  };

  return (
    <div className="space-y-5 pb-24 md:pb-10">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">
          {isOrganizer ? 'My Tournaments' : 'Live Events'}
        </h2>
        {isOrganizer && (
           <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-sm">{tournaments.length} Events</span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Create New Button (Organizer Only) */}
        {isOrganizer && onCreateNew && (
          <button 
            onClick={onCreateNew}
            className="flex flex-row md:flex-col items-center justify-center gap-4 p-5 min-h-[100px] md:min-h-[240px] border-2 border-dashed border-emerald-300 rounded-3xl bg-emerald-50/50 hover:bg-emerald-50 transition-all active:scale-[0.98] group"
          >
            <div className="w-10 h-10 md:w-16 md:h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm shrink-0">
              <Plus size={20} className="md:w-8 md:h-8" />
            </div>
            <div className="text-left md:text-center">
              <span className="block font-bold text-emerald-900 text-lg leading-tight">Create New Event</span>
              <span className="text-xs md:text-sm text-emerald-600 font-medium">Start a new tournament day</span>
            </div>
          </button>
        )}

        {/* Tournament Cards */}
        {tournaments.map(t => {
          const status = getStatus(t);
          return (
            <div 
              key={t.id} 
              onClick={() => onSelect(t)} 
              className="bg-white rounded-3xl p-5 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.08)] border border-slate-100 cursor-pointer active:scale-[0.98] transition-all relative group overflow-hidden"
            >
               {/* Decorative Background */}
               <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-slate-50 to-slate-100 rounded-bl-[100px] -z-0 opacity-50"></div>
               
               <div className="relative z-10">
                 <div className="flex justify-between items-start mb-3">
                   <div className={`text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider shadow-sm ${status.color}`}>
                     {status.label}
                   </div>
                   {isOrganizer && onDelete && (
                     <button 
                       onClick={(e) => { e.stopPropagation(); onDelete(t.id); }}
                       className="p-2 -mr-2 -mt-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                     >
                       <Trash2 size={18} />
                     </button>
                   )}
                 </div>

                 <h3 className="font-bold text-lg md:text-xl text-slate-800 mb-1 leading-snug truncate">{t.name}</h3>
                 <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium mb-5">
                   <Calendar size={12} className="text-slate-400" /> 
                   {new Date(t.startDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
                 </div>

                 <div className="flex gap-2">
                    <div className="flex-1 bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                      <span className="block text-slate-400 text-[10px] font-bold uppercase mb-0.5">Teams</span>
                      <span className="block font-bold text-slate-700">{t.teams.length}/{t.teamLimit}</span>
                    </div>
                    <div className="flex-1 bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                      <span className="block text-slate-400 text-[10px] font-bold uppercase mb-0.5">Format</span>
                      <span className="block font-bold text-slate-700">{t.type === 'LEAGUE' ? 'League' : 'Knockout'}</span>
                    </div>
                 </div>
               </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- Organizer Dashboard Component ---

interface OrganizerDashboardProps {
  tournament: Tournament;
  onSwitch: () => void;
  onMatchClick: (m: Match) => void;
  onEditTeam: (t: Team) => void;
}

export const OrganizerDashboard: React.FC<OrganizerDashboardProps> = ({ tournament, onSwitch, onMatchClick, onEditTeam }) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20 md:pb-0">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">Dashboard</h2>
          <div className="flex items-center gap-2 text-slate-500 mt-1">
             <MapPin size={14} />
             <span className="font-medium text-sm">{tournament.name}</span>
          </div>
        </div>
        <button 
          onClick={onSwitch} 
          className="self-start md:self-auto text-slate-600 text-xs font-bold bg-white border border-slate-200 px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors shadow-sm active:scale-95"
        >
          Switch Event
        </button>
      </div>

      {/* Stats Cards - Mobile Optimized Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
         {[
           { label: 'Total Teams', value: tournament.teams.length, color: 'text-slate-800' },
           { label: 'Matches', value: tournament.matches.length, color: 'text-slate-800' },
           { label: 'Entry Fee', value: `₹${tournament.entryFee}`, color: 'text-emerald-600' },
           { label: 'Format', value: tournament.type === 'LEAGUE' ? 'League' : 'Knockout', color: 'text-emerald-600' }
         ].map((stat, i) => (
           <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between h-24">
             <div className="text-slate-400 text-[10px] font-black uppercase tracking-wider">{stat.label}</div>
             <div className={`text-xl md:text-2xl font-black ${stat.color} truncate`}>{stat.value}</div>
           </div>
         ))}
      </div>

      {/* Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fixture Management */}
        <div className="lg:col-span-2 space-y-4">
           <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
              <LayoutGrid size={20} className="text-emerald-500"/>
              <h3>Fixtures</h3>
           </div>
           <div className="space-y-3">
             {tournament.matches.sort((a,b) => {
               // Sort by round/date then match number
               const dateA = new Date(a.date).getTime();
               const dateB = new Date(b.date).getTime();
               if (dateA !== dateB) return dateA - dateB;
               return a.matchNumber - b.matchNumber;
             }).map(m => (
               <MatchCard 
                 key={m.id} 
                 match={m} 
                 teams={tournament.teams} 
                 onClick={() => onMatchClick(m)} 
                 showDate={true}
               />
             ))}
           </div>
        </div>
        
        {/* Team Management */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
              <Trophy size={20} className="text-amber-500"/>
              <h3>Teams</h3>
           </div>
          <div className="bg-white rounded-3xl p-2 border border-slate-100 shadow-sm">
            <div className="max-h-[400px] overflow-y-auto scrollbar-hide space-y-1">
              {tournament.teams.map(t => (
                <div key={t.id} className="p-3 flex justify-between items-center group hover:bg-slate-50 rounded-2xl transition-colors cursor-pointer active:scale-[0.99]" onClick={() => onEditTeam(t)}>
                  <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-400 font-bold flex items-center justify-center text-sm shrink-0 border border-slate-200">
                       {t.name.charAt(0)}
                     </div>
                     <div className="min-w-0">
                        <div className="font-bold text-slate-700 text-sm truncate">{t.name}</div>
                        <div className="text-[10px] text-slate-400 font-medium uppercase truncate">{t.area || 'No Area'}</div>
                     </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 group-hover:text-emerald-600 group-hover:bg-emerald-50 transition-colors shrink-0">
                    <Edit2 size={14} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CreateTournamentProps {
  onCreate: (t: Partial<Tournament>) => void;
  onCancel: () => void;
}

export const CreateTournamentForm: React.FC<CreateTournamentProps> = ({ onCreate, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Tournament>>({
    name: '',
    place: '',
    type: '8',
    entryFee: '',
    teamLimit: 8,
    prizes: { first: '', second: '', third: '', manOfSeries: '', highestScorer: '', bestGoalkeeper: '', manOfTheMatch: '' }
  });

  // State for specific date and time inputs
  const [dates, setDates] = useState({
    startDate: new Date().toISOString().split('T')[0],
    startTime: '08:00',
    endDate: new Date().toISOString().split('T')[0],
    endTime: '18:00'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Combine Date and Time
    const start = new Date(`${dates.startDate}T${dates.startTime}`);
    const end = new Date(`${dates.endDate}T${dates.endTime}`);

    if (end < start) {
      alert("End date/time cannot be before start date/time.");
      return;
    }

    onCreate({
      ...formData,
      startDate: start.toISOString(),
      endDate: end.toISOString()
    });
  };

  const handleTypeChange = (type: string) => {
     let limit = 8;
     if (type === '16') limit = 16;
     if (type === '24') limit = 24;
     if (type === '32') limit = 32;
     setFormData({...formData, type: type as any, teamLimit: limit});
  };

  return (
    <div className="fixed inset-0 z-50 bg-white md:bg-black/50 md:flex md:items-center md:justify-center p-0 md:p-4 overflow-y-auto">
      <div className="w-full min-h-screen md:min-h-0 md:max-w-2xl bg-white md:rounded-3xl shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center gap-3 sticky top-0 bg-white/80 backdrop-blur-md z-10">
          <button onClick={onCancel} className="p-2 -ml-2 hover:bg-slate-100 rounded-full">
            <ArrowLeft size={20} className="text-slate-600"/>
          </button>
          <h2 className="text-lg font-bold text-slate-800">Create Tournament</h2>
        </div>

        <div className="p-6 overflow-y-auto">
          <form id="create-form" onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Tournament Name</label>
              <input 
                type="text" 
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none focus:bg-white transition-colors"
                placeholder="e.g. Chandil Football Cup 2025"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Venue</label>
                <div className="relative">
                  <input 
                    type="text" 
                    required
                    className="w-full pl-11 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none focus:bg-white transition-colors"
                    placeholder="Ground Name"
                    value={formData.place}
                    onChange={e => setFormData({...formData, place: e.target.value})}
                  />
                  <MapPin className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Format</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  value={formData.type}
                  onChange={e => handleTypeChange(e.target.value)}
                >
                  <optgroup label="Knockout">
                    <option value="8">8 Teams (Knockout)</option>
                    <option value="16">16 Teams (Knockout)</option>
                    <option value="24">24 Teams (Knockout)</option>
                    <option value="32">32 Teams (Knockout)</option>
                  </optgroup>
                  <optgroup label="League">
                    <option value="LEAGUE">League (Round Robin)</option>
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Date & Time Settings */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
               <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-1">
                 <Calendar size={12}/> Event Duration
               </h3>
               <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Start Date</label>
                  <input 
                    type="date" 
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    value={dates.startDate}
                    onChange={e => setDates({...dates, startDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Start Time</label>
                  <input 
                    type="time" 
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    value={dates.startTime}
                    onChange={e => setDates({...dates, startTime: e.target.value})}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">End Date</label>
                  <input 
                    type="date" 
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    value={dates.endDate}
                    onChange={e => setDates({...dates, endDate: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">End Time</label>
                  <input 
                    type="time" 
                    required
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    value={dates.endTime}
                    onChange={e => setDates({...dates, endTime: e.target.value})}
                  />
                </div>
              </div>
              <p className="text-[10px] text-slate-400 mt-2 italic">Suitable for same-day or multi-day tournaments.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Entry Fee</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  placeholder="₹ 4500"
                  value={formData.entryFee}
                  onChange={e => setFormData({...formData, entryFee: e.target.value})}
                />
              </div>
              {formData.type === 'LEAGUE' && (
               <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Team Limit</label>
                  <input 
                    type="number"
                    min="2"
                    max="20"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    value={formData.teamLimit}
                    onChange={e => setFormData({...formData, teamLimit: parseInt(e.target.value)})}
                  />
               </div>
              )}
            </div>

            <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
              <h3 className="text-sm font-bold text-amber-800 mb-4 flex items-center gap-2"><Trophy size={16}/> Prize Pool</h3>
              <div className="space-y-3">
                <input type="text" placeholder="1st Prize (Winner)" className="w-full p-3 border-none bg-white rounded-xl shadow-sm text-sm" onChange={e => setFormData({...formData, prizes: {...formData.prizes!, first: e.target.value}})} />
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="2nd Prize" className="p-3 border-none bg-white rounded-xl shadow-sm text-sm" onChange={e => setFormData({...formData, prizes: {...formData.prizes!, second: e.target.value}})} />
                  <input type="text" placeholder="3rd Prize" className="p-3 border-none bg-white rounded-xl shadow-sm text-sm" onChange={e => setFormData({...formData, prizes: {...formData.prizes!, third: e.target.value}})} />
                </div>
                
                <h4 className="text-xs font-bold text-amber-700 uppercase mt-4 mb-2">Individual Awards</h4>
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="Man of Series Prize" className="p-3 border-none bg-white rounded-xl shadow-sm text-sm" onChange={e => setFormData({...formData, prizes: {...formData.prizes!, manOfSeries: e.target.value}})} />
                  <input type="text" placeholder="Highest Scorer Prize" className="p-3 border-none bg-white rounded-xl shadow-sm text-sm" onChange={e => setFormData({...formData, prizes: {...formData.prizes!, highestScorer: e.target.value}})} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="Best GK Prize" className="p-3 border-none bg-white rounded-xl shadow-sm text-sm" onChange={e => setFormData({...formData, prizes: {...formData.prizes!, bestGoalkeeper: e.target.value}})} />
                  <input type="text" placeholder="MOTM Prize (Optional)" className="p-3 border-none bg-white rounded-xl shadow-sm text-sm" onChange={e => setFormData({...formData, prizes: {...formData.prizes!, manOfTheMatch: e.target.value}})} />
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="p-4 border-t border-slate-100 bg-white sticky bottom-0 z-10 pb-8 md:pb-4">
          <button type="submit" form="create-form" className="w-full py-4 bg-emerald-600 text-white font-bold text-lg rounded-2xl hover:bg-emerald-700 transition-all shadow-emerald-200 shadow-lg active:scale-[0.98]">
            Create Tournament
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Team Editor Component ---

interface TeamEditorProps {
  team: Team;
  onSave: (t: Team) => void;
  onCancel: () => void;
}

export const TeamEditor: React.FC<TeamEditorProps> = ({ team, onSave, onCancel }) => {
  const [data, setData] = useState<Team>(team);

  return (
    <div className="fixed inset-0 z-50 bg-white md:bg-black/50 md:flex md:items-center md:justify-center p-0 md:p-4 overflow-hidden">
      <div className="w-full h-full md:h-auto md:max-w-md bg-white md:rounded-3xl shadow-2xl flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-white/80 backdrop-blur-md">
           <button onClick={onCancel} className="p-2 -ml-2 hover:bg-slate-100 rounded-full"><ArrowLeft size={20} className="text-slate-600"/></button>
           <h3 className="font-bold text-lg text-slate-800">Edit Team</h3>
        </div>
        
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Team Name</label>
            <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition-colors" value={data.name} onChange={e => setData({...data, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Village / Area</label>
            <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition-colors" value={data.area} onChange={e => setData({...data, area: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Captain</label>
              <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition-colors" value={data.captain} onChange={e => setData({...data, captain: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Coach</label>
              <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition-colors" value={data.coach} onChange={e => setData({...data, coach: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Contact Number</label>
            <input type="text" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition-colors" value={data.contact} onChange={e => setData({...data, contact: e.target.value})} />
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-100 bg-white md:rounded-b-3xl safe-area-pb">
          <button onClick={() => onSave(data)} className="w-full py-3.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-lg shadow-emerald-200">Save Changes</button>
        </div>
      </div>
    </div>
  );
};

// --- Match Manager Component ---

interface MatchManagerProps {
  match: Match;
  teams: Team[];
  isFinal?: boolean;
  onUpdate: (updatedMatch: Match, tournamentAwards?: Tournament['awardWinners']) => void;
  onClose: () => void;
}

export const MatchManager: React.FC<MatchManagerProps> = ({ match, teams, isFinal, onUpdate, onClose }) => {
  const [localMatch, setLocalMatch] = useState<Match>(match);
  const [aiLoading, setAiLoading] = useState(false);
  const [showEditDetails, setShowEditDetails] = useState(false);
  
  // Tournament Awards State (Only for Final)
  const [awards, setAwards] = useState<Tournament['awardWinners']>({});

  // New State for Detailed Event Entry
  const [eventForm, setEventForm] = useState<{
    isOpen: boolean;
    type: MatchEvent['type'] | null;
    teamId: string | null;
    player: string;
    minute: string;
  }>({ isOpen: false, type: null, teamId: null, player: '', minute: '' });
  
  const teamA = teams.find(t => t.id === localMatch.teamAId);
  const teamB = teams.find(t => t.id === localMatch.teamBId);

  const updateScore = (team: 'A' | 'B', delta: number) => {
    setLocalMatch(prev => ({
      ...prev,
      [team === 'A' ? 'scoreA' : 'scoreB']: Math.max(0, prev[team === 'A' ? 'scoreA' : 'scoreB'] + delta)
    }));
  };

  const initiateEvent = (type: MatchEvent['type']) => {
    // If start/end game, no need for details usually
    if (type === 'START' || type === 'HALF_TIME' || type === 'FULL_TIME') {
       addEvent(type);
       return;
    }
    
    // For Goals, Cards, Subs - Open Form
    setEventForm({
      isOpen: true,
      type: type,
      teamId: localMatch.teamAId || null, // Default to Team A from LOCAL match (in case edited)
      player: '',
      minute: '' 
    });
  };

  const confirmEvent = () => {
    if (!eventForm.type) return;

    let description = '';
    if (eventForm.player) {
      if (eventForm.type === 'GOAL') description = `Goal by ${eventForm.player}`;
      if (eventForm.type === 'YELLOW_CARD') description = `Yellow Card: ${eventForm.player}`;
      if (eventForm.type === 'RED_CARD') description = `Red Card: ${eventForm.player}`;
      if (eventForm.type === 'SUBSTITUTION') description = `Sub: ${eventForm.player}`;
    }

    const minuteVal = eventForm.minute ? parseInt(eventForm.minute) : Math.floor(Math.random() * 90) + 1;

    addEvent(eventForm.type, description, eventForm.teamId || undefined, minuteVal, eventForm.player);
    
    // Auto Update Score for Goals
    if (eventForm.type === 'GOAL' && eventForm.teamId) {
       if (eventForm.teamId === localMatch.teamAId) updateScore('A', 1);
       if (eventForm.teamId === localMatch.teamBId) updateScore('B', 1);
    }

    setEventForm({ ...eventForm, isOpen: false });
  };

  const addEvent = (type: MatchEvent['type'], description?: string, teamId?: string, minute?: number, player?: string) => {
    const newEvent: MatchEvent = {
      id: Date.now().toString(),
      type,
      minute: minute || Math.floor(Math.random() * 90) + 1,
      description: description || `New ${type} recorded`,
      teamId,
      player
    };
    
    // Auto-update status for game state events
    let newStatus = localMatch.status;
    if (type === 'START') newStatus = 'LIVE';
    if (type === 'FULL_TIME') newStatus = 'COMPLETED';

    setLocalMatch(prev => ({
      ...prev,
      status: newStatus,
      events: [newEvent, ...prev.events]
    }));
  };

  const deleteEvent = (eventId: string) => {
      setLocalMatch(prev => ({
          ...prev,
          events: prev.events.filter(e => e.id !== eventId)
      }));
  };

  const handleSave = () => {
    onUpdate(localMatch, isFinal ? awards : undefined);
    onClose();
  };

  const generateAICommentary = async () => {
    setAiLoading(true);
    const commentary = await generateMatchCommentary(localMatch, teamA, teamB);
    setLocalMatch(prev => ({ ...prev, aiAnalysis: commentary }));
    setAiLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-white md:bg-black/50 md:flex md:items-center md:justify-center p-0 md:p-4 overflow-hidden">
      <div className="w-full h-full md:h-auto md:max-h-[95vh] md:max-w-lg bg-white md:rounded-3xl shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200 relative">
        
        {/* --- Event Creation Overlay --- */}
        {eventForm.isOpen && (
          <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200 rounded-3xl">
             <div className="w-full max-w-sm space-y-5">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                    <EventBadge type={eventForm.type!} /> Details
                  </h3>
                  <button onClick={() => setEventForm({...eventForm, isOpen: false})} className="p-2 bg-slate-100 rounded-full text-slate-500"><X size={20}/></button>
                </div>
                
                {/* Team Selector */}
                <div className="grid grid-cols-2 gap-3">
                   <button 
                     onClick={() => setEventForm({...eventForm, teamId: localMatch.teamAId || ''})}
                     disabled={!localMatch.teamAId}
                     className={`p-3 rounded-xl border-2 font-bold text-sm transition-all ${eventForm.teamId === localMatch.teamAId ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-slate-100 text-slate-400'}`}
                   >
                     {teamA?.name || 'Team A'}
                   </button>
                   <button 
                     onClick={() => setEventForm({...eventForm, teamId: localMatch.teamBId || ''})}
                     disabled={!localMatch.teamBId}
                     className={`p-3 rounded-xl border-2 font-bold text-sm transition-all ${eventForm.teamId === localMatch.teamBId ? 'border-rose-500 bg-rose-50 text-rose-700' : 'border-slate-100 text-slate-400'}`}
                   >
                     {teamB?.name || 'Team B'}
                   </button>
                </div>

                {/* Player Name */}
                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><User size={12}/> Player Name</label>
                   <input 
                     autoFocus
                     type="text"
                     placeholder="e.g. Rahul Singh"
                     className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
                     value={eventForm.player}
                     onChange={e => setEventForm({...eventForm, player: e.target.value})}
                   />
                </div>

                {/* Minute */}
                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex items-center gap-1"><Timer size={12}/> Minute</label>
                   <input 
                     type="number"
                     placeholder="Min"
                     className="w-full p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
                     value={eventForm.minute}
                     onChange={e => setEventForm({...eventForm, minute: e.target.value})}
                   />
                </div>

                <button 
                  onClick={confirmEvent}
                  className="w-full py-3.5 bg-slate-900 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all"
                >
                  Add {eventForm.type}
                </button>
             </div>
          </div>
        )}

        {/* Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white md:rounded-t-3xl z-10">
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="p-2 -ml-2 hover:bg-slate-100 rounded-full md:hidden">
              <ArrowLeft size={20} className="text-slate-600"/>
            </button>
            <h3 className="font-bold text-lg text-slate-800">Match Manager</h3>
          </div>
          <button onClick={onClose} className="hidden md:block text-slate-400 hover:text-slate-600 p-2"><X size={20}/></button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 scrollbar-hide pb-28 md:pb-6">
          {/* Edit Details Toggle */}
          <div className="mb-6">
            <button 
              onClick={() => setShowEditDetails(!showEditDetails)}
              className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors text-sm font-bold text-slate-700 active:scale-[0.98]"
            >
              <div className="flex items-center gap-2">
                <Edit2 size={16} className="text-emerald-600" />
                <span>Match Settings</span>
              </div>
              {showEditDetails ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
            </button>
            
            {showEditDetails && (
              <div className="mt-3 p-4 bg-white rounded-xl border border-slate-200 space-y-4 shadow-sm animate-in slide-in-from-top-2 fade-in">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Team A</label>
                    <select 
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={localMatch.teamAId || ''}
                      onChange={(e) => setLocalMatch({...localMatch, teamAId: e.target.value || null})}
                    >
                      <option value="">TBD</option>
                      {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Team B</label>
                    <select 
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={localMatch.teamBId || ''}
                      onChange={(e) => setLocalMatch({...localMatch, teamBId: e.target.value || null})}
                    >
                      <option value="">TBD</option>
                      {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase flex items-center gap-1"><Calendar size={10}/> Date</label>
                    <input 
                      type="date" 
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={localMatch.date ? localMatch.date.split('T')[0] : ''}
                      onChange={(e) => setLocalMatch({...localMatch, date: new Date(e.target.value).toISOString()})}
                    />
                  </div>
                   <div>
                    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase flex items-center gap-1"><Clock size={10}/> Time</label>
                    <input 
                      type="time" 
                      className="w-full p-2.5 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:ring-2 focus:ring-emerald-500 outline-none"
                      value={localMatch.time}
                      onChange={(e) => setLocalMatch({...localMatch, time: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Scoreboard Control - Touch Optimized */}
          <div className="space-y-3 mb-6">
             {/* Status Header */}
             <div className="flex justify-center mb-2">
               <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 ${localMatch.status === 'LIVE' ? 'bg-emerald-100 text-emerald-600 animate-pulse ring-1 ring-emerald-200' : 'bg-slate-100 text-slate-400 border border-slate-200'}`}>
                 {localMatch.status === 'LIVE' ? <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm"></span> : null}
                 {localMatch.status}
               </div>
             </div>

             {/* Team A Control Row */}
             <div className="bg-white p-3 pr-4 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                   <div className="w-12 h-12 bg-indigo-50 text-indigo-700 rounded-2xl flex items-center justify-center font-bold shadow-sm border border-indigo-100 shrink-0">
                     {teamA ? teamA.name.charAt(0) : 'A'}
                   </div>
                   <div className="flex flex-col min-w-0">
                      <span className="font-bold text-slate-800 text-sm truncate pr-2">{teamA?.name || 'Team A'}</span>
                      <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wide">Home</span>
                   </div>
                </div>
                
                <div className="flex items-center gap-3 shrink-0">
                   <button onClick={() => updateScore('A', -1)} className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 border border-slate-200 flex items-center justify-center active:scale-90 transition-transform touch-manipulation">
                      <Minus size={20} strokeWidth={2.5} />
                   </button>
                   <span className="w-10 text-center text-4xl font-black text-slate-800 tracking-tighter tabular-nums">{localMatch.scoreA}</span>
                   <button onClick={() => updateScore('A', 1)} className="w-12 h-12 rounded-2xl bg-emerald-500 text-white shadow-emerald-200 shadow-lg flex items-center justify-center active:scale-90 transition-transform touch-manipulation border-b-4 border-emerald-600 active:border-b-0 active:translate-y-1">
                      <Plus size={24} strokeWidth={3} />
                   </button>
                </div>
             </div>

             {/* Team B Control Row */}
             <div className="bg-white p-3 pr-4 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0 flex-1">
                   <div className="w-12 h-12 bg-rose-50 text-rose-700 rounded-2xl flex items-center justify-center font-bold shadow-sm border border-rose-100 shrink-0">
                     {teamB ? teamB.name.charAt(0) : 'B'}
                   </div>
                   <div className="flex flex-col min-w-0">
                      <span className="font-bold text-slate-800 text-sm truncate pr-2">{teamB?.name || 'Team B'}</span>
                      <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wide">Away</span>
                   </div>
                </div>
                
                <div className="flex items-center gap-3 shrink-0">
                   <button onClick={() => updateScore('B', -1)} className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 border border-slate-200 flex items-center justify-center active:scale-90 transition-transform touch-manipulation">
                      <Minus size={20} strokeWidth={2.5} />
                   </button>
                   <span className="w-10 text-center text-4xl font-black text-slate-800 tracking-tighter tabular-nums">{localMatch.scoreB}</span>
                   <button onClick={() => updateScore('B', 1)} className="w-12 h-12 rounded-2xl bg-emerald-500 text-white shadow-emerald-200 shadow-lg flex items-center justify-center active:scale-90 transition-transform touch-manipulation border-b-4 border-emerald-600 active:border-b-0 active:translate-y-1">
                      <Plus size={24} strokeWidth={3} />
                   </button>
                </div>
             </div>
          </div>

          {/* Status Selection */}
          <div className="mb-6">
            <div className="flex bg-slate-100 p-1.5 rounded-xl">
               {(['SCHEDULED', 'LIVE', 'COMPLETED'] as const).map(status => (
                 <button 
                  key={status}
                  onClick={() => setLocalMatch({...localMatch, status})}
                  className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all ${localMatch.status === status ? 'bg-white shadow-sm text-slate-800 ring-1 ring-black/5' : 'text-slate-400 hover:text-slate-600'}`}
                 >
                   {status}
                 </button>
               ))}
            </div>
          </div>

          {/* Winner Selection (Visible only when Completed) */}
          {localMatch.status === 'COMPLETED' && (
            <div className="mb-6 space-y-4">
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 animate-in fade-in zoom-in-95 duration-300">
                <div className="flex items-center gap-2 mb-3 text-amber-800 font-bold text-xs uppercase tracking-wide">
                  <Trophy size={14} />
                  <span>Winner & Result (For Fans)</span>
                </div>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button 
                    onClick={() => setLocalMatch({...localMatch, winnerId: localMatch.teamAId})}
                    disabled={!localMatch.teamAId}
                    className={`
                      relative p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-1 active:scale-[0.98]
                      ${localMatch.winnerId === localMatch.teamAId 
                        ? 'bg-amber-100 border-amber-400 text-amber-900 shadow-sm' 
                        : 'bg-white border-transparent text-slate-600 hover:bg-amber-50'}
                      ${!localMatch.teamAId ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    <div className="font-bold truncate w-full text-center text-sm">{teams.find(t => t.id === localMatch.teamAId)?.name || 'Team A'}</div>
                    {localMatch.winnerId === localMatch.teamAId && <div className="absolute top-2 right-2 text-amber-600"><Trophy size={14} /></div>}
                  </button>

                  <button 
                    onClick={() => setLocalMatch({...localMatch, winnerId: localMatch.teamBId})}
                    disabled={!localMatch.teamBId}
                    className={`
                      relative p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-1 active:scale-[0.98]
                      ${localMatch.winnerId === localMatch.teamBId 
                        ? 'bg-amber-100 border-amber-400 text-amber-900 shadow-sm' 
                        : 'bg-white border-transparent text-slate-600 hover:bg-amber-50'}
                        ${!localMatch.teamBId ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                  >
                    <div className="font-bold truncate w-full text-center text-sm">{teams.find(t => t.id === localMatch.teamBId)?.name || 'Team B'}</div>
                    {localMatch.winnerId === localMatch.teamBId && <div className="absolute top-2 right-2 text-amber-600"><Trophy size={14} /></div>}
                  </button>
                </div>

                {/* New Victory Method Options */}
                {localMatch.winnerId && localMatch.winnerId !== 'DRAW' && (
                  <div className="bg-white p-4 rounded-xl border border-amber-200 animate-in slide-in-from-top-2 fade-in">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-xs font-bold text-amber-800 uppercase">Won By</span>
                        <div className="h-px bg-amber-100 flex-1"></div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          onClick={() => setLocalMatch({...localMatch, winType: 'REGULAR'})}
                          className={`p-2 rounded-lg text-[10px] font-bold uppercase transition-all border ${(!localMatch.winType || localMatch.winType === 'REGULAR') ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-slate-50 text-slate-400 border-slate-100'}`}
                        >
                          Match Goals
                        </button>
                        <button
                          onClick={() => setLocalMatch({...localMatch, winType: 'PENALTY'})}
                          className={`p-2 rounded-lg text-[10px] font-bold uppercase transition-all border ${localMatch.winType === 'PENALTY' ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-slate-50 text-slate-400 border-slate-100'}`}
                        >
                          Penalty
                        </button>
                        <button
                          onClick={() => setLocalMatch({...localMatch, winType: 'TOSS'})}
                          className={`p-2 rounded-lg text-[10px] font-bold uppercase transition-all border ${localMatch.winType === 'TOSS' ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-slate-50 text-slate-400 border-slate-100'}`}
                        >
                          Toss
                        </button>
                      </div>

                      {localMatch.winType === 'PENALTY' && (
                        <div className="mt-3 flex items-center justify-center gap-4 bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                          <div className="text-center">
                            <label className="block text-[9px] font-bold text-slate-400 mb-1">TEAM A</label>
                            <input 
                              type="number" 
                              value={localMatch.penaltyScoreA ?? 0}
                              onChange={(e) => setLocalMatch({...localMatch, penaltyScoreA: parseInt(e.target.value) || 0})}
                              className="w-12 h-10 text-center font-black text-lg border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-400 outline-none"
                            />
                          </div>
                          <span className="text-slate-300 font-black text-xl">:</span>
                          <div className="text-center">
                            <label className="block text-[9px] font-bold text-slate-400 mb-1">TEAM B</label>
                            <input 
                              type="number" 
                              value={localMatch.penaltyScoreB ?? 0}
                              onChange={(e) => setLocalMatch({...localMatch, penaltyScoreB: parseInt(e.target.value) || 0})}
                              className="w-12 h-10 text-center font-black text-lg border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-400 outline-none"
                            />
                          </div>
                        </div>
                      )}
                  </div>
                )}
                
                {/* Draw Button for Leagues */}
                <button 
                  onClick={() => setLocalMatch({...localMatch, winnerId: 'DRAW'})}
                  className={`
                    w-full mt-3 p-3 rounded-xl border-2 transition-all flex items-center justify-center gap-2 active:scale-[0.98]
                    ${localMatch.winnerId === 'DRAW'
                      ? 'bg-slate-200 border-slate-400 text-slate-900' 
                      : 'bg-white border-transparent text-slate-500 hover:bg-slate-50'}
                  `}
                >
                  <Minus size={16}/> Match Drawn
                </button>
              </div>

              {/* Man of the Match Input */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200">
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-1"><Star size={12} className="text-amber-500"/> Man of the Match</label>
                <input 
                  type="text"
                  placeholder="Player Name"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none font-medium"
                  value={localMatch.manOfTheMatch || ''}
                  onChange={(e) => setLocalMatch({...localMatch, manOfTheMatch: e.target.value})}
                />
              </div>

              {/* Tournament Awards (Final Match Only) */}
              {isFinal && (
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-2xl border border-amber-100">
                   <h4 className="font-black text-amber-800 text-sm uppercase flex items-center gap-2 mb-3">
                     <Medal size={16}/> Tournament Awards
                   </h4>
                   <div className="space-y-3">
                      <div>
                        <label className="text-[10px] font-bold text-amber-700 uppercase mb-1 block">Man of the Series</label>
                        <input 
                          type="text"
                          placeholder="Player Name"
                          className="w-full p-2.5 bg-white border border-amber-200 rounded-lg text-sm"
                          value={awards.manOfSeries || ''}
                          onChange={(e) => setAwards({...awards, manOfSeries: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-amber-700 uppercase mb-1 block">Highest Scorer (Golden Boot)</label>
                        <input 
                          type="text"
                          placeholder="Player Name"
                          className="w-full p-2.5 bg-white border border-amber-200 rounded-lg text-sm"
                          value={awards.highestScorer || ''}
                          onChange={(e) => setAwards({...awards, highestScorer: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-amber-700 uppercase mb-1 block">Best Goalkeeper (Golden Glove)</label>
                        <input 
                          type="text"
                          placeholder="Player Name"
                          className="w-full p-2.5 bg-white border border-amber-200 rounded-lg text-sm"
                          value={awards.bestGoalkeeper || ''}
                          onChange={(e) => setAwards({...awards, bestGoalkeeper: e.target.value})}
                        />
                      </div>
                   </div>
                </div>
              )}
            </div>
          )}

          {/* Match Actions Grid */}
          <div className="mb-6">
            <h4 className="text-xs font-bold text-slate-500 uppercase mb-3">Quick Actions</h4>
            <div className="grid grid-cols-4 gap-3 mb-3">
              <button onClick={() => initiateEvent('GOAL')} className="aspect-square flex flex-col items-center justify-center p-2 bg-white text-emerald-700 rounded-2xl shadow-sm border border-slate-100 active:scale-95 transition-all">
                <span className="text-2xl mb-1">⚽</span> 
                <span className="text-[10px] font-bold">Goal</span>
              </button>
              <button onClick={() => initiateEvent('YELLOW_CARD')} className="aspect-square flex flex-col items-center justify-center p-2 bg-white text-yellow-700 rounded-2xl shadow-sm border border-slate-100 active:scale-95 transition-all">
                <div className="w-5 h-7 bg-yellow-400 rounded-sm mb-1 border border-yellow-500 shadow-sm"></div> 
                <span className="text-[10px] font-bold">Card</span>
              </button>
              <button onClick={() => initiateEvent('RED_CARD')} className="aspect-square flex flex-col items-center justify-center p-2 bg-white text-red-700 rounded-2xl shadow-sm border border-slate-100 active:scale-95 transition-all">
                <div className="w-5 h-7 bg-red-500 rounded-sm mb-1 border border-red-700 shadow-sm"></div> 
                <span className="text-[10px] font-bold">Red</span>
              </button>
              <button onClick={() => initiateEvent('SUBSTITUTION')} className="aspect-square flex flex-col items-center justify-center p-2 bg-white text-blue-700 rounded-2xl shadow-sm border border-slate-100 active:scale-95 transition-all">
                <RefreshCw size={24} className="mb-1 text-blue-500"/> 
                <span className="text-[10px] font-bold">Sub</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <button onClick={() => initiateEvent('START')} className="flex flex-col items-center justify-center p-3 bg-slate-800 text-white rounded-xl font-bold text-xs hover:bg-slate-700 active:scale-95 transition-all shadow-lg shadow-slate-200">
                <Play size={18} className="mb-1"/> Start
              </button>
              <button onClick={() => initiateEvent('HALF_TIME')} className="flex flex-col items-center justify-center p-3 bg-white text-slate-600 rounded-xl font-bold text-xs border border-slate-200 active:scale-95 transition-all">
                <Flag size={18} className="mb-1"/> HT
              </button>
               <button onClick={() => initiateEvent('FULL_TIME')} className="flex flex-col items-center justify-center p-3 bg-white text-slate-900 rounded-xl font-bold text-xs border border-slate-200 active:scale-95 transition-all">
                <StopCircle size={18} className="mb-1"/> FT
              </button>
            </div>
          </div>
          
           {/* Event Log (History) */}
          <div className="mb-6">
             <h4 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center justify-between">
               <span>Match Timeline</span>
               <span className="text-[9px] bg-slate-100 px-2 py-0.5 rounded-full">{localMatch.events.length} Events</span>
             </h4>
             <div className="bg-slate-50 rounded-2xl border border-slate-100 p-2 max-h-[160px] overflow-y-auto space-y-2">
                {localMatch.events.length === 0 ? (
                  <div className="text-center text-slate-400 text-xs py-4 italic">No events recorded yet</div>
                ) : (
                  localMatch.events.sort((a,b) => b.minute - a.minute).map(event => (
                    <div key={event.id} className="flex items-center justify-between bg-white p-2.5 rounded-xl shadow-sm">
                       <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-300 w-6">{event.minute}'</span>
                          <EventBadge type={event.type} />
                          <div className="flex flex-col ml-1">
                             <span className="text-xs font-bold text-slate-700">{event.player || 'System'}</span>
                             {event.teamId && <span className="text-[9px] text-slate-400">{teams.find(t=>t.id===event.teamId)?.name}</span>}
                          </div>
                       </div>
                       <button onClick={() => deleteEvent(event.id)} className="text-slate-300 hover:text-red-500 p-1">
                          <Trash2 size={14} />
                       </button>
                    </div>
                  ))
                )}
             </div>
          </div>

          {/* AI Section */}
          <div className="mb-24">
             <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 opacity-10"><Sparkles size={100}/></div>
                <div className="relative z-10">
                   <h4 className="font-bold flex items-center gap-2 mb-2"><Sparkles size={16}/> AI Commentary</h4>
                   <p className="text-sm text-indigo-100 mb-4 min-h-[40px] leading-relaxed">
                     {localMatch.aiAnalysis || "Tap below to generate a live match summary..."}
                   </p>
                   <button 
                    onClick={generateAICommentary}
                    disabled={aiLoading}
                    className="w-full py-2.5 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg text-sm font-bold transition-all border border-white/30"
                   >
                     {aiLoading ? "Thinking..." : "Generate Update"}
                   </button>
                </div>
             </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-100 bg-white md:rounded-b-3xl absolute bottom-0 w-full md:relative z-20 safe-area-pb">
          <button onClick={handleSave} className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-lg shadow-emerald-200 text-lg">
            Save Updates
          </button>
        </div>
      </div>
    </div>
  );
};
