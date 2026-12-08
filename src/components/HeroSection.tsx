import { Activity, ArrowUpRight, Building2, RefreshCw, Server } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { ActivityLog, DashboardAnalytics, HealthResponse } from '../types/api';
import { AcademicNetworkBg } from './AcademicNetworkBg';

interface HeroSectionProps {
  health: HealthResponse | null;
  analytics: DashboardAnalytics | null;
  activities: ActivityLog[];
  onRefreshHealth: () => void;
}

interface FeedEvent {
  id: string;
  event: string;
  context: string;
  time: string;
  accent: string;
}

const STREAM_TEMPLATES: Omit<FeedEvent, 'id' | 'time'>[] = [
  {
    event: 'Student Registered',
    context: 'Computer Science · B.S. Distributed Systems',
    accent: 'text-indigo-300',
  },
  {
    event: 'Attendance Uploaded',
    context: 'Electrical Engineering · 99.2% verified',
    accent: 'text-teal-300',
  },
  {
    event: 'Academic Report Generated',
    context: 'Fall Semester GPA Audit · CSV exported',
    accent: 'text-amber-300',
  },
  {
    event: 'Achievement Awarded',
    context: 'Top Performer · Dean’s List Honors',
    accent: 'text-[#E76F51]',
  },
  {
    event: 'Department Analytics Updated',
    context: 'Data Science · 3.82 composite GPA',
    accent: 'text-teal-300',
  },
];

export function HeroSection({
  health,
  analytics,
  activities,
  onRefreshHealth,
}: HeroSectionProps) {
  const [tick, setTick] = useState(0);
  const [probing, setProbing] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  const visibleFeed: FeedEvent[] = STREAM_TEMPLATES.map((_, i) => {
    const idx = (tick + i) % STREAM_TEMPLATES.length;
    const tpl = STREAM_TEMPLATES[idx];
    const liveMatch = activities[i];
    return {
      id: `${tick}-${idx}`,
      event: tpl.event,
      context: liveMatch ? liveMatch.action : tpl.context,
      time: i === 0 ? 'Just now' : `${i * 2 + 1}m ago`,
      accent: tpl.accent,
    };
  });

  const triggerProbe = async () => {
    setProbing(true);
    try {
      await onRefreshHealth();
    } finally {
      window.setTimeout(() => setProbing(false), 300);
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/[0.08]"
    >
      <AcademicNetworkBg />

      <div className="relative mx-auto max-w-6xl px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        {/* Product Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-3xl">
            <div className="mb-3 flex items-center gap-3">
              <span className="inline-block h-1 w-10 rounded-full quad-accent-gradient" aria-hidden="true" />
              <p className="text-xs font-semibold tracking-wide text-slate-300">
                AetherCampus Institutional Operating System
              </p>
            </div>
            <h1
              className="font-display font-bold tracking-tight text-slate-50 leading-[1.08]"
              style={{
                fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)',
                textWrap: 'balance',
              }}
            >
              The Operating System for Modern Academic Institutions
            </h1>
            <p className="mt-3 max-w-2xl text-base text-slate-400 leading-relaxed">
              Unify admissions, student ledgers, attendance governance, achievement credentials,
              and MySQL-backed academic analytics in one operational workspace.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#operations"
              className="inline-flex items-center justify-center rounded-lg bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-white transition-colors whitespace-nowrap"
            >
              Open Operations Console
            </a>
            <a
              href="/api-docs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-100 hover:bg-white/[0.08] transition-colors whitespace-nowrap"
            >
              API Reference
              <ArrowUpRight className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* THREE-COLUMN COMMAND CENTER HERO */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {/* COLUMN 1: Institution Overview */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="enterprise-card rounded-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold text-slate-100">
                    Institution Overview
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-slate-400">Term 2026</span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl border border-white/[0.07] bg-[#0B0F18] p-3.5">
                  <p className="text-[11px] font-medium text-slate-400">Students</p>
                  <p className="mt-1 font-display text-2xl font-bold text-indigo-300 tabular-nums">
                    14,582
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-[#0B0F18] p-3.5">
                  <p className="text-[11px] font-medium text-slate-400">Departments</p>
                  <p className="mt-1 font-display text-2xl font-bold text-teal-300 tabular-nums">
                    12
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-[#0B0F18] p-3.5">
                  <p className="text-[11px] font-medium text-slate-400">Faculty Members</p>
                  <p className="mt-1 font-display text-2xl font-bold text-amber-300 tabular-nums">
                    98
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.07] bg-[#0B0F18] p-3.5">
                  <p className="text-[11px] font-medium text-slate-400">Active Programs</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#E76F51] tabular-nums">
                    24
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs text-slate-400">
              <span>Live Sandbox Ledger</span>
              <span className="font-mono font-semibold text-slate-200 tabular-nums">
                {analytics ? `${analytics.studentCount} records · ${analytics.gpaAverage.toFixed(2)} GPA` : 'Syncing...'}
              </span>
            </div>
          </motion.div>

          {/* COLUMN 2: Live Activity Feed */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.06 }}
            className="enterprise-card rounded-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-teal-400" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold text-slate-100">
                    Live Activity Feed
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-teal-400 font-medium">
                  Streaming
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                <AnimatePresence mode="popLayout" initial={false}>
                  {visibleFeed.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-xl border border-white/[0.06] bg-[#0B0F18] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-xs font-semibold ${item.accent}`}>{item.event}</p>
                        <span className="font-mono text-[10px] text-slate-500 shrink-0 tabular-nums">
                          {item.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400 truncate">{item.context}</p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* COLUMN 3: Platform Health */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.12 }}
            className="enterprise-card rounded-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <Server className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold text-slate-100">
                    Platform Health
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={triggerProbe}
                  disabled={probing}
                  aria-label="Probe platform health"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-400 hover:underline"
                >
                  <RefreshCw className={`h-3 w-3 ${probing ? 'animate-spin' : ''}`} aria-hidden="true" />
                  Probe
                </button>
              </div>

              {!health ? (
                <div className="mt-4 space-y-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <div key={s} className="h-9 rounded-lg bg-white/[0.04] animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="mt-4 divide-y divide-white/[0.06] text-xs">
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-slate-400">API Status</span>
                    <span className="font-semibold text-teal-400">Operational</span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-slate-400">Database Status</span>
                    <span className="font-mono font-semibold text-slate-200">
                      {health.database.mode === 'mysql' ? 'MySQL 8.0 Connected' : 'Schema Engine Ready'}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-slate-400">Analytics Engine</span>
                    <span className="font-semibold text-indigo-300">Active · Real-time</span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-slate-400">Response Time</span>
                    <span className="font-mono font-semibold text-amber-300 tabular-nums">
                      {health.queryLatencyMs.toFixed(2)} ms
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-slate-400">System Uptime</span>
                    <span className="font-mono font-semibold text-teal-400 tabular-nums">
                      99.98%
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs text-slate-400">
              <span>Telemetry Endpoint</span>
              <span className="font-mono text-slate-200">GET /api/health</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
