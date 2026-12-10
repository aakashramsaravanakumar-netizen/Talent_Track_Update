import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  MapPin,
  Search,
  Send,
  Sparkles,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import { COACHES_DATA } from '../data/mockData';

const FILTER_CHIPS = [
  'All Coaches',
  'High Jump Specialists',
  'College Scouts',
  'Nearby',
];

export default function FindCoach({ athlete, connectedCoaches, onConnectCoach }) {
  const [activeFilter, setActiveFilter] = useState('All Coaches');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalCoach, setModalCoach] = useState(null);
  const [shareAICard, setShareAICard] = useState(true);
  const [note, setNote] = useState('');

  const filteredCoaches = useMemo(() => {
    return COACHES_DATA.filter((c) => {
      const matchesChip =
        activeFilter === 'All Coaches' || c.tags.includes(activeFilter);
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.credentials.toLowerCase().includes(q) ||
        c.bio.toLowerCase().includes(q);
      return matchesChip && matchesQuery;
    });
  }, [activeFilter, searchQuery]);

  const openModal = (coach) => {
    setModalCoach(coach);
    setShareAICard(true);
    setNote(
      `Hi ${coach.name.split(' ')[0]}, I'm training in ${athlete.sport} (${athlete.ageCategory}) with an AI-verified PB of ${athlete.personalBest.toFixed(
        2
      )}m and would love coaching feedback.`
    );
  };

  const handleSubmitConnection = (e) => {
    e.preventDefault();
    if (!modalCoach) return;
    onConnectCoach(modalCoach.id, {
      shareAICard,
      note,
      sentAt: 'Just now',
    });
    setModalCoach(null);
  };

  return (
    <div className="animate-spring-in space-y-4 px-4 pb-6 pt-3">
      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search coaches, universities, or scouts..."
          className="w-full rounded-2xl border border-[#1E293B] bg-[#121826] py-3 pl-10 pr-4 text-xs text-white placeholder-slate-500 outline-none transition-colors focus:border-[#00E5FF]"
        />
      </div>

      {/* Filter Chips */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {FILTER_CHIPS.map((chip) => {
          const active = activeFilter === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => setActiveFilter(chip)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-all ${
                active
                  ? 'border-[#CCFF00] bg-[#CCFF00] text-[#090D16] shadow-[0_0_14px_rgba(204,255,0,0.25)]'
                  : 'border-[#1E293B] bg-[#121826] text-slate-300 hover:border-slate-600'
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      {/* Coach Cards */}
      <div className="space-y-3">
        {filteredCoaches.map((coach) => {
          const connection = connectedCoaches[coach.id];
          const isConnected = Boolean(connection);

          return (
            <article
              key={coach.id}
              className="rounded-3xl border border-[#1E293B] bg-[#121826] p-4 transition-all hover:border-slate-700"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border bg-[#090D16] font-display text-sm font-bold"
                    style={{
                      borderColor: `${coach.accent}66`,
                      color: coach.accent,
                    }}
                  >
                    {coach.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display text-sm font-bold text-white">{coach.name}</h3>
                      <span className="inline-flex items-center gap-0.5 rounded-md bg-[#090D16] px-1.5 py-0.5 text-[10px] font-semibold text-[#CCFF00]">
                        <Star className="h-2.5 w-2.5 fill-current" />
                        {coach.rating}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] font-medium text-[#00E5FF]">
                      {coach.credentials}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{coach.bio}</p>

              {/* Metrics Row */}
              <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl border border-[#1E293B] bg-[#090D16] p-2.5">
                <div>
                  <div className="text-[9px] uppercase text-slate-500">Success Rate</div>
                  <div className="font-mono-num text-xs font-bold text-[#CCFF00]">
                    {coach.successRate}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] uppercase text-slate-500">Track Record</div>
                  <div className="truncate text-[11px] font-semibold text-white">
                    {coach.athletesPlaced}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] uppercase text-slate-500">Distance</div>
                  <div className="font-mono-num inline-flex items-center gap-0.5 text-xs font-semibold text-slate-200">
                    <MapPin className="h-3 w-3 text-[#FF5722]" />
                    {coach.distance}
                  </div>
                </div>
              </div>

              {/* Action Button / Connected Status Badge */}
              <div className="mt-3">
                {isConnected ? (
                  <button
                    type="button"
                    onClick={() => openModal(coach)}
                    className="animate-spring-in flex w-full items-center justify-center gap-2 rounded-xl border border-[#CCFF00]/40 bg-[#CCFF00]/15 py-2.5 text-xs font-bold text-[#CCFF00] transition-colors hover:bg-[#CCFF00]/20"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>
                      Connected / Pending ✓{' '}
                      {connection.shareAICard ? '• AI Card Shared' : ''}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => openModal(coach)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] py-2.5 text-xs font-bold text-[#090D16] shadow-[0_0_16px_rgba(204,255,0,0.2)] transition-transform hover:brightness-105 active:scale-[0.98]"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Connect for Training</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}

        {filteredCoaches.length === 0 && (
          <div className="rounded-2xl border border-[#1E293B] bg-[#121826] p-6 text-center">
            <p className="text-xs text-slate-400">No coaches match your current filter.</p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('All Coaches');
                setSearchQuery('');
              }}
              className="mt-2 text-xs font-bold text-[#CCFF00]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Quick Connection Message Modal */}
      {modalCoach && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center">
          <form
            onSubmit={handleSubmitConnection}
            className="animate-slide-up w-full max-w-[440px] rounded-3xl border border-[#1E293B] bg-[#121826] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#00E5FF]">
                  Training Request
                </span>
                <h3 className="font-display text-base font-bold text-white">
                  Connect with {modalCoach.name}
                </h3>
                <p className="text-[11px] text-slate-400">{modalCoach.credentials}</p>
              </div>
              <button
                type="button"
                onClick={() => setModalCoach(null)}
                className="rounded-xl border border-[#1E293B] bg-[#090D16] p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Share AI Performance Card Toggle (ON by default) */}
            <div className="mb-3.5 rounded-2xl border border-[#00E5FF]/35 bg-[#090D16] p-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#00E5FF]" />
                  <div>
                    <div className="text-xs font-bold text-white">
                      Share my AI Performance Card with Coach?
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Includes AI-verified PB, takeoff velocity &amp; video reel
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={shareAICard}
                  onClick={() => setShareAICard((v) => !v)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    shareAICard ? 'bg-[#CCFF00]' : 'bg-[#1E293B]'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-[#090D16] transition-transform ${
                      shareAICard ? 'left-[22px]' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>

              {shareAICard && (
                <div className="mt-3 flex items-center justify-between rounded-xl border border-[#1E293B] bg-[#121826] px-3 py-2 text-[11px]">
                  <span className="flex items-center gap-1.5 font-semibold text-white">
                    <Award className="h-3.5 w-3.5 text-[#CCFF00]" />
                    {athlete.name}
                  </span>
                  <span className="font-mono-num font-bold text-[#CCFF00]">
                    PB {athlete.personalBest.toFixed(2)}m • Score {athlete.aiSkillScore}
                  </span>
                </div>
              )}
            </div>

            <label className="mb-4 block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-300">
                Introductory Message
              </span>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded-xl border border-[#1E293B] bg-[#090D16] p-3 text-xs text-white outline-none focus:border-[#00E5FF]"
              />
            </label>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#CCFF00] py-3.5 font-display text-xs font-bold text-[#090D16] shadow-[0_0_20px_rgba(204,255,0,0.28)]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>
                {connectedCoaches[modalCoach.id]
                  ? 'Update Connection Request'
                  : 'Send Training Request'}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
