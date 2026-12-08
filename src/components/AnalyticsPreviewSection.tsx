import { motion } from 'motion/react';
import { useState } from 'react';
import { DashboardAnalytics, InsightsData } from '../types/api';

interface AnalyticsPreviewSectionProps {
  analytics: DashboardAnalytics | null;
  insights: InsightsData | null;
}

type ChartMode = 'attendance' | 'departments' | 'growth' | 'achievements';

const ATTENDANCE_SERIES = [
  { label: 'Wk 1', value: 87.2 },
  { label: 'Wk 2', value: 88.6 },
  { label: 'Wk 3', value: 88.1 },
  { label: 'Wk 4', value: 89.4 },
  { label: 'Wk 5', value: 90.2 },
  { label: 'Wk 6', value: 91.5 },
];

const GROWTH_SERIES = [
  { label: '2021', value: 8900 },
  { label: '2022', value: 10450 },
  { label: '2023', value: 11820 },
  { label: '2024', value: 13100 },
  { label: '2025', value: 13940 },
  { label: '2026', value: 14582 },
];

const ACHIEVEMENT_SERIES = [
  { label: 'Top Performer', count: 112, color: '#6366F1' },
  { label: 'Perfect Attendance', count: 84, color: '#14B8A6' },
  { label: 'Innovation Champion', count: 58, color: '#F59E0B' },
  { label: 'Fast Learner', count: 49, color: '#E76F51' },
  { label: 'Coding Expert', count: 39, color: '#14B8A6' },
];

function TrendSvg({
  data,
  stroke,
  min,
  max,
  unit,
}: {
  data: { label: string; value: number }[];
  stroke: string;
  min: number;
  max: number;
  unit: string;
}) {
  const w = 520;
  const h = 180;
  const px = 28;
  const py = 22;
  const uw = w - px * 2;
  const uh = h - py * 2;

  const pts = data.map((d, i) => {
    const x = px + (i / (data.length - 1)) * uw;
    const norm = (d.value - min) / Math.max(0.01, max - min);
    const y = py + (1 - norm) * uh;
    return { ...d, x, y };
  });

  const dStr = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h + 24}`} className="w-full h-56">
      {[0.25, 0.5, 0.75].map((r) => (
        <line
          key={r}
          x1={px}
          x2={w - px}
          y1={py + r * uh}
          y2={py + r * uh}
          stroke="#1F2937"
          strokeDasharray="3 3"
        />
      ))}
      <path d={dStr} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
      {pts.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r="4.5" fill="#111622" stroke={stroke} strokeWidth="2.5" />
          <text
            x={p.x}
            y={p.y - 10}
            textAnchor="middle"
            className="fill-slate-100 text-[10px] font-mono font-semibold"
          >
            {p.value}
            {unit}
          </text>
          <text
            x={p.x}
            y={h + 10}
            textAnchor="middle"
            className="fill-slate-400 text-[10px] font-mono"
          >
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function AnalyticsPreviewSection({
  analytics,
  insights,
}: AnalyticsPreviewSectionProps) {
  const [mode, setMode] = useState<ChartMode>('attendance');

  return (
    <section
      id="analytics"
      className="border-y border-white/[0.08] bg-[#0D111A] py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-teal-400">Analytics Preview</p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50"
              style={{ textWrap: 'balance' }}
            >
              Executive visibility across attendance, departments, growth, and achievements.
            </h2>
          </div>

          <div className="inline-flex flex-wrap rounded-xl bg-[#090C12] border border-white/[0.08] p-1 gap-1 self-start">
            {(
              [
                ['attendance', 'Attendance Trends'],
                ['departments', 'Department Performance'],
                ['growth', 'Student Growth'],
                ['achievements', 'Achievement Analytics'],
              ] as [ChartMode, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === key
                    ? 'bg-slate-100 text-slate-950'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:col-span-7 enterprise-card rounded-2xl p-6"
          >
            {mode === 'attendance' && (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-50">
                      Attendance Trends
                    </h3>
                    <p className="text-xs text-slate-400">
                      Weekly attendance compliance · Live mean{' '}
                      <span className="font-mono font-semibold text-teal-300">
                        {analytics ? `${analytics.attendanceAverage.toFixed(1)}%` : '89.1%'}
                      </span>
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-400">GET /api/insights</span>
                </div>
                <TrendSvg
                  data={ATTENDANCE_SERIES}
                  stroke="#14B8A6"
                  min={85}
                  max={93}
                  unit="%"
                />
              </>
            )}

            {mode === 'departments' && (
              <>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-50">
                      Department Performance
                    </h3>
                    <p className="text-xs text-slate-400">
                      Live composite index across GPA (60%) and attendance (40%)
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  {(insights?.topDepartments || []).map((dept) => (
                    <div key={dept.department} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-100">{dept.department}</span>
                        <span className="font-mono text-slate-400 tabular-nums">
                          Index {dept.compositeIndex} · {dept.avgGpa.toFixed(2)} GPA ·{' '}
                          {dept.avgAttendance.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full quad-accent-gradient"
                          style={{ width: `${Math.min(100, dept.compositeIndex)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {mode === 'growth' && (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-50">
                      Student Growth
                    </h3>
                    <p className="text-xs text-slate-400">
                      Multi-year institutional enrollment progression
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-amber-300">
                    +63.8% / 5y
                  </span>
                </div>
                <div className="mt-6 grid grid-cols-6 gap-3 items-end h-48 pt-6">
                  {GROWTH_SERIES.map((g, idx) => {
                    const pct = Math.round((g.value / 15500) * 100);
                    const colors = ['#4F46E5', '#14B8A6', '#F59E0B', '#E76F51', '#4F46E5', '#14B8A6'];
                    return (
                      <div key={g.label} className="flex flex-col items-center h-full justify-end">
                        <span className="font-mono text-[11px] font-semibold text-slate-200 tabular-nums mb-1.5">
                          {(g.value / 1000).toFixed(1)}k
                        </span>
                        <div
                          className="w-full max-w-[44px] rounded-t-lg"
                          style={{ height: `${pct}%`, backgroundColor: colors[idx] }}
                        />
                        <span className="mt-2 font-mono text-[11px] text-slate-400">{g.label}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {mode === 'achievements' && (
              <>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="font-display text-base font-bold text-slate-50">
                      Achievement Analytics
                    </h3>
                    <p className="text-xs text-slate-400">
                      Distribution of institutional credentials issued across cohorts
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  {ACHIEVEMENT_SERIES.map((item) => (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-100">{item.label}</span>
                        <span className="font-mono text-slate-400 tabular-nums">
                          {item.count} awards
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.round((item.count / 120) * 100)}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>

          <div className="lg:col-span-5 enterprise-card rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-slate-50">
                Cohort & Department Snapshot
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Live averages calculated from active student records
              </p>

              <div className="mt-5 divide-y divide-white/[0.06]">
                {(insights?.topDepartments || []).map((d) => (
                  <div
                    key={d.department}
                    className="py-3 flex items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-100">{d.department}</p>
                      <p className="text-slate-400 tabular-nums">{d.studentCount} students</p>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <p className="font-semibold text-indigo-300">{d.avgGpa.toFixed(2)} GPA</p>
                      <p className="text-teal-300">{d.avgAttendance.toFixed(1)}% att.</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs text-slate-400">
              <span>Policy Intervention Queue</span>
              <span className="font-mono font-semibold text-[#E76F51] tabular-nums">
                {insights?.attendanceWarnings.length ?? 0} students &lt; 75%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
