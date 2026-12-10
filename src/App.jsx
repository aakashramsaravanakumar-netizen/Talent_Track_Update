import React, { useCallback, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import TopHeader from './components/TopHeader';
import OnboardingView from './components/OnboardingView';
import AthleteApp from './components/AthleteApp';
import CoachPortal from './components/CoachPortal';
import {
  INITIAL_ATHLETE,
  INITIAL_CHART_30D,
  INITIAL_CHART_7D,
  INITIAL_ROSTER,
  INITIAL_SESSIONS,
  INITIAL_SKILLS,
} from './data/mockData';

export default function App() {
  const [activeView, setActiveView] = useState('onboarding'); // 'onboarding' | 'athlete' | 'coach'
  const [athleteTab, setAthleteTab] = useState('dashboard'); // 'dashboard' | 'scanner' | 'progress' | 'coaches'

  const [athlete, setAthlete] = useState(INITIAL_ATHLETE);
  const [chart7d, setChart7d] = useState(INITIAL_CHART_7D);
  const [chart30d, setChart30d] = useState(INITIAL_CHART_30D);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [connectedCoaches, setConnectedCoaches] = useState({});

  const [coachProfile, setCoachProfile] = useState({
    name: 'Coach Vikramaditya Nair',
    club: 'Anna University Athletics',
  });
  const [roster, setRoster] = useState(INITIAL_ROSTER);
  const [nominations, setNominations] = useState({});

  const [toast, setToast] = useState(null);
  const [hasUnreadUpdate, setHasUnreadUpdate] = useState(false);

  const showToast = useCallback((message) => {
    const id = Date.now();
    setToast({ id, message });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3200);
  }, []);

  const handleCompleteOnboardingAthlete = (profile) => {
    setAthlete((prev) => ({
      ...prev,
      name: profile.name,
      sport: profile.sport,
      ageCategory: profile.ageCategory,
      skillLevel: profile.skillLevel,
    }));
    setActiveView('athlete');
    setAthleteTab('dashboard');
    showToast(`Welcome ${profile.name}! Your ${profile.sport} dashboard is live.`);
  };

  const handleLaunchCoach = (coach) => {
    setCoachProfile({
      name: coach.name || 'Coach Vikramaditya Nair',
      club: coach.club || 'Anna University Athletics',
    });
    setActiveView('coach');
    showToast('Coach Scouting Portal launched.');
  };

  const handleSaveScanResult = (result) => {
    setAthlete((prev) => ({
      ...prev,
      personalBest: Math.max(prev.personalBest, result.height),
      lastSession: result.height,
      aiSkillScore: Math.min(99, prev.aiSkillScore + (prev.hasSavedScan ? 0 : 4)),
      hasSavedScan: true,
    }));

    setChart7d((prev) => {
      const updated = prev.slice(0, -1);
      return [
        ...updated,
        {
          id: 'd7-new',
          date: 'Dec 10',
          label: 'Today',
          height: result.height,
          note: 'AI Scan • New Personal Best!',
        },
      ];
    });

    setChart30d((prev) => {
      const hasToday = prev.some((p) => p.id === 'm-today');
      if (hasToday) return prev;
      return [
        ...prev,
        {
          id: 'm-today',
          date: 'Dec 10',
          label: 'Dec 10',
          height: result.height,
          note: 'AI Verified Personal Best',
        },
      ];
    });

    setSessions((prev) => {
      const newSess = {
        id: `sess-${Date.now()}`,
        title: 'AI Jump Scan • Fosbury Flop',
        timestamp: 'Just Now • AI Camera',
        height: result.height,
        delta: '+4cm',
        deltaType: 'up',
        speed: result.speed,
        angle: result.angle,
        clearance: result.clearance,
        aiSummary: result.tip,
        verified: true,
      };
      return [newSess, ...prev];
    });

    setHasUnreadUpdate(true);
    showToast('Jump saved (1.96m PB)! Dashboard & Progress charts updated.');
  };

  const handleConnectCoach = (coachId, payload) => {
    setConnectedCoaches((prev) => ({
      ...prev,
      [coachId]: payload,
    }));
    showToast(
      payload.shareAICard
        ? 'Training request + AI Performance Card sent!'
        : 'Training request sent to coach!'
    );
  };

  const handleRecruitAthlete = (prospect) => {
    setRoster((prev) => {
      if (prev.some((r) => r.id === prospect.id)) return prev;
      return [
        {
          ...prospect,
          status: 'Invited • On Roster',
        },
        ...prev,
      ];
    });
    showToast(`Training invite sent to ${prospect.name} & added to My Roster!`);
  };

  const handleNominateAthlete = (compId, athleteObj) => {
    setNominations((prev) => {
      const existing = prev[compId] || [];
      if (existing.includes(athleteObj.id)) {
        return prev;
      }
      return {
        ...prev,
        [compId]: [...existing, athleteObj.id],
      };
    });
    showToast(`${athleteObj.name} (PB ${athleteObj.pb.toFixed(2)}m) nominated!`);
  };

  const handleChangeView = (view) => {
    setActiveView(view);
    if (view === 'athlete') {
      setHasUnreadUpdate(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#090D16] text-[#F8FAFC]">
      {/* Subtle Ambient Stadium Glow on Desktop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-80 w-[560px] -translate-x-1/2 rounded-full bg-[#00E5FF]/[0.05] blur-[120px]" />
        <div className="absolute bottom-0 left-1/2 h-72 w-[520px] -translate-x-1/2 rounded-full bg-[#CCFF00]/[0.04] blur-[120px]" />
      </div>

      <TopHeader
        activeView={activeView}
        onChangeView={handleChangeView}
        hasUnreadUpdate={hasUnreadUpdate}
      />

      {/* Mobile-First Centered App Shell */}
      <div className="relative z-10 mx-auto max-w-[540px]">
        {activeView === 'onboarding' && (
          <OnboardingView
            athleteProfile={athlete}
            onCompleteAthlete={handleCompleteOnboardingAthlete}
            onLaunchCoach={handleLaunchCoach}
          />
        )}

        {activeView === 'athlete' && (
          <AthleteApp
            activeTab={athleteTab}
            onChangeTab={setAthleteTab}
            athlete={athlete}
            chart7d={chart7d}
            chart30d={chart30d}
            skills={INITIAL_SKILLS}
            sessions={sessions}
            onSaveScanResult={handleSaveScanResult}
            connectedCoaches={connectedCoaches}
            onConnectCoach={handleConnectCoach}
          />
        )}

        {activeView === 'coach' && (
          <CoachPortal
            coachProfile={coachProfile}
            roster={roster}
            onRecruitAthlete={handleRecruitAthlete}
            nominations={nominations}
            onNominateAthlete={handleNominateAthlete}
            onShowToast={showToast}
          />
        )}
      </div>

      {/* Confirmation Toast */}
      {toast && (
        <div className="pointer-events-none fixed bottom-20 left-1/2 z-50 w-[90%] max-w-[420px] -translate-x-1/2">
          <div className="animate-spring-in flex items-center gap-2.5 rounded-2xl border border-[#CCFF00]/50 bg-[#121826]/95 px-4 py-3 shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-xl">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#CCFF00]" />
            <span className="text-xs font-semibold text-white">{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
