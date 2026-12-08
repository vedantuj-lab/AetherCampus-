import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ActivityLog, DashboardAnalytics, InsightsData } from '../types/api';

interface CampusPulseSectionProps {
  analytics: DashboardAnalytics | null;
  insights: InsightsData | null;
  activities: ActivityLog[];
}

function PulseCounter({
  target,
  suffix = '',
  decimals = 0,
}: {
  target: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setVal(target);
      return;
    }
    const ctrl = animate(0, target, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setVal(latest),
    });
    return () => ctrl.stop();
  }, [inView, target, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      {decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString()}
      {suffix}
    </span>
  );
}

export function CampusPulseSection({
  analytics,
  insights,
  activities,
}: CampusPulseSectionProps) {
  const [selectedPulse, setSelectedPulse] = useState<string>('Admissions');

  const pulseItems = [
    {
      label: 'Admissions',
      value: 1284,
      suffix: '',
      detail: `${analytics?.studentCount ?? 14} active ledger profiles synced`,
      color: 'text-indigo-300',
      borderActive: 'border-indigo-400/60 bg-[#151B2B]',
    },
    {
      label: 'Attendance',
      value: analytics ? Number(analytics.attendanceAverage.toFixed(1)) : 89.1,
      decimals: 1,
      suffix: '%',
      detail: `${insights?.attendanceWarnings.length ?? 3} early-warning alerts flagged`,
      color: 'text-teal-300',
      borderActive: 'border-teal-400/60 bg-[#151B2B]',
    },
    {
      label: 'Achievements',
      value: 342,
      suffix: '',
      detail: 'Merit badges verified in audit ledger',
      color: 'text-amber-300',
      borderActive: 'border-amber-400/60 bg-[#151B2B]',
    },
    {
      label: 'Analytics Reports',
      value: 96,
      suffix: '',
      detail: 'Cohort GPA & CSV executive exports',
      color: 'text-[#E76F51]',
      borderActive: 'border-[#E76F51]/60 bg-[#151B2B]',
    },
    {
      label: 'Department Activity',
      value: activities.length || 12,
      suffix: ' events',
      detail: `${analytics?.departmentBreakdown.length ?? 5} departments reporting live`,
      color: 'text-teal-300',
      borderActive: 'border-teal-400/60 bg-[#151B2B]',
    },
  ];

  return (
    <section id="pulse" className="border-b border-white/[0.08] bg-[#0D111A]">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-teal-400">Campus Pulse</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-50">
              Real-time institutional telemetry across every academic workflow.
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-400">
            Selected lens: {selectedPulse}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {pulseItems.map((item, idx) => {
            const active = selectedPulse === item.label;
            return (
              <motion.button
                key={item.label}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.25, delay: idx * 0.04 }}
                onClick={() => setSelectedPulse(item.label)}
                className={`rounded-xl border p-4 text-left transition-all ${
                  active
                    ? item.borderActive
                    : 'border-white/[0.08] bg-[#111622] hover:border-white/20'
                }`}
              >
                <p className="text-xs font-medium text-slate-400">{item.label}</p>
                <p className={`mt-2 font-display text-2xl font-bold ${item.color}`}>
                  <PulseCounter
                    target={item.value}
                    suffix={item.suffix}
                    decimals={item.decimals ?? 0}
                  />
                </p>
                <p className="mt-1.5 text-[11px] text-slate-400 leading-snug">{item.detail}</p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
