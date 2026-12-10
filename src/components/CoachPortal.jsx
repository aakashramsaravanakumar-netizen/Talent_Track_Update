import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Eye,
  Filter,
  MapPin,
  Radar,
  Send,
  Sparkles,
  TrendingUp,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { COMPETITIONS_DATA, SCOUTING_ATHLETES } from '../data/mockData';

function MiniSparkline({ values }) {
  const w = 88;
  const h = 30;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(0.01, max - min);

  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = pad + (1 - (v - min) / span) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const last = pts[pts.length - 1].split(',');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-8 w-22 shrink-0">
      <polyline
        points={pts.join(' ')}
        fill="none"
        stroke="#CCFF00"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r="2.8" fill="#00E5FF" />
    </svg>
  );
}

const COMP_CATEGORIES = [
  'All Meets',
  'Inter-School',
  'Inter-College / University',
  'District Trials',
];

export default function CoachPortal({
  coachProfile,
  roster,
  onRecruitAthlete,
  nominations,
  onNominateAthlete,
  onShowToast,
}) {
  const [subTab, setSubTab] = useState('discovery'); // 'discovery' | 'competitions' | 'roster'

  // Discovery Filters
  const [sportFilter, setSportFilter] = useState('High Jump');
  const [minHeightFilter, setMinHeightFilter] = useState('all'); // 'all' | '1.85' | '1.90'
  const [ageFilter, setAgeFilter] = useState('All'); // 'All' | 'School' | 'College'
  const [sortBy, setSortBy] = useState('growth'); // 'growth' | 'pb' | 'score'
  const [reelAthlete, setReelAthlete] = useState(null);

  // Competitions state
  const [compCategory, setCompCategory] = useState('All Meets');
  const [openNominateId, setOpenNominateId] = useState(null);

  // Roster quick note modal
  const [messageAthlete, setMessageAthlete] = useState(null);
  const [drillNote, setDrillNote] = useState(
    'Focus on 3-step approach rhythm before Saturday trials.'
  );

  const filteredScouts = useMemo(() => {
    return SCOUTING_ATHLETES.filter((a) => {
      if (sportFilter !== 'All' && a.sport !== sportFilter) return false;
      if (minHeightFilter === '1.85' && a.pb <= 1.85) return false;
      if (minHeightFilter === '1.90' && a.pb <= 1.9) return false;
      if (ageFilter !== 'All' && a.ageGroup !== ageFilter) return false;
      return true;
    }).sort((a, b) => {
      if (sortBy === 'growth') return b.growth30d - a.growth30d;
      if (sortBy === 'pb') return b.pb - a.pb;
      return b.aiScore - a.aiScore;
    });
  }, [sportFilter, minHeightFilter, ageFilter, sortBy]);

  const filteredComps = useMemo(() => {
    if (compCategory === 'All Meets') return COMPETITIONS_DATA;
    return COMPETITIONS_DATA.filter((c) => c.category === compCategory);
  }, [compCategory]);

  const rosterIds = useMemo(() => new Set(roster.map((r) => r.id)), [roster]);

  const handleSendDrill = (e) => {
    e.preventDefault();
    if (!messageAthlete) return;
    onShowToast(`Training cue sent to ${messageAthlete.name}!`);
    setMessageAthlete(null);
  };

  return (
    <div className="animate-spring-in space-y-4 px-4 pb-8 pt-3">
      {/* Coach Banner */}
      <section className="flex items-center justify-between rounded-2xl border border-[#1E293B] bg-[#121826] p-3.5">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#00E5FF]" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#00E5FF]">
              Scout &amp; Coach Desk
            </span>
          </div>
          <h1 className="font-display text-sm font-bold text-white">{coachProfile.name}</h1>
          <p className="text-[11px] text-slate-400">{coachProfile.club}</p>
        </div>

        <div className="rounded-xl border border-[#1E293B] bg-[#090D16] px-3 py-1.5 text-right">
          <div className="font-mono-num text-sm font-bold text-[#CCFF00]">{roster.length}</div>
          <div className="text-[9px] uppercase text-slate-400">On Roster</div>
        </div>
      </section>

      {/* Portal Sub-Tab Switcher */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#1E293B] bg-[#121826] p-1">
        {[
          { id: 'discovery', label: 'Talent Discovery', icon: Radar },
          { id: 'competitions', label: 'Competitions', icon: Trophy },
          { id: 'roster', label: `My Roster (${roster.length})`, icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`flex items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-semibold transition-all ${
                active
                  ? 'bg-[#00E5FF] text-[#090D16] shadow-[0_0_16px_rgba(0,229,255,0.28)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: AI TALENT SCOUTING FEED */}
      {subTab === 'discovery' && (
        <div className="animate-spring-in space-y-3.5">
          {/* Filter & Sort Controls */}
          <div className="space-y-2.5 rounded-2xl border border-[#1E293B] bg-[#121826] p-3.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <Filter className="h-3.5 w-3.5 text-[#00E5FF]" />
                Scouting Filters
              </span>
              <span className="font-mono-num text-[#CCFF00]">
                {filteredScouts.length} Prospects
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                  Sport
                </span>
                <select
                  value={sportFilter}
                  onChange={(e) => setSportFilter(e.target.value)}
                  className="w-full rounded-xl border border-[#1E293B] bg-[#090D16] px-2.5 py-2 text-xs font-medium text-white outline-none focus:border-[#00E5FF]"
                >
                  <option value="High Jump">High Jump</option>
                  <option value="Long Jump">Long Jump</option>
                  <option value="All">All Sports</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                  Min Height
                </span>
                <select
                  value={minHeightFilter}
                  onChange={(e) => setMinHeightFilter(e.target.value)}
                  className="w-full rounded-xl border border-[#1E293B] bg-[#090D16] px-2.5 py-2 text-xs font-medium text-white outline-none focus:border-[#00E5FF]"
                >
                  <option value="all">Any Height</option>
                  <option value="1.85">&gt; 1.85m</option>
                  <option value="1.90">&gt; 1.90m</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                  Age Group
                </span>
                <select
                  value={ageFilter}
                  onChange={(e) => setAgeFilter(e.target.value)}
                  className="w-full rounded-xl border border-[#1E293B] bg-[#090D16] px-2.5 py-2 text-xs font-medium text-white outline-none focus:border-[#00E5FF]"
                >
                  <option value="All">School &amp; College</option>
                  <option value="School">School (U-17)</option>
                  <option value="College">College (U-23)</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1 block text-[10px] font-semibold uppercase text-slate-400">
                  Sort By
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full rounded-xl border border-[#1E293B] bg-[#090D16] px-2.5 py-2 text-xs font-medium text-white outline-none focus:border-[#00E5FF]"
                >
                  <option value="growth">Highest Improvement</option>
                  <option value="pb">Personal Best</option>
                  <option value="score">AI Skill Score</option>
                </select>
              </label>
            </div>
          </div>

          {/* Ranked Athlete Cards */}
          <div className="space-y-3">
            {filteredScouts.map((prospect, idx) => {
              const onRoster = rosterIds.has(prospect.id);
              return (
                <article
                  key={prospect.id}
                  className="rounded-3xl border border-[#1E293B] bg-[#121826] p-4 transition-all hover:border-slate-700"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#00E5FF]/40 bg-[#090D16] font-display text-sm font-bold text-[#00E5FF]">
                        {prospect.initials}
                        <span className="font-mono-num absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#CCFF00] text-[10px] font-extrabold text-[#090D16]">
                          #{idx + 1}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-bold text-white">
                          {prospect.name}
                        </h3>
                        <p className="text-[11px] text-slate-400">{prospect.institution}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-[#090D16] px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                            {prospect.ageLabel}
                          </span>
                          <span className="rounded bg-[#00E5FF]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#00E5FF]">
                            {prospect.sport}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Mini Sparkline */}
                    <div className="flex flex-col items-end">
                      <MiniSparkline values={prospect.sparkline} />
                      <span className="font-mono-num text-[10px] font-bold text-[#CCFF00]">
                        +{prospect.growth30d}% / 30d
                      </span>
                    </div>
                  </div>

                  {/* Verified PB + AI Score strip */}
                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border border-[#1E293B] bg-[#090D16] p-2.5 text-center">
                    <div>
                      <div className="text-[9px] uppercase text-slate-500">AI Verified PB</div>
                      <div className="font-mono-num text-sm font-bold text-[#CCFF00]">
                        {prospect.pb.toFixed(2)}m
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] uppercase text-slate-500">30d Growth</div>
                      <div className="font-mono-num inline-flex items-center gap-0.5 text-sm font-bold text-[#00E5FF]">
                        <TrendingUp className="h-3 w-3" />+{prospect.growth30d}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[9px] uppercase text-slate-500">AI Score</div>
                      <div className="font-mono-num text-sm font-bold text-white">
                        {prospect.aiScore}/100
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setReelAthlete(prospect)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#090D16] py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#00E5FF] hover:text-[#00E5FF]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View AI Reel</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRecruitAthlete(prospect)}
                      disabled={onRoster}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition-all ${
                        onRoster
                          ? 'border border-[#CCFF00]/40 bg-[#CCFF00]/15 text-[#CCFF00]'
                          : 'bg-[#CCFF00] text-[#090D16] shadow-[0_0_16px_rgba(204,255,0,0.22)] hover:brightness-105 active:scale-[0.98]'
                      }`}
                    >
                      {onRoster ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>On Roster ✓</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3.5 w-3.5" />
                          <span>Recruit / Invite</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}

            {filteredScouts.length === 0 && (
              <div className="rounded-2xl border border-[#1E293B] bg-[#121826] p-6 text-center">
                <p className="text-xs text-slate-400">No athletes match the selected filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSportFilter('All');
                    setMinHeightFilter('all');
                    setAgeFilter('All');
                  }}
                  className="mt-2 text-xs font-bold text-[#00E5FF]"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SCHOOL & COLLEGE COMPETITIONS HUB */}
      {subTab === 'competitions' && (
        <div className="animate-spring-in space-y-3.5">
          {/* Category Filter Chips */}
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {COMP_CATEGORIES.map((cat) => {
              const active = compCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCompCategory(cat)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
                    active
                      ? 'border-[#CCFF00] bg-[#CCFF00] text-[#090D16]'
                      : 'border-[#1E293B] bg-[#121826] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Competition Cards */}
          <div className="space-y-3">
            {filteredComps.map((comp) => {
              const isDropdownOpen = openNominateId === comp.id;
              const nominatedList = nominations[comp.id] || [];

              return (
                <article
                  key={comp.id}
                  className="rounded-3xl border border-[#1E293B] bg-[#121826] p-4"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <span className="rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#00E5FF]">
                      {comp.category}
                    </span>
                    <span className="font-mono-num rounded-lg border border-[#CCFF00]/40 bg-[#CCFF00]/10 px-2 py-0.5 text-[10px] font-bold text-[#CCFF00]">
                      {comp.qualifyingLabel}
                    </span>
                  </div>

                  <h3 className="font-display text-sm font-bold text-white">{comp.title}</h3>
                  <p className="mt-0.5 text-xs font-medium text-slate-300">{comp.organizer}</p>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl border border-[#1E293B] bg-[#090D16] p-3 text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#CCFF00]" />
                      <span>{comp.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-300">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
                      <span className="truncate">{comp.venue}</span>
                    </div>
                    <div className="col-span-2 flex items-center justify-between border-t border-[#1E293B] pt-2 text-[10px]">
                      <span className="text-slate-400">
                        Deadline: <strong className="text-[#FF5722]">{comp.deadline}</strong>
                      </span>
                      <span className="font-mono-num text-slate-400">
                        {comp.spotsLeft} entries left
                      </span>
                    </div>
                  </div>

                  {/* Nominated Athletes Chips */}
                  {nominatedList.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {nominatedList.map((athId) => {
                        const ath = roster.find((r) => r.id === athId);
                        if (!ath) return null;
                        return (
                          <span
                            key={athId}
                            className="animate-spring-in inline-flex items-center gap-1 rounded-full border border-[#CCFF00]/40 bg-[#CCFF00]/15 px-2.5 py-1 text-[10px] font-bold text-[#CCFF00]"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {ath.name} ({ath.pb.toFixed(2)}m)
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {/* Nominate Athlete Trigger */}
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={() => setOpenNominateId(isDropdownOpen ? null : comp.id)}
                      className="flex w-full items-center justify-between rounded-xl bg-[#CCFF00] px-4 py-2.5 text-xs font-bold text-[#090D16] shadow-[0_0_16px_rgba(204,255,0,0.2)] transition-all hover:brightness-105"
                    >
                      <span className="flex items-center gap-1.5">
                        <Award className="h-4 w-4" />
                        Nominate Athlete ({nominatedList.length} Registered)
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          isDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {/* Connected Athletes Dropdown */}
                    {isDropdownOpen && (
                      <div className="animate-spring-in mt-2 space-y-1.5 rounded-2xl border border-[#1E293B] bg-[#090D16] p-2.5">
                        <div className="px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Select from My Roster (AI-Verified PB)
                        </div>
                        {roster.map((ath) => {
                          const alreadyNominated = nominatedList.includes(ath.id);
                          const meetsMark = ath.pb >= comp.qualifyingMark;
                          return (
                            <button
                              key={ath.id}
                              type="button"
                              onClick={() => {
                                onNominateAthlete(comp.id, ath);
                              }}
                              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left transition-all ${
                                alreadyNominated
                                  ? 'border-[#CCFF00]/40 bg-[#CCFF00]/10'
                                  : 'border-[#1E293B] bg-[#121826] hover:border-[#00E5FF]'
                              }`}
                            >
                              <div>
                                <div className="text-xs font-bold text-white">{ath.name}</div>
                                <div className="font-mono-num text-[10px] text-slate-400">
                                  PB {ath.pb.toFixed(2)}m •{' '}
                                  <span className={meetsMark ? 'text-[#CCFF00]' : 'text-[#FF5722]'}>
                                    {meetsMark ? 'Qualifies ✓' : 'Below mark'}
                                  </span>
                                </div>
                              </div>
                              <span
                                className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                                  alreadyNominated
                                    ? 'bg-[#CCFF00] text-[#090D16]'
                                    : 'bg-[#00E5FF] text-[#090D16]'
                                }`}
                              >
                                {alreadyNominated ? 'Nominated ✓' : 'Register'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MY ROSTER */}
      {subTab === 'roster' && (
        <div className="animate-spring-in space-y-3">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs text-slate-400">
              Connected &amp; recruited athletes available for meet nominations
            </p>
            <button
              type="button"
              onClick={() => setSubTab('discovery')}
              className="text-xs font-bold text-[#00E5FF]"
            >
              + Scout More
            </button>
          </div>

          {roster.map((ath) => (
            <div
              key={ath.id}
              className="flex items-center justify-between rounded-2xl border border-[#1E293B] bg-[#121826] p-3.5"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#CCFF00]/40 bg-[#090D16] font-display text-xs font-bold text-[#CCFF00]">
                  {ath.initials}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white">{ath.name}</span>
                    <span className="rounded bg-[#CCFF00]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#CCFF00]">
                      {ath.status || 'Roster'}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {ath.institution} • PB{' '}
                    <span className="font-mono-num font-bold text-white">
                      {ath.pb.toFixed(2)}m
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setMessageAthlete(ath)}
                  className="rounded-xl border border-[#1E293B] bg-[#090D16] px-2.5 py-1.5 text-[11px] font-semibold text-[#00E5FF] hover:border-[#00E5FF]"
                >
                  Send Cue
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('competitions')}
                  className="rounded-xl bg-[#CCFF00] px-2.5 py-1.5 text-[11px] font-bold text-[#090D16]"
                >
                  Nominate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* AI Reel & Telemetry Scouting Modal */}
      {reelAthlete && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center">
          <div className="animate-slide-up w-full max-w-[440px] rounded-3xl border border-[#1E293B] bg-[#121826] p-5 shadow-2xl">
            <div className="mb-3 flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#00E5FF]/15 px-2 py-0.5 text-[10px] font-bold text-[#00E5FF]">
                  <Sparkles className="h-3 w-3" />
                  AI Scouting Reel • {reelAthlete.verifiedVideos} Verified Jumps
                </span>
                <h3 className="font-display mt-1.5 text-base font-bold text-white">
                  {reelAthlete.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {reelAthlete.institution} • {reelAthlete.ageLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReelAthlete(null)}
                className="rounded-xl border border-[#1E293B] bg-[#090D16] p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Simulated Telemetry Replay Preview */}
            <div className="mb-3.5 rounded-2xl border border-[#1E293B] bg-[#090D16] p-3">
              <svg viewBox="0 0 300 110" className="h-24 w-full">
                <line x1="0" y1="92" x2="300" y2="92" stroke="#1E293B" strokeWidth="1.5" />
                <line x1="135" y1="44" x2="215" y2="44" stroke="#CCFF00" strokeWidth="2.5" />
                <path
                  d="M 45 90 Q 155 10 250 76"
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth="2"
                  className="animate-dash-draw"
                />
                <circle cx="175" cy="30" r="4" fill="#CCFF00" />
                <text
                  x="175"
                  y="19"
                  textAnchor="middle"
                  fill="#CCFF00"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="JetBrains Mono"
                >
                  PB {reelAthlete.pb.toFixed(2)}m ({reelAthlete.clearanceMargin})
                </text>
              </svg>
            </div>

            <div className="mb-3.5 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-[#1E293B] bg-[#090D16] p-2">
                <div className="text-[9px] uppercase text-slate-400">Takeoff Speed</div>
                <div className="font-mono-num text-xs font-bold text-[#00E5FF]">
                  {reelAthlete.takeoffSpeed}
                </div>
              </div>
              <div className="rounded-xl border border-[#1E293B] bg-[#090D16] p-2">
                <div className="text-[9px] uppercase text-slate-400">Plant Angle</div>
                <div className="font-mono-num text-xs font-bold text-white">
                  {reelAthlete.takeoffAngle}
                </div>
              </div>
              <div className="rounded-xl border border-[#1E293B] bg-[#090D16] p-2">
                <div className="text-[9px] uppercase text-slate-400">30d Growth</div>
                <div className="font-mono-num text-xs font-bold text-[#CCFF00]">
                  +{reelAthlete.growth30d}%
                </div>
              </div>
            </div>

            <p className="mb-4 rounded-xl border border-[#1E293B] bg-[#090D16] p-3 text-xs text-slate-300">
              <span className="font-semibold text-[#00E5FF]">Scout Note: </span>
              {reelAthlete.aiSummary}
            </p>

            <button
              type="button"
              onClick={() => {
                onRecruitAthlete(reelAthlete);
                setReelAthlete(null);
              }}
              disabled={rosterIds.has(reelAthlete.id)}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold ${
                rosterIds.has(reelAthlete.id)
                  ? 'border border-[#CCFF00]/40 bg-[#CCFF00]/15 text-[#CCFF00]'
                  : 'bg-[#CCFF00] text-[#090D16]'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              <span>
                {rosterIds.has(reelAthlete.id)
                  ? 'Already on My Roster ✓'
                  : 'Recruit / Invite to Train'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Roster Send Training Cue Modal */}
      {messageAthlete && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleSendDrill}
            className="animate-slide-up w-full max-w-[440px] rounded-3xl border border-[#1E293B] bg-[#121826] p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-white">
                Send Training Cue to {messageAthlete.name}
              </h3>
              <button
                type="button"
                onClick={() => setMessageAthlete(null)}
                className="rounded-lg border border-[#1E293B] bg-[#090D16] p-1 text-slate-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <textarea
              rows={3}
              value={drillNote}
              onChange={(e) => setDrillNote(e.target.value)}
              className="mb-3 w-full rounded-xl border border-[#1E293B] bg-[#090D16] p-3 text-xs text-white outline-none focus:border-[#00E5FF]"
            />
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] py-2.5 text-xs font-bold text-[#090D16]"
            >
              <Send className="h-3.5 w-3.5" />
              Send Drill Note
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
