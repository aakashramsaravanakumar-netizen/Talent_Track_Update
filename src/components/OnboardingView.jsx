import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  ChevronLeft,
  Flame,
  Radar,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Zap,
} from 'lucide-react';

const SPORTS = [
  { id: 'High Jump', label: 'High Jump', tag: 'Fosbury AI', icon: '⚡' },
  { id: 'Long Jump', label: 'Long Jump', tag: 'Runway CV', icon: '💨' },
  { id: 'Sprint', label: 'Sprint', tag: 'Stride Rate', icon: '⏱️' },
  { id: 'Basketball', label: 'Basketball', tag: 'Vertical Leap', icon: '🏀' },
];

const AGE_CATEGORIES = ['School U-16', 'Junior U-19', 'College U-23'];
const SKILL_LEVELS = ['Beginner', 'District', 'State'];

export default function OnboardingView({ athleteProfile, onCompleteAthlete, onLaunchCoach }) {
  const [step, setStep] = useState('welcome'); // 'welcome' | 'athlete-setup' | 'coach-setup'
  const [name, setName] = useState(athleteProfile?.name || 'Aarav Menon');
  const [sport, setSport] = useState(athleteProfile?.sport || 'High Jump');
  const [ageCategory, setAgeCategory] = useState('College U-23');
  const [skillLevel, setSkillLevel] = useState(athleteProfile?.skillLevel || 'District');

  const [coachName, setCoachName] = useState('Coach Vikramaditya Nair');
  const [coachClub, setCoachClub] = useState('Anna University Athletics');

  const handleLaunchAthlete = (e) => {
    e.preventDefault();
    onCompleteAthlete({
      name: name.trim() || 'Aarav Menon',
      sport,
      ageCategory,
      skillLevel,
    });
  };

  if (step === 'welcome') {
    return (
      <div className="animate-spring-in space-y-5 px-4 pb-10 pt-4">
        {/* Hero Splash Card */}
        <div className="relative overflow-hidden rounded-3xl border border-[#1E293B] bg-[#121826] p-5">
          {/* Ambient radial glow */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#CCFF00]/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-14 -left-10 h-44 w-44 rounded-full bg-[#00E5FF]/15 blur-3xl" />

          {/* Animated Telemetry Hero Illustration */}
          <div className="relative mb-5 overflow-hidden rounded-2xl border border-[#1E293B] bg-[#090D16] p-4">
            <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 text-[#00E5FF]">
                <Radar className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '6s' }} />
                Biomechanics Engine Ready
              </span>
              <span className="font-mono-num text-[#CCFF00]">99.2% POSE LOCK</span>
            </div>

            <svg viewBox="0 0 320 120" className="h-28 w-full">
              {/* Gridlines */}
              <line x1="0" y1="98" x2="320" y2="98" stroke="#1E293B" strokeWidth="1.5" />
              <line x1="0" y1="45" x2="320" y2="45" stroke="#1E293B" strokeDasharray="4 4" strokeWidth="1" />
              {/* Crossbar */}
              <line x1="150" y1="45" x2="245" y2="45" stroke="#CCFF00" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="155" y1="45" x2="155" y2="98" stroke="#475569" strokeWidth="2" />
              <line x1="240" y1="45" x2="240" y2="98" stroke="#475569" strokeWidth="2" />
              {/* Parabolic Arc */}
              <path
                d="M 48 94 Q 165 8 272 78"
                fill="none"
                stroke="#00E5FF"
                strokeWidth="2"
                className="animate-dash-draw"
              />
              {/* Clearance Marker */}
              <line x1="195" y1="27" x2="195" y2="45" stroke="#CCFF00" strokeWidth="1.5" strokeDasharray="2 2" />
              <rect x="172" y="10" width="46" height="15" rx="4" fill="#CCFF00" />
              <text x="195" y="20.5" textAnchor="middle" fill="#090D16" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono">
                1.96m
              </text>
              {/* Skeletal Dots */}
              {[
                [172, 33],
                [186, 29],
                [202, 28],
                [214, 36],
                [222, 49],
              ].map(([cx, cy], idx) => (
                <g key={idx}>
                  <circle cx={cx} cy={cy} r="3.5" fill="#00E5FF" />
                  <circle cx={cx} cy={cy} r="6.5" fill="#00E5FF" opacity="0.22" />
                </g>
              ))}
              <polyline
                points="172,33 186,29 202,28 214,36 222,49"
                fill="none"
                stroke="#00E5FF"
                strokeWidth="1.8"
              />
            </svg>

            <div className="mt-2 grid grid-cols-3 gap-2 border-t border-[#1E293B] pt-2.5 text-center">
              <div>
                <div className="font-mono-num text-xs font-bold text-[#CCFF00]">120 FPS</div>
                <div className="text-[10px] text-slate-400">Pose Tracking</div>
              </div>
              <div>
                <div className="font-mono-num text-xs font-bold text-[#00E5FF]">±0.5 cm</div>
                <div className="text-[10px] text-slate-400">Bar Precision</div>
              </div>
              <div>
                <div className="font-mono-num text-xs font-bold text-[#FF5722]">42+ Scouts</div>
                <div className="text-[10px] text-slate-400">Active Colleges</div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#CCFF00]/30 bg-[#CCFF00]/10 px-2.5 py-1 text-[11px] font-semibold text-[#CCFF00]">
              <Sparkles className="h-3 w-3" />
              AI-Powered Grassroots Scouting
            </div>
            <h1 className="font-display text-2xl font-bold leading-tight text-white">
              Turn every practice jump into verified{' '}
              <span className="text-[#CCFF00]">scouting telemetry.</span>
            </h1>
            <p className="text-xs leading-relaxed text-slate-400">
              Record with your smartphone camera, measure exact clearance and takeoff velocity, and get discovered by NIS coaches &amp; college scouts.
            </p>
          </div>
        </div>

        {/* Role Selection Cards */}
        <div className="space-y-3">
          <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Choose Your Journey
          </p>

          <button
            type="button"
            onClick={() => setStep('athlete-setup')}
            className="group relative flex w-full items-center justify-between overflow-hidden rounded-2xl border border-[#CCFF00]/40 bg-[#121826] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CCFF00] hover:shadow-[0_0_24px_rgba(204,255,0,0.18)]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#CCFF00] text-[#090D16] shadow-[0_0_16px_rgba(204,255,0,0.35)]">
                <Zap className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-bold text-white">
                    I am an Athlete
                  </span>
                  <span className="rounded-md bg-[#CCFF00]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#CCFF00]">
                    Most Popular
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  AI camera jump scan, progress telemetry &amp; coach discovery
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-[#CCFF00] transition-transform group-hover:translate-x-1" />
          </button>

          <button
            type="button"
            onClick={() => setStep('coach-setup')}
            className="group flex w-full items-center justify-between rounded-2xl border border-[#1E293B] bg-[#121826] p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00E5FF]/60 hover:shadow-[0_0_24px_rgba(0,229,255,0.14)]"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/15 text-[#00E5FF]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <span className="font-display text-base font-bold text-white">
                  I am a Coach / Scout
                </span>
                <p className="mt-0.5 text-xs text-slate-400">
                  Discover verified talent, manage roster &amp; nominate for meets
                </p>
              </div>
            </div>
            <ArrowRight className="h-5 w-5 text-[#00E5FF] transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    );
  }

  if (step === 'coach-setup') {
    return (
      <div className="animate-spring-in space-y-5 px-4 pb-10 pt-4">
        <button
          type="button"
          onClick={() => setStep('welcome')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Role Selection
        </button>

        <div className="rounded-3xl border border-[#1E293B] bg-[#121826] p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#00E5FF]/40 bg-[#00E5FF]/15 text-[#00E5FF]">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">Coach Portal Setup</h2>
              <p className="text-xs text-slate-400">Personalize your scouting desk</p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-300">Coach / Scout Name</span>
              <input
                type="text"
                value={coachName}
                onChange={(e) => setCoachName(e.target.value)}
                className="w-full rounded-xl border border-[#1E293B] bg-[#090D16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-300">Institution / Club</span>
              <input
                type="text"
                value={coachClub}
                onChange={(e) => setCoachClub(e.target.value)}
                className="w-full rounded-xl border border-[#1E293B] bg-[#090D16] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00E5FF]"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => onLaunchCoach({ name: coachName, club: coachClub })}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#00E5FF] py-3.5 text-sm font-bold text-[#090D16] shadow-[0_0_24px_rgba(0,229,255,0.3)] transition-transform active:scale-[0.98]"
          >
            Launch Coach Portal
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleLaunchAthlete} className="animate-spring-in space-y-5 px-4 pb-10 pt-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setStep('welcome')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>
        <span className="font-mono-num rounded-full border border-[#1E293B] bg-[#121826] px-2.5 py-1 text-[10px] font-semibold text-[#CCFF00]">
          QUICK PROFILE SETUP
        </span>
      </div>

      {/* Athlete Name */}
      <div className="rounded-2xl border border-[#1E293B] bg-[#121826] p-4">
        <label className="block">
          <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-300">
            <span>Athlete Name</span>
            <span className="text-[10px] text-slate-500">Shown to scouts</span>
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            className="w-full rounded-xl border border-[#1E293B] bg-[#090D16] px-3.5 py-2.5 text-sm font-medium text-white outline-none transition-colors focus:border-[#CCFF00]"
          />
        </label>
      </div>

      {/* Primary Sport */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            1. Primary Sport
          </span>
          <span className="text-[11px] font-semibold text-[#CCFF00]">{sport}</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {SPORTS.map((item) => {
            const selected = sport === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSport(item.id)}
                className={`flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                  selected
                    ? 'border-[#CCFF00] bg-[#CCFF00]/10 shadow-[0_0_20px_rgba(204,255,0,0.16)]'
                    : 'border-[#1E293B] bg-[#121826] hover:border-slate-600'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="text-lg">{item.icon}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                      selected
                        ? 'bg-[#CCFF00] text-[#090D16]'
                        : 'bg-[#1E293B] text-slate-400'
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>
                <span className="font-display text-sm font-bold text-white">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Age Category */}
      <div className="space-y-2.5">
        <span className="block px-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
          2. Age Category
        </span>
        <div className="grid grid-cols-3 gap-2">
          {AGE_CATEGORIES.map((cat) => {
            const selected = ageCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setAgeCategory(cat)}
                className={`rounded-xl border px-2.5 py-3 text-center text-xs font-semibold transition-all ${
                  selected
                    ? 'border-[#00E5FF] bg-[#00E5FF]/15 text-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                    : 'border-[#1E293B] bg-[#121826] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Skill Level */}
      <div className="space-y-2.5">
        <span className="block px-1 text-xs font-semibold uppercase tracking-wider text-slate-300">
          3. Current Skill Level
        </span>
        <div className="grid grid-cols-3 gap-2">
          {SKILL_LEVELS.map((lvl) => {
            const selected = skillLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setSkillLevel(lvl)}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2.5 py-3 text-xs font-semibold transition-all ${
                  selected
                    ? 'border-[#FF5722] bg-[#FF5722]/15 text-[#FF5722] shadow-[0_0_15px_rgba(255,87,34,0.2)]'
                    : 'border-[#1E293B] bg-[#121826] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                {lvl === 'Beginner' && <Flame className="h-3.5 w-3.5" />}
                {lvl === 'District' && <Award className="h-3.5 w-3.5" />}
                {lvl === 'State' && <Sparkles className="h-3.5 w-3.5" />}
                <span>{lvl}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Launch Button */}
      <button
        type="submit"
        className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-[#CCFF00] py-4 font-display text-sm font-bold text-[#090D16] shadow-[0_0_28px_rgba(204,255,0,0.35)] transition-all hover:brightness-105 active:scale-[0.98]"
      >
        <span>Launch My Dashboard</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </button>
    </form>
  );
}
