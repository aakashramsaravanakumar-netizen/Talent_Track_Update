import React from 'react';
import { Sparkles, User, ShieldCheck } from 'lucide-react';

const VIEWS = [
  { id: 'onboarding', label: 'Onboarding', icon: Sparkles },
  { id: 'athlete', label: 'Athlete App', icon: User },
  { id: 'coach', label: 'Coach Portal', icon: ShieldCheck },
];

export default function TopHeader({ activeView, onChangeView, hasUnreadUpdate }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#1E293B] bg-[#090D16]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[540px] flex-col gap-2.5 px-3.5 py-2.5">
        {/* Brand Row */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onChangeView('onboarding')}
            className="group flex items-center gap-2.5 text-left focus:outline-none"
          >
            <div className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-[#CCFF00]/40 bg-[#121826] shadow-[0_0_16px_rgba(204,255,0,0.16)] transition-transform group-hover:scale-105">
              <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none">
                <path
                  d="M4 20C9 20 11 8 17 8C20.5 8 22 11.5 24 14"
                  stroke="#CCFF00"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M4 13H24"
                  stroke="#00E5FF"
                  strokeWidth="1.5"
                  strokeDasharray="2.5 2.5"
                  strokeLinecap="round"
                />
                <circle cx="17" cy="8" r="2.2" fill="#CCFF00" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-base font-bold tracking-tight text-white">
                  Talent <span className="text-[#CCFF00]">Track</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-[#00E5FF]">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00E5FF]" />
                  AI Live
                </span>
              </div>
              <p className="text-[10px] font-medium text-slate-400">
                Performance &amp; Scouting OS
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 rounded-full border border-[#1E293B] bg-[#121826] px-2.5 py-1">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#CCFF00]" />
            <span className="font-mono-num text-[10px] font-semibold text-slate-300">
              CV v2.4
            </span>
          </div>
        </div>

        {/* 3-Way View Switcher */}
        <nav
          aria-label="Prototype View Switcher"
          className="grid grid-cols-3 gap-1 rounded-xl border border-[#1E293B] bg-[#121826] p-1"
        >
          {VIEWS.map((view) => {
            const Icon = view.icon;
            const isActive = activeView === view.id;
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => onChangeView(view.id)}
                className={`relative flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-[#CCFF00] text-[#090D16] shadow-[0_0_16px_rgba(204,255,0,0.3)]'
                    : 'text-slate-400 hover:bg-[#1E293B]/60 hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{view.label}</span>
                {view.id === 'athlete' && hasUnreadUpdate && !isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00E5FF]" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
