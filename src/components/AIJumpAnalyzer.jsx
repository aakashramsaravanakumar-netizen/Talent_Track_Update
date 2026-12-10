import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Crosshair,
  Film,
  Play,
  RotateCcw,
  Save,
  ScanLine,
  Sparkles,
  Upload,
  Zap,
} from 'lucide-react';
import { SAMPLE_UPLOAD_CLIPS } from '../data/mockData';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function getAthletePose(progress, isScanning) {
  // Idle poised stance before scan starts
  if (!isScanning && progress === 0) {
    return {
      head: [54, 135],
      shoulder: [51, 151],
      elbow: [63, 161],
      hand: [72, 155],
      hip: [48, 178],
      knee1: [53, 199],
      ankle1: [50, 222],
      knee2: [43, 200],
      ankle2: [38, 222],
    };
  }

  // Stage 1: Approach sprint (0 -> 0.38)
  if (progress <= 0.38) {
    const u = progress / 0.38;
    const x = lerp(50, 152, u);
    const stride = Math.sin(u * Math.PI * 5);
    const bounce = Math.abs(Math.cos(u * Math.PI * 5)) * 4;
    const hipY = 177 - bounce;
    return {
      head: [x + 11, hipY - 41],
      shoulder: [x + 6, hipY - 26],
      elbow: [x - 4 + stride * 9, hipY - 14],
      hand: [x + 6 + stride * 13, hipY - 12],
      hip: [x, hipY],
      knee1: [x + 6 + stride * 12, hipY + 21],
      ankle1: [x + 2 + stride * 16, 222 - Math.max(0, stride * 8)],
      knee2: [x - 4 - stride * 12, hipY + 21],
      ankle2: [x - 6 - stride * 16, 222 - Math.max(0, -stride * 8)],
    };
  }

  // Stage 2: Fosbury Flop flight over the bar (0.38 -> 0.80)
  if (progress <= 0.8) {
    const u = (progress - 0.38) / 0.42;
    const hipX = lerp(152, 248, u);
    const arcLift = Math.sin(u * Math.PI);
    const hipY = 176 - arcLift * 63; // peaks at y=113, nicely above bar at y=132

    // Body rotates from upright (-90deg) -> arched horizontal over bar -> head down landing
    const archPhase = Math.sin(u * Math.PI);
    const heelSnap = u > 0.56 ? Math.min(1, (u - 0.56) / 0.25) : 0;

    const shoulderX = lerp(hipX + 4, hipX - 24, Math.min(1, u * 1.45));
    const shoulderY = hipY + lerp(-26, 8, Math.min(1, u * 1.5)) + archPhase * 4;

    const headX = shoulderX - lerp(0, 13, Math.min(1, u * 1.4));
    const headY = shoulderY + lerp(-15, 7, Math.min(1, u * 1.4));

    const kneeX = lerp(hipX + 8, hipX + 22, Math.min(1, u * 1.3));
    const kneeY = hipY + lerp(19, 8 - heelSnap * 14, Math.min(1, u * 1.4));

    const ankleX = kneeX + lerp(-4, 15, Math.min(1, u * 1.25));
    const ankleY = kneeY + lerp(22, 14 - heelSnap * 26, Math.min(1, u * 1.3));

    return {
      head: [headX, headY],
      shoulder: [shoulderX, shoulderY],
      elbow: [shoulderX + 6, shoulderY - 11],
      hand: [shoulderX + 14, shoulderY - 14],
      hip: [hipX, hipY],
      knee1: [kneeX, kneeY],
      ankle1: [ankleX, ankleY],
      knee2: [kneeX - 5, kneeY + 4],
      ankle2: [ankleX - 6, ankleY + 4],
    };
  }

  // Stage 3: Safe mat landing (0.80 -> 1.0)
  const u = (progress - 0.8) / 0.2;
  const hipX = lerp(248, 272, u);
  const hipY = lerp(164, 179, u);
  return {
    head: [hipX - 24, hipY - 10],
    shoulder: [hipX - 15, hipY - 2],
    elbow: [hipX - 6, hipY - 12],
    hand: [hipX + 3, hipY - 14],
    hip: [hipX, hipY],
    knee1: [hipX + 14, hipY - 15],
    ankle1: [hipX + 26, hipY - 4],
    knee2: [hipX + 10, hipY - 12],
    ankle2: [hipX + 22, hipY - 1],
  };
}

export default function AIJumpAnalyzer({ athlete, onSaveResult }) {
  const [inputMode, setInputMode] = useState('live'); // 'live' | 'upload'
  const [selectedClip, setSelectedClip] = useState(SAMPLE_UPLOAD_CLIPS[0]);
  const [horizonAngle, setHorizonAngle] = useState(0.4);
  const [scanState, setScanState] = useState('idle'); // 'idle' | 'scanning' | 'complete'
  const [progress, setProgress] = useState(0);
  const [savedThisRun, setSavedThisRun] = useState(false);

  const animRef = useRef(null);

  // Subtle realistic camera gyro breathing when live
  useEffect(() => {
    if (inputMode !== 'live' || scanState === 'scanning') return;
    const id = setInterval(() => {
      setHorizonAngle(Number((Math.sin(Date.now() / 1100) * 0.8).toFixed(1)));
    }, 180);
    return () => clearInterval(id);
  }, [inputMode, scanState]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const startAIScan = () => {
    if (scanState === 'scanning') return;
    setSavedThisRun(false);
    setScanState('scanning');
    setProgress(0);

    const duration = 3000;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const p = Math.min(elapsed / duration, 1);
      setProgress(p);
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        setScanState('complete');
      }
    };
    animRef.current = requestAnimationFrame(tick);
  };

  const resetScanner = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setScanState('idle');
    setProgress(0);
    setSavedThisRun(false);
  };

  const handleSaveLog = () => {
    if (savedThisRun) return;
    setSavedThisRun(true);
    onSaveResult({
      height: 1.96,
      speed: '6.9 m/s',
      angle: '34°',
      clearance: '+4.2 cm',
      tip: 'Great arch over the bar! Tuck your heels 0.1s earlier to clear 2.00m.',
    });
  };

  const pose = getAthletePose(progress, scanState === 'scanning');
  const stageLabel =
    progress < 0.38
      ? '01 • LOCKING APPROACH VELOCITY'
      : progress < 0.8
      ? '02 • TRACKING FOSBURY FLOP ARC'
      : '03 • MEASURING BAR CLEARANCE';

  // Parabolic arc samples drawn progressively during jump
  const arcReveal = Math.max(0, Math.min(1, (progress - 0.38) / 0.42));
  const arcTotalLen = 195;
  const arcOffset = arcTotalLen * (1 - arcReveal);

  const showSkeletalOverlay = scanState === 'scanning' || scanState === 'complete';
  const showRuler = (scanState === 'scanning' && progress >= 0.56) || scanState === 'complete';

  return (
    <div className="animate-spring-in space-y-3.5 px-4 pb-6 pt-3">
      {/* Mode Toggle */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#1E293B] bg-[#121826] p-1">
        <button
          type="button"
          onClick={() => {
            setInputMode('live');
            resetScanner();
          }}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
            inputMode === 'live'
              ? 'bg-[#00E5FF] text-[#090D16] shadow-[0_0_16px_rgba(0,229,255,0.3)]'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Camera className="h-3.5 w-3.5" />
          Live Camera Simulation
        </button>
        <button
          type="button"
          onClick={() => {
            setInputMode('upload');
            resetScanner();
          }}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
            inputMode === 'upload'
              ? 'bg-[#00E5FF] text-[#090D16] shadow-[0_0_16px_rgba(0,229,255,0.3)]'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Upload className="h-3.5 w-3.5" />
          Upload Practice Video
        </button>
      </div>

      {/* Upload Practice Video Selector Bar */}
      {inputMode === 'upload' && (
        <div className="animate-spring-in rounded-2xl border border-[#1E293B] bg-[#121826] p-3">
          <div className="mb-2 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-slate-300">Select Practice Clip</span>
            <span className="font-mono-num text-[#00E5FF]">MP4 / MOV • AUTO-CALIBRATED</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SAMPLE_UPLOAD_CLIPS.map((clip) => {
              const active = selectedClip.id === clip.id;
              return (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => {
                    setSelectedClip(clip);
                    resetScanner();
                  }}
                  className={`flex items-start gap-2 rounded-xl border p-2.5 text-left transition-all ${
                    active
                      ? 'border-[#00E5FF] bg-[#00E5FF]/10'
                      : 'border-[#1E293B] bg-[#090D16] hover:border-slate-600'
                  }`}
                >
                  <Film
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      active ? 'text-[#00E5FF]' : 'text-slate-500'
                    }`}
                  />
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-semibold text-white">{clip.name}</div>
                    <div className="font-mono-num text-[10px] text-slate-400">
                      {clip.fps} • Bar {clip.targetBar}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Smartphone Viewfinder Frame */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-[#1E293B] bg-[#05080F] shadow-[0_20px_50px_rgba(0,0,0,0.65)]">
        {/* Top Viewfinder HUD */}
        <div className="flex items-center justify-between border-b border-[#1E293B]/80 bg-[#090D16]/85 px-3.5 py-2 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                scanState === 'scanning'
                  ? 'animate-ping bg-[#FF5722]'
                  : scanState === 'complete'
                  ? 'bg-[#CCFF00]'
                  : 'animate-pulse bg-[#00E5FF]'
              }`}
            />
            <span className="font-mono-num text-[10px] font-bold tracking-wider text-white">
              {inputMode === 'live' ? 'CAM 01 • 120FPS' : selectedClip.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono-num rounded border border-[#1E293B] bg-[#121826] px-1.5 py-0.5 text-[10px] text-[#00E5FF]">
              LVL {horizonAngle > 0 ? `+${horizonAngle}°` : `${horizonAngle}°`}
            </span>
            <button
              type="button"
              onClick={() => setHorizonAngle(0)}
              title="Calibrate Horizon Level"
              className="rounded border border-[#1E293B] bg-[#121826] p-1 text-slate-300 hover:border-[#00E5FF] hover:text-[#00E5FF]"
            >
              <Crosshair className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Camera Stage with Rule-of-Thirds & SVG Athlete */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-b from-[#090D16] via-[#0D1526] to-[#090D16]">
          {/* Rule-of-thirds gridlines */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/3 top-0 h-full w-px bg-white/10" />
            <div className="absolute left-2/3 top-0 h-full w-px bg-white/10" />
            <div className="absolute left-0 top-1/3 h-px w-full bg-white/10" />
            <div className="absolute left-0 top-2/3 h-px w-full bg-white/10" />

            {/* Corner Reticles */}
            <div className="absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-[#00E5FF]/60" />
            <div className="absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-[#00E5FF]/60" />
            <div className="absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-[#00E5FF]/60" />
            <div className="absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-[#00E5FF]/60" />

            {/* Angle / Horizon Level Indicator */}
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 opacity-60">
              <div
                className="h-[1.5px] w-20 bg-[#00E5FF] transition-transform duration-200"
                style={{ transform: `rotate(${horizonAngle}deg)` }}
              />
            </div>
          </div>

          {/* Glowing Cyan Laser Scan Sweep during AI Analysis */}
          {scanState === 'scanning' && (
            <>
              <div
                className="pointer-events-none absolute inset-y-0 z-20 w-1 bg-[#00E5FF] shadow-[0_0_24px_6px_rgba(0,229,255,0.75)]"
                style={{
                  animation: 'laserSweep 1.5s ease-in-out infinite',
                }}
              />
              <div
                className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-[#00E5FF]/50 shadow-[0_0_14px_rgba(0,229,255,0.65)]"
                style={{
                  animation: 'laserScanVertical 1.8s ease-in-out infinite',
                }}
              />
            </>
          )}

          {/* Main Arena & Athlete SVG */}
          <svg viewBox="0 0 360 265" className="relative z-10 h-full w-full">
            <defs>
              <linearGradient id="matGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
              </linearGradient>
              <filter id="cyanGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Synthetic Track Runway */}
            <rect x="0" y="222" width="360" height="43" fill="#131B2E" />
            <line x1="0" y1="222" x2="360" y2="222" stroke="#334155" strokeWidth="1.5" />
            {/* Takeoff Zone Marker */}
            <rect x="142" y="222" width="22" height="4" fill="#CCFF00" opacity="0.85" />
            <text
              x="153"
              y="238"
              textAnchor="middle"
              fill="#64748B"
              fontSize="7.5"
              fontFamily="JetBrains Mono"
            >
              TAKEOFF
            </text>

            {/* Landing Mat */}
            <rect
              x="208"
              y="186"
              width="118"
              height="36"
              rx="5"
              fill="url(#matGrad)"
              stroke="#38BDF8"
              strokeOpacity="0.35"
              strokeWidth="1.2"
            />
            <text
              x="267"
              y="207"
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="8"
              fontWeight="600"
              fontFamily="Space Grotesk"
              opacity="0.7"
            >
              LANDING PIT
            </text>

            {/* High Jump Standards */}
            <rect x="192" y="122" width="4" height="100" fill="#475569" rx="1" />
            <rect x="246" y="122" width="4" height="100" fill="#475569" rx="1" />

            {/* Crossbar at 1.96m (y = 132) */}
            <line
              x1="186"
              y1="132"
              x2="256"
              y2="132"
              stroke="#CCFF00"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <rect x="258" y="124" width="36" height="15" rx="4" fill="#121826" stroke="#CCFF00" strokeWidth="1" />
            <text
              x="276"
              y="134"
              textAnchor="middle"
              fill="#CCFF00"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="JetBrains Mono"
            >
              1.96m
            </text>

            {/* Dotted Parabolic Flight-Arc Curve */}
            {showSkeletalOverlay && (
              <path
                d="M 152 176 Q 200 50 248 176"
                fill="none"
                stroke="#00E5FF"
                strokeWidth="2.2"
                strokeDasharray="5 5"
                strokeDashoffset={scanState === 'complete' ? 0 : arcOffset}
                filter="url(#cyanGlow)"
              />
            )}

            {/* Horizontal Laser Ruler measuring peak hip clearance */}
            {showRuler && (
              <g filter="url(#cyanGlow)">
                <line
                  x1="145"
                  y1="113"
                  x2="295"
                  y2="113"
                  stroke="#00E5FF"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
                {/* Vertical clearance arrow between y=113 and bar y=132 */}
                <line x1="200" y1="113" x2="200" y2="132" stroke="#CCFF00" strokeWidth="2" />
                <circle cx="200" cy="113" r="2.5" fill="#CCFF00" />
                <rect x="148" y="92" width="104" height="16" rx="4" fill="#090D16" stroke="#00E5FF" strokeWidth="1.2" />
                <text
                  x="200"
                  y="102.5"
                  textAnchor="middle"
                  fill="#00E5FF"
                  fontSize="8"
                  fontWeight="700"
                  fontFamily="JetBrains Mono"
                >
                  CLEARANCE +4.2 cm
                </text>
              </g>
            )}

            {/* Stylized Athlete Silhouette */}
            <g>
              {/* Back/Trailing leg */}
              <polyline
                points={`${pose.hip[0]},${pose.hip[1]} ${pose.knee2[0]},${pose.knee2[1]} ${pose.ankle2[0]},${pose.ankle2[1]}`}
                fill="none"
                stroke="#64748B"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Torso */}
              <line
                x1={pose.hip[0]}
                y1={pose.hip[1]}
                x2={pose.shoulder[0]}
                y2={pose.shoulder[1]}
                stroke="#E2E8F0"
                strokeWidth="8.5"
                strokeLinecap="round"
              />
              {/* Lead leg */}
              <polyline
                points={`${pose.hip[0]},${pose.hip[1]} ${pose.knee1[0]},${pose.knee1[1]} ${pose.ankle1[0]},${pose.ankle1[1]}`}
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Arm */}
              <polyline
                points={`${pose.shoulder[0]},${pose.shoulder[1]} ${pose.elbow[0]},${pose.elbow[1]} ${pose.hand[0]},${pose.hand[1]}`}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Head */}
              <circle cx={pose.head[0]} cy={pose.head[1]} r="7" fill="#F8FAFC" />
            </g>

            {/* AI Cyan Skeletal Tracking Overlay */}
            {showSkeletalOverlay && (
              <g filter="url(#cyanGlow)">
                {/* Bone lines */}
                <line
                  x1={pose.head[0]}
                  y1={pose.head[1]}
                  x2={pose.shoulder[0]}
                  y2={pose.shoulder[1]}
                  stroke="#00E5FF"
                  strokeWidth="1.6"
                />
                <line
                  x1={pose.shoulder[0]}
                  y1={pose.shoulder[1]}
                  x2={pose.hip[0]}
                  y2={pose.hip[1]}
                  stroke="#00E5FF"
                  strokeWidth="1.8"
                />
                <polyline
                  points={`${pose.hip[0]},${pose.hip[1]} ${pose.knee1[0]},${pose.knee1[1]} ${pose.ankle1[0]},${pose.ankle1[1]}`}
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth="1.6"
                />
                <polyline
                  points={`${pose.shoulder[0]},${pose.shoulder[1]} ${pose.elbow[0]},${pose.elbow[1]} ${pose.hand[0]},${pose.hand[1]}`}
                  fill="none"
                  stroke="#00E5FF"
                  strokeWidth="1.4"
                />

                {/* Joint Dots (Ankles, Knees, Hips, Shoulders, Head) */}
                {[
                  pose.head,
                  pose.shoulder,
                  pose.hip,
                  pose.knee1,
                  pose.ankle1,
                  pose.knee2,
                  pose.ankle2,
                ].map(([jx, jy], idx) => (
                  <g key={idx}>
                    <circle cx={jx} cy={jy} r="5.5" fill="#00E5FF" opacity="0.25" />
                    <circle cx={jx} cy={jy} r="2.8" fill="#CCFF00" stroke="#090D16" strokeWidth="0.8" />
                  </g>
                ))}
              </g>
            )}
          </svg>

          {/* Bottom Viewfinder Telemetry Strip */}
          <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between bg-gradient-to-t from-[#090D16] via-[#090D16]/85 to-transparent px-3.5 pb-2.5 pt-6">
            <div className="flex items-center gap-2">
              <ScanLine className="h-3.5 w-3.5 text-[#00E5FF]" />
              <span className="font-mono-num text-[10px] font-semibold text-[#00E5FF]">
                {scanState === 'idle' && 'READY • BAR HEIGHT 1.96m'}
                {scanState === 'scanning' && stageLabel}
                {scanState === 'complete' && 'AI TELEMETRY LOCKED • 1.96m CLEARED'}
              </span>
            </div>
            {scanState === 'scanning' && (
              <span className="font-mono-num text-[10px] font-bold text-[#CCFF00]">
                {Math.round(progress * 100)}%
              </span>
            )}
          </div>
        </div>

        {/* Scan Progress Bar */}
        {scanState === 'scanning' && (
          <div className="h-1.5 w-full bg-[#090D16]">
            <div
              className="h-full bg-gradient-to-r from-[#00E5FF] to-[#CCFF00] transition-all duration-75"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Primary Control Bar */}
      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={startAIScan}
          disabled={scanState === 'scanning'}
          className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-sm font-bold transition-all active:scale-[0.98] ${
            scanState === 'scanning'
              ? 'cursor-wait border border-[#00E5FF]/50 bg-[#00E5FF]/15 text-[#00E5FF]'
              : 'bg-[#CCFF00] text-[#090D16] shadow-[0_0_24px_rgba(204,255,0,0.3)] hover:brightness-105'
          }`}
        >
          {scanState === 'scanning' ? (
            <>
              <ScanLine className="h-4 w-4 animate-pulse" />
              <span>Analyzing Jump Biomechanics...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>{scanState === 'complete' ? 'Replay AI Scan' : 'Start AI Scan'}</span>
            </>
          )}
        </button>

        {scanState !== 'idle' && (
          <button
            type="button"
            onClick={resetScanner}
            title="Reset Camera Frame"
            className="flex items-center justify-center rounded-2xl border border-[#1E293B] bg-[#121826] px-4 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Animated Results Drawer (slides up smoothly on completion) */}
      {scanState === 'complete' && (
        <section className="animate-slide-up rounded-3xl border border-[#CCFF00]/40 bg-[#121826] p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          <div className="mb-3.5 flex items-start justify-between gap-2">
            <div>
              <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#CCFF00] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#090D16] shadow-[0_0_16px_rgba(204,255,0,0.4)]">
                <Zap className="h-3 w-3 fill-current" />
                NEW PERSONAL BEST!
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono-num text-3xl font-bold text-white">1.96m</span>
                <span className="font-mono-num text-xs font-semibold text-[#CCFF00]">
                  (+4cm vs {athlete.hasSavedScan ? '1.92m prev' : `${athlete.personalBest.toFixed(2)}m PB`})
                </span>
              </div>
            </div>

            <span className="rounded-xl border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-2.5 py-1 text-[10px] font-semibold text-[#00E5FF]">
              AI Verified ✓
            </span>
          </div>

          {/* Telemetry Breakdown Grid */}
          <div className="mb-3.5 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-[#1E293B] bg-[#090D16] p-2.5 text-center">
              <div className="text-[10px] font-medium text-slate-400">Takeoff Speed</div>
              <div className="font-mono-num mt-0.5 text-sm font-bold text-[#00E5FF]">6.9 m/s</div>
            </div>
            <div className="rounded-xl border border-[#1E293B] bg-[#090D16] p-2.5 text-center">
              <div className="text-[10px] font-medium text-slate-400">Takeoff Angle</div>
              <div className="font-mono-num mt-0.5 text-sm font-bold text-white">34°</div>
            </div>
            <div className="rounded-xl border border-[#1E293B] bg-[#090D16] p-2.5 text-center">
              <div className="text-[10px] font-medium text-slate-400">Bar Margin</div>
              <div className="font-mono-num mt-0.5 text-sm font-bold text-[#CCFF00]">+4.2 cm</div>
            </div>
          </div>

          {/* Actionable AI Tip */}
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[#00E5FF]/25 bg-[#090D16] p-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#00E5FF]" />
            <p className="text-xs leading-relaxed text-slate-200">
              <span className="font-semibold text-[#00E5FF]">Actionable AI Tip: </span>
              &ldquo;Great arch over the bar! Tuck your heels 0.1s earlier to clear 2.00m.&rdquo;
            </p>
          </div>

          {/* Save to Daily Log Button */}
          <button
            type="button"
            onClick={handleSaveLog}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 font-display text-sm font-bold transition-all active:scale-[0.98] ${
              savedThisRun
                ? 'border border-[#CCFF00]/40 bg-[#CCFF00]/15 text-[#CCFF00]'
                : 'bg-[#CCFF00] text-[#090D16] shadow-[0_0_24px_rgba(204,255,0,0.3)] hover:brightness-105'
            }`}
          >
            {savedThisRun ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Saved to Daily Log &amp; Dashboard Updated ✓</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save to Daily Log</span>
              </>
            )}
          </button>
        </section>
      )}
    </div>
  );
}
