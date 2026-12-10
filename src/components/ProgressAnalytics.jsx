import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  PlayCircle,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';

export default function ProgressAnalytics({
  athlete,
  chart7d,
  chart30d,
  skills,
  sessions,
}) {
  const [range, setRange] = useState('7d'); // '7d' | '30d'
  const [activeIndex, setActiveIndex] = useState(null);
  const [expandedSkill, setExpandedSkill] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  const series = range === '7d' ? chart7d : chart30d;
  const selectedIdx =
    activeIndex !== null && activeIndex < series.length ? activeIndex : series.length - 1;

  // Build SVG path geometry
  const chartGeo = useMemo(() => {
    const w = 320;
    const h = 148;
    const padX = 22;
    const padTop = 20;
    const padBottom = 26;

    const heights = series.map((d) => d.height);
    const minH = Math.min(...heights) - 0.04;
    const maxH = Math.max(...heights) + 0.03;
    const span = Math.max(0.05, maxH - minH);

    const points = series.map((d, i) => {
      const x =
        series.length === 1
          ? w / 2
          : padX + (i / (series.length - 1)) * (w - padX * 2);
      const y =
        padTop + (1 - (d.height - minH) / span) * (h - padTop - padBottom);
      return { ...d, x, y };
    });

    // Smooth cubic bezier path
    const buildPath = (pts) => {
      if (pts.length === 0) return '';
      if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = (p0.x + p1.x) / 2;
        d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(
          1
        )}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
      return d;
    };

    const linePath = buildPath(points);
    const lastPt = points[points.length - 1];
    const firstPt = points[0];
    const areaPath = `${linePath} L ${lastPt.x.toFixed(1)} ${h - padBottom} L ${firstPt.x.toFixed(
      1
    )} ${h - padBottom} Z`;

    return { w, h, padBottom, points, linePath, areaPath, minH, maxH };
  }, [series]);

  const activePoint = chartGeo.points[selectedIdx];

  return (
    <div className="animate-spring-in space-y-4 px-4 pb-6 pt-3">
      {/* Performance Line/Area Chart Card */}
      <section className="rounded-3xl border border-[#1E293B] bg-[#121826] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-[#CCFF00]" />
              <h2 className="font-display text-sm font-bold text-white">Jump Height Trajectory</h2>
            </div>
            <p className="text-[11px] text-slate-400">Tap any node to inspect session mark</p>
          </div>

          <div className="flex rounded-xl border border-[#1E293B] bg-[#090D16] p-0.5">
            {[
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setRange(tab.id);
                  setActiveIndex(null);
                }}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  range === tab.id
                    ? 'bg-[#CCFF00] text-[#090D16]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Node Readout Pill */}
        {activePoint && (
          <div className="mb-2 flex items-center justify-between rounded-xl border border-[#1E293B] bg-[#090D16] px-3 py-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 text-[#00E5FF]" />
              <span className="text-xs font-semibold text-white">{activePoint.date}</span>
              <span className="text-[11px] text-slate-400">• {activePoint.note}</span>
            </div>
            <span className="font-mono-num text-sm font-bold text-[#CCFF00]">
              {activePoint.height.toFixed(2)}m
            </span>
          </div>
        )}

        {/* Interactive SVG Chart */}
        <svg viewBox={`0 0 ${chartGeo.w} ${chartGeo.h}`} className="w-full overflow-visible">
          <defs>
            <linearGradient id="limeArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CCFF00" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#CCFF00" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal reference gridlines */}
          {[0.25, 0.55, 0.85].map((ratio, idx) => {
            const y = 20 + ratio * (chartGeo.h - 46);
            return (
              <line
                key={idx}
                x1="16"
                y1={y}
                x2={chartGeo.w - 16}
                y2={y}
                stroke="#1E293B"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            );
          })}

          {/* Area fill */}
          <path d={chartGeo.areaPath} fill="url(#limeArea)" />

          {/* Main Smooth Curve */}
          <path
            d={chartGeo.linePath}
            fill="none"
            stroke="#CCFF00"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Vertical Drop Line for Active Point */}
          {activePoint && (
            <line
              x1={activePoint.x}
              y1={activePoint.y}
              x2={activePoint.x}
              y2={chartGeo.h - chartGeo.padBottom}
              stroke="#00E5FF"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          )}

          {/* Interactive Data Points */}
          {chartGeo.points.map((pt, i) => {
            const isSelected = i === selectedIdx;
            return (
              <g
                key={pt.id}
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => setActiveIndex(i)}
                className="cursor-pointer"
              >
                {/* Invisible wider hit target */}
                <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                {isSelected && (
                  <circle cx={pt.x} cy={pt.y} r="8" fill="#00E5FF" opacity="0.22" />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? '4.8' : '3.4'}
                  fill={isSelected ? '#00E5FF' : '#CCFF00'}
                  stroke="#090D16"
                  strokeWidth="1.6"
                />
                <text
                  x={pt.x}
                  y={chartGeo.h - 6}
                  textAnchor="middle"
                  fill={isSelected ? '#00E5FF' : '#64748B'}
                  fontSize="8.5"
                  fontWeight={isSelected ? '700' : '500'}
                  fontFamily="JetBrains Mono"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </section>

      {/* Skill Breakdown Horizontal Bars */}
      <section className="rounded-3xl border border-[#1E293B] bg-[#121826] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-white">AI Skill Breakdown</h2>
            <p className="text-[11px] text-slate-400">Tap any pillar for coaching cue</p>
          </div>
          <span className="font-mono-num rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-2 py-0.5 text-[10px] font-bold text-[#00E5FF]">
            OVR {athlete.aiSkillScore}/100
          </span>
        </div>

        <div className="space-y-2.5">
          {skills.map((skill) => {
            const score = athlete.hasSavedScan ? skill.postScanScore : skill.score;
            const metric = athlete.hasSavedScan ? skill.postScanMetric : skill.metric;
            const isExpanded = expandedSkill === skill.id;

            return (
              <div
                key={skill.id}
                className="rounded-2xl border border-[#1E293B] bg-[#090D16] p-3 transition-colors hover:border-slate-700"
              >
                <button
                  type="button"
                  onClick={() => setExpandedSkill(isExpanded ? null : skill.id)}
                  className="w-full text-left"
                >
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{skill.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-[11px] text-[#00E5FF]">{metric}</span>
                      <span className="font-mono-num font-bold text-[#CCFF00]">{score}%</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#121826]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#00E5FF] to-[#CCFF00] transition-all duration-700"
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="mt-2.5 flex items-start gap-2 border-t border-[#1E293B] pt-2 text-[11px] text-slate-300">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
                    <span>{skill.tip}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Session History Log */}
      <section className="rounded-3xl border border-[#1E293B] bg-[#121826] p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-display text-sm font-bold text-white">AI-Verified Session Log</h2>
            <p className="text-[11px] text-slate-400">Tap any clip for full jump telemetry</p>
          </div>
          <span className="font-mono-num text-[11px] font-semibold text-slate-400">
            {sessions.length} Clips
          </span>
        </div>

        <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {sessions.map((sess) => (
            <button
              key={sess.id}
              type="button"
              onClick={() => setSelectedSession(sess)}
              className="group flex w-full items-center justify-between rounded-2xl border border-[#1E293B] bg-[#090D16] p-3 text-left transition-all hover:border-[#00E5FF]/50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#00E5FF]/30 bg-[#00E5FF]/10 text-[#00E5FF] transition-transform group-hover:scale-105">
                  <PlayCircle className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white">{sess.title}</span>
                    {sess.verified && <CheckCircle2 className="h-3 w-3 text-[#00E5FF]" />}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400">{sess.timestamp}</div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono-num text-sm font-bold text-white">
                  {sess.height.toFixed(2)}m
                </div>
                <span
                  className={`font-mono-num inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                    sess.deltaType === 'up'
                      ? 'bg-[#CCFF00]/15 text-[#CCFF00]'
                      : 'bg-[#1E293B] text-slate-400'
                  }`}
                >
                  {sess.deltaType === 'up' && <ArrowUpRight className="h-2.5 w-2.5" />}
                  {sess.delta}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Session Telemetry Detail Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-4 backdrop-blur-sm sm:items-center">
          <div className="animate-slide-up w-full max-w-[440px] rounded-3xl border border-[#1E293B] bg-[#121826] p-5 shadow-2xl">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-2 py-0.5 text-[10px] font-semibold text-[#00E5FF]">
                  <Activity className="h-3 w-3" />
                  AI-Verified Video Telemetry
                </span>
                <h3 className="font-display mt-1.5 text-base font-bold text-white">
                  {selectedSession.title}
                </h3>
                <p className="text-xs text-slate-400">{selectedSession.timestamp}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="rounded-xl border border-[#1E293B] bg-[#090D16] p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4 grid grid-cols-4 gap-2 rounded-2xl border border-[#1E293B] bg-[#090D16] p-3 text-center">
              <div>
                <div className="text-[9px] uppercase text-slate-400">Height</div>
                <div className="font-mono-num mt-0.5 text-sm font-bold text-[#CCFF00]">
                  {selectedSession.height.toFixed(2)}m
                </div>
              </div>
              <div>
                <div className="text-[9px] uppercase text-slate-400">Speed</div>
                <div className="font-mono-num mt-0.5 text-sm font-bold text-white">
                  {selectedSession.speed}
                </div>
              </div>
              <div>
                <div className="text-[9px] uppercase text-slate-400">Angle</div>
                <div className="font-mono-num mt-0.5 text-sm font-bold text-white">
                  {selectedSession.angle}
                </div>
              </div>
              <div>
                <div className="text-[9px] uppercase text-slate-400">Margin</div>
                <div className="font-mono-num mt-0.5 text-sm font-bold text-[#00E5FF]">
                  {selectedSession.clearance}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#1E293B] bg-[#090D16] p-3 text-xs leading-relaxed text-slate-300">
              <span className="font-semibold text-[#00E5FF]">AI Breakdown: </span>
              {selectedSession.aiSummary}
            </div>

            <button
              type="button"
              onClick={() => setSelectedSession(null)}
              className="mt-4 w-full rounded-xl bg-[#CCFF00] py-2.5 text-xs font-bold text-[#090D16]"
            >
              Close Telemetry
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
