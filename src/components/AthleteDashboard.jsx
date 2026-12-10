import React, { useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  ChevronRight,
  Flame,
  Sparkles,
  Target,
  Video,
  X,
} from 'lucide-react';
import { useCountUp } from '../utils/useCountUp';

export default function AthleteDashboard({ athlete, onOpenScanner, onOpenProgress }) {
  const [showStreakModal, setShowStreakModal] = useState(false);
  const [drills, setDrills] = useState([
    { id: 'd1', title: 'J-Curve Acceleration (6x30m)', focus: 'Approach Speed', done: true },
    { id: 'd2', title: '3-Step Box Takeoff + Knee Drive', focus: 'Takeoff Power', done: false },
    { id: 'd3', title: 'Heel-Flick Arch Mobility (3x12)', focus: 'Bar Clearance', done: false },
  ]);

  const pbAnimated = useCountUp(athlete.personalBest, 800, 2);
  const lastAnimated = useCountUp(athlete.lastSession, 800, 2);
  const scoreAnimated = useCountUp(athlete.aiSkillScore, 900, 0);

  const ringRadius = 22;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (athlete.aiSkillScore / 100) * ringCirc;

  const markGapCm = Math.round((athlete.districtQualifyingMark - athlete.personalBest) * 100);
  const qualified = markGapCm <= 0;

  const toggleDrill = (id) => {
    setDrills((prev) => prev.map((d) => (d.id === id ? { ...d, done: !d.done } : d)));
  };

  return (
    <div className="animate-spring-in space-y-4 px-4 pb-6 pt-3">
      {/* Profile Header */}
      <section className="flex items-center justify-between rounded-2xl border border-[#1E293B] bg-[#121826] p-3.5">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#CCFF00] bg-gradient-to-br from-[#1E293B] to-[#090D16] font-display text-base font-bold text-[#CCFF00] shadow-[0_0_16px_rgba(204,255,0,0.2)]">
              {athlete.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[#121826] bg-[#CCFF00]" />
          </div>
          <div>
            <h1 className="font-display text-base font-bold text-white">{athlete.name}</h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-slate-400">
              <span className="text-[#00E5FF]">{athlete.sport}</span>
              <span>•</span>
              <span>{athlete.ageCategory}</span>
              <span className="rounded bg-[#1E293B] px-1.5 py-0.5 text-[9px] font-semibold uppercase text-slate-300">
                {athlete.skillLevel}
              </span>
            </div>
          </div>
        </div>

        {/* Animated 7-Day Streak Badge */}
        <button
          type="button"
          onClick={() => setShowStreakModal(true)}
          className="group flex items-center gap-1.5 rounded-xl border border-[#FF5722]/40 bg-[#FF5722]/15 px-2.5 py-2 transition-all hover:border-[#FF5722] hover:shadow-[0_0_16px_rgba(255,87,34,0.25)]"
        >
          <Flame className="h-4 w-4 text-[#FF5722] animate-flame" />
          <div className="text-left">
            <div className="font-mono-num text-xs font-bold leading-none text-[#FF5722]">
              {athlete.streakDays}-Day
            </div>
            <div className="text-[9px] font-semibold uppercase tracking-wider text-orange-200/80">
              Streak
            </div>
          </div>
        </button>
      </section>

      {/* Key Metric Cards */}
      <section className="grid grid-cols-3 gap-2.5">
        {/* Personal Best */}
        <button
          type="button"
          onClick={onOpenProgress}
          className="group relative overflow-hidden rounded-2xl border border-[#CCFF00]/35 bg-[#121826] p-3 text-left transition-all hover:border-[#CCFF00] hover:shadow-[0_0_20px_rgba(204,255,0,0.16)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Personal Best
            </span>
            <Award className="h-3.5 w-3.5 text-[#CCFF00]" />
          </div>
          <div className="font-mono-num mt-2 text-2xl font-bold tracking-tight text-[#CCFF00]">
            {pbAnimated}
            <span className="ml-0.5 text-xs font-semibold">m</span>
          </div>
          <div className="mt-1 text-[10px] font-medium text-lime-200/80">
            {athlete.hasSavedScan ? '+4cm NEW PB!' : 'AI Verified'}
          </div>
        </button>

        {/* Last Session */}
        <button
          type="button"
          onClick={onOpenProgress}
          className="rounded-2xl border border-[#1E293B] bg-[#121826] p-3 text-left transition-all hover:border-[#00E5FF]/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Last Session
            </span>
            <Activity className="h-3.5 w-3.5 text-[#00E5FF]" />
          </div>
          <div className="font-mono-num mt-2 text-2xl font-bold tracking-tight text-white">
            {lastAnimated}
            <span className="ml-0.5 text-xs font-semibold text-slate-400">m</span>
          </div>
          <div className="mt-1 text-[10px] font-medium text-slate-400">
            {athlete.hasSavedScan ? 'Just Logged' : 'Dec 10 • AM'}
          </div>
        </button>

        {/* AI Skill Score Ring */}
        <button
          type="button"
          onClick={onOpenProgress}
          className="flex flex-col justify-between rounded-2xl border border-[#1E293B] bg-[#121826] p-3 text-left transition-all hover:border-[#00E5FF]/50"
        >
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            AI Score
          </span>
          <div className="mt-1 flex items-center gap-2">
            <svg viewBox="0 0 54 54" className="h-11 w-11 -rotate-90">
              <circle
                cx="27"
                cy="27"
                r={ringRadius}
                fill="none"
                stroke="#1E293B"
                strokeWidth="4.5"
              />
              <circle
                cx="27"
                cy="27"
                r={ringRadius}
                fill="none"
                stroke="#00E5FF"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="font-mono-num">
              <span className="text-lg font-bold text-white">{scoreAnimated}</span>
              <span className="text-[10px] text-slate-400">/100</span>
            </div>
          </div>
        </button>
      </section>

      {/* Daily Motivation Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#00E5FF]/30 bg-gradient-to-br from-[#121826] via-[#121826] to-[#00E5FF]/10 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00E5FF]/15 text-[#00E5FF] animate-cyan-pulse">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#00E5FF]">
                AI Performance Coach
              </span>
              <span className="rounded-full bg-[#CCFF00]/15 px-2 py-0.5 text-[9px] font-bold text-[#CCFF00]">
                {qualified ? 'QUALIFIED ✓' : '+14% CONSISTENCY'}
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-200">
              {qualified ? (
                <>
                  District Qualifying Mark (<span className="font-mono-num font-bold text-[#CCFF00]">1.95m</span>) cleared! Your <span className="font-mono-num font-bold text-[#CCFF00]">{athlete.personalBest.toFixed(2)}m</span> jump ranks top 5% in College U-21 trials.
                </>
              ) : (
                <>
                  You&apos;re <span className="font-mono-num font-bold text-[#CCFF00]">{markGapCm}cm</span> away from your district qualifying mark! Your takeoff consistency improved by <span className="font-mono-num font-bold text-[#00E5FF]">14%</span> this week.
                </>
              )}
            </p>
          </div>
        </div>

        {/* Progress toward Qualifying Mark */}
        <div className="mt-3 space-y-1.5 border-t border-[#1E293B]/80 pt-3">
          <div className="flex items-center justify-between text-[10px] font-semibold">
            <span className="flex items-center gap-1 text-slate-400">
              <Target className="h-3 w-3 text-[#CCFF00]" />
              District Qualifying Target ({athlete.districtQualifyingMark.toFixed(2)}m)
            </span>
            <span className="font-mono-num text-[#CCFF00]">
              {Math.min(100, Math.round((athlete.personalBest / athlete.districtQualifyingMark) * 100))}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#090D16]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] to-[#CCFF00] transition-all duration-700"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((athlete.personalBest / athlete.districtQualifyingMark) * 100)
                )}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Primary Pulsing CTA */}
      <button
        type="button"
        onClick={onOpenScanner}
        className="animate-pulse-lime group relative flex w-full items-center justify-between overflow-hidden rounded-2xl bg-[#CCFF00] px-5 py-4 text-[#090D16] transition-transform active:scale-[0.98]"
      >
        <div className="flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#090D16] text-[#CCFF00]">
            <Video className="h-5 w-5" />
          </div>
          <div className="text-left">
            <div className="font-display text-base font-bold leading-tight">
              Record &amp; Analyze Jump
            </div>
            <div className="text-[11px] font-semibold text-[#090D16]/75">
              Launch AI skeletal pose &amp; bar clearance scan
            </div>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
      </button>

      {/* Interactive Micro-Drills Card */}
      <section className="rounded-2xl border border-[#1E293B] bg-[#121826] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-white">Today&apos;s AI Micro-Drills</h2>
            <p className="text-[11px] text-slate-400">Tap to mark training blocks complete</p>
          </div>
          <span className="font-mono-num rounded-lg bg-[#090D16] px-2 py-1 text-[11px] font-semibold text-[#00E5FF]">
            {drills.filter((d) => d.done).length}/{drills.length} Done
          </span>
        </div>

        <div className="space-y-2">
          {drills.map((drill) => (
            <button
              key={drill.id}
              type="button"
              onClick={() => toggleDrill(drill.id)}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-all ${
                drill.done
                  ? 'border-[#CCFF00]/30 bg-[#CCFF00]/5'
                  : 'border-[#1E293B] bg-[#090D16] hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    drill.done ? 'text-[#CCFF00]' : 'text-slate-600'
                  }`}
                />
                <div>
                  <div
                    className={`text-xs font-semibold ${
                      drill.done ? 'text-slate-300 line-through decoration-[#CCFF00]/60' : 'text-white'
                    }`}
                  >
                    {drill.title}
                  </div>
                  <div className="text-[10px] text-slate-400">Focus: {drill.focus}</div>
                </div>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                  drill.done ? 'bg-[#CCFF00]/15 text-[#CCFF00]' : 'bg-[#1E293B] text-slate-400'
                }`}
              >
                {drill.done ? 'Logged' : 'Mark'}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Streak Breakdown Modal */}
      {showStreakModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center">
          <div className="animate-slide-up w-full max-w-[440px] rounded-3xl border border-[#1E293B] bg-[#121826] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5722]/15 text-[#FF5722]">
                  <Flame className="h-5 w-5 animate-flame" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    {athlete.streakDays}-Day Practice Streak
                  </h3>
                  <p className="text-xs text-slate-400">Consistency beats intensity</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStreakModal(false)}
                className="rounded-xl border border-[#1E293B] bg-[#090D16] p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {athlete.streakHistory.map((item) => (
                <div
                  key={item.day}
                  className="flex flex-col items-center gap-1 rounded-xl border border-[#FF5722]/30 bg-[#090D16] py-2.5"
                >
                  <span className="text-[10px] font-semibold text-slate-400">{item.day}</span>
                  <Flame className="h-4 w-4 text-[#FF5722]" />
                  <span className="font-mono-num text-[10px] font-bold text-[#CCFF00]">
                    {item.height.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowStreakModal(false)}
              className="mt-4 w-full rounded-xl bg-[#CCFF00] py-2.5 text-xs font-bold text-[#090D16]"
            >
              Keep Streak Alive
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
