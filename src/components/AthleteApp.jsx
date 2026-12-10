import React from 'react';
import { BarChart3, Camera, Home, Users } from 'lucide-react';
import AthleteDashboard from './AthleteDashboard';
import AIJumpAnalyzer from './AIJumpAnalyzer';
import ProgressAnalytics from './ProgressAnalytics';
import FindCoach from './FindCoach';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'scanner', label: 'AI Scan', icon: Camera },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'coaches', label: 'Find Coach', icon: Users },
];

export default function AthleteApp({
  activeTab,
  onChangeTab,
  athlete,
  chart7d,
  chart30d,
  skills,
  sessions,
  onSaveScanResult,
  connectedCoaches,
  onConnectCoach,
}) {
  return (
    <div className="flex min-h-[calc(100dvh-106px)] flex-col justify-between">
      <main className="pb-20">
        {activeTab === 'dashboard' && (
          <AthleteDashboard
            athlete={athlete}
            onOpenScanner={() => onChangeTab('scanner')}
            onOpenProgress={() => onChangeTab('progress')}
          />
        )}

        {activeTab === 'scanner' && (
          <AIJumpAnalyzer athlete={athlete} onSaveResult={onSaveScanResult} />
        )}

        {activeTab === 'progress' && (
          <ProgressAnalytics
            athlete={athlete}
            chart7d={chart7d}
            chart30d={chart30d}
            skills={skills}
            sessions={sessions}
          />
        )}

        {activeTab === 'coaches' && (
          <FindCoach
            athlete={athlete}
            connectedCoaches={connectedCoaches}
            onConnectCoach={onConnectCoach}
          />
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav
        aria-label="Athlete App Navigation"
        className="fixed bottom-0 left-1/2 z-40 w-full max-w-[540px] -translate-x-1/2 border-t border-[#1E293B] bg-[#090D16]/95 px-2 py-2 backdrop-blur-xl"
      >
        <div className="grid grid-cols-4 gap-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isScanner = tab.id === 'scanner';

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-1.5 text-[10px] font-semibold transition-all ${
                  isActive
                    ? isScanner
                      ? 'bg-[#00E5FF]/15 text-[#00E5FF]'
                      : 'bg-[#CCFF00]/15 text-[#CCFF00]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon
                  className={`h-4 w-4 transition-transform ${
                    isActive ? 'scale-110' : ''
                  }`}
                />
                <span>{tab.label}</span>
                {isActive && (
                  <span
                    className={`absolute -top-2 h-0.5 w-8 rounded-full ${
                      isScanner ? 'bg-[#00E5FF]' : 'bg-[#CCFF00]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
