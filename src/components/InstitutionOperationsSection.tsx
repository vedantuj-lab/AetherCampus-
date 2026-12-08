import {
  AlertTriangle,
  Award,
  BarChart3,
  Building,
  Code,
  Download,
  GraduationCap,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { ActivityLog, DashboardAnalytics, InsightsData, Student } from '../types/api';

type OperationModuleId =
  | 'admissions'
  | 'academic'
  | 'performance'
  | 'achievements'
  | 'departments'
  | 'analytics'
  | 'developer';

const MODULES: {
  id: OperationModuleId;
  title: string;
  subtitle: string;
  endpoint: string;
  icon: typeof UserPlus;
  iconColor: string;
}[] = [
  {
    id: 'admissions',
    title: 'Admissions',
    subtitle: 'Intake validation & enrollment',
    endpoint: 'POST /api/students',
    icon: UserPlus,
    iconColor: 'text-indigo-400',
  },
  {
    id: 'academic',
    title: 'Academic Tracking',
    subtitle: 'Roster search, GPA & soft deletes',
    endpoint: 'GET /api/students',
    icon: GraduationCap,
    iconColor: 'text-teal-400',
  },
  {
    id: 'performance',
    title: 'Performance Monitoring',
    subtitle: 'Attendance <75% risk alerts',
    endpoint: 'GET /api/insights',
    icon: AlertTriangle,
    iconColor: 'text-[#E76F51]',
  },
  {
    id: 'achievements',
    title: 'Achievement Management',
    subtitle: 'Verifiable institutional badges',
    endpoint: 'POST /api/achievements',
    icon: Award,
    iconColor: 'text-amber-400',
  },
  {
    id: 'departments',
    title: 'Department Intelligence',
    subtitle: 'HOD benchmarks & capacity',
    endpoint: 'GET /api/departments',
    icon: Building,
    iconColor: 'text-indigo-400',
  },
  {
    id: 'analytics',
    title: 'Analytics Engine',
    subtitle: 'Cohort trends & CSV exports',
    endpoint: 'GET /api/analytics/dashboard',
    icon: BarChart3,
    iconColor: 'text-teal-400',
  },
  {
    id: 'developer',
    title: 'Developer APIs',
    subtitle: 'Swagger, JWT & Postman v2.1',
    endpoint: 'GET /api-docs',
    icon: Code,
    iconColor: 'text-amber-400',
  },
];

interface InstitutionOperationsSectionProps {
  analytics: DashboardAnalytics | null;
  insights: InsightsData | null;
  activities: ActivityLog[];
  token: string | null;
  refreshSignal: number;
  onDataMutated: () => void;
  onRequireAuth: () => void;
}

export function InstitutionOperationsSection({
  analytics,
  insights,
  activities,
  token,
  refreshSignal,
  onDataMutated,
  onRequireAuth,
}: InstitutionOperationsSectionProps) {
  const [activeModule, setActiveModule] = useState<OperationModuleId>('academic');
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [course, setCourse] = useState('B.S. Distributed Systems');
  const [year, setYear] = useState(1);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        sortBy: 'gpa',
        sortOrder: 'DESC',
        limit: '6',
        includeDeleted: String(includeDeleted),
      });
      if (search.trim()) qs.set('search', search.trim());
      const res = await fetch(`/api/students?${qs.toString()}`);
      if (res.ok) {
        const j = await res.json();
        setStudents(j.data || []);
      }
    } finally {
      setLoading(false);
    }
  }, [search, includeDeleted]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents, refreshSignal]);

  const handleEnroll = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (!token) {
      onRequireAuth();
      return;
    }
    const res = await fetch('/api/students', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        full_name: fullName,
        email,
        phone: '+1-415-890-2700',
        department,
        course,
        year: Number(year),
        attendance: 98.0,
        gpa: 3.85,
        status: 'active',
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setFeedback(json.error || 'Enrollment failed.');
      return;
    }
    setFullName('');
    setEmail('');
    setFeedback(`Enrolled ${json.data.full_name} (${json.data.student_id}).`);
    onDataMutated();
  };

  const handleArchiveToggle = async (stu: Student) => {
    setFeedback(null);
    if (!token) {
      onRequireAuth();
      return;
    }
    const res = await fetch(
      stu.deleted_at ? `/api/students/${stu.student_id}/restore` : `/api/students/${stu.student_id}`,
      {
        method: stu.deleted_at ? 'POST' : 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    const json = await res.json();
    setFeedback(json.message || json.error || 'Updated record.');
    if (res.ok) onDataMutated();
  };

  const handleCsvExport = async () => {
    if (!token) {
      onRequireAuth();
      return;
    }
    const res = await fetch('/api/students/export?format=csv', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aethercampus-students.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentMod = MODULES.find((m) => m.id === activeModule) || MODULES[0];

  return (
    <section id="operations" className="mx-auto max-w-6xl px-6 py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-indigo-400">Institution Operations</p>
        <h2
          className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50"
          style={{ textWrap: 'balance' }}
        >
          Seven integrated operational modules powering campus administration.
        </h2>
        <p className="mt-3 text-base text-slate-400 leading-relaxed">
          Select an operational module to inspect live workflows, student records, attendance
          interventions, and departmental benchmarks.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 enterprise-card rounded-2xl p-3 space-y-1">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = mod.id === activeModule;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod.id)}
                className={`w-full rounded-xl px-3.5 py-3 text-left transition-colors flex items-center gap-3 ${
                  active
                    ? 'bg-[#1A2234] text-white border border-white/10'
                    : 'text-slate-300 hover:bg-white/[0.04]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${mod.iconColor}`} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{mod.title}</p>
                  <p className="text-xs text-slate-400 truncate">{mod.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        <motion.div
          key={activeModule}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="lg:col-span-8 enterprise-card rounded-2xl p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-white/[0.07]">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-50">{currentMod.title}</h3>
              <p className="text-xs text-slate-400">{currentMod.subtitle}</p>
            </div>
            <span className="font-mono text-xs text-teal-400 font-semibold">
              {currentMod.endpoint}
            </span>
          </div>

          {feedback && (
            <div className="mt-4 rounded-xl border border-teal-500/30 bg-teal-500/10 px-4 py-2.5 text-xs font-medium text-teal-200">
              {feedback}
            </div>
          )}

          {activeModule === 'admissions' && (
            <form onSubmit={handleEnroll} className="mt-5 space-y-4">
              <p className="text-xs text-slate-400">
                Enroll an incoming student directly into the MySQL students table with automatic
                audit trail logging.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Student full name"
                  aria-label="Student full name"
                  className="rounded-lg border border-white/15 bg-[#090C12] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@institution.edu"
                  aria-label="Student email"
                  className="rounded-lg border border-white/15 bg-[#090C12] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500"
                />
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  aria-label="Department"
                  className="rounded-lg border border-white/15 bg-[#090C12] px-3 py-2 text-xs text-slate-100"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Electrical Engineering">Electrical Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Business Analytics">Business Analytics</option>
                </select>
                <input
                  type="text"
                  required
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="Program / Course"
                  aria-label="Program or Course"
                  className="rounded-lg border border-white/15 bg-[#090C12] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500"
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                <label className="text-xs text-slate-400 flex items-center gap-2">
                  Year:
                  <input
                    type="number"
                    min={1}
                    max={6}
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-16 rounded-lg border border-white/15 bg-[#090C12] px-2.5 py-1 text-xs text-slate-100"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Submit Admission
                </button>
              </div>
            </form>
          )}

          {activeModule === 'academic' && (
            <div className="mt-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="relative flex-1 min-w-[200px]">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search students by name, ID, course..."
                    aria-label="Search students"
                    className="w-full rounded-lg border border-white/15 bg-[#090C12] pl-8 pr-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500"
                  />
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <input
                    type="checkbox"
                    checked={includeDeleted}
                    onChange={(e) => setIncludeDeleted(e.target.checked)}
                    className="rounded border-white/20 bg-[#090C12]"
                  />
                  Include soft-deleted
                </label>
                <button
                  type="button"
                  onClick={handleCsvExport}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-white/[0.08]"
                >
                  <Download className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                  Export CSV
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-slate-400">
                      <th className="py-2 pr-3">Student</th>
                      <th className="py-2 px-3">Department</th>
                      <th className="py-2 px-3 text-right">Attendance</th>
                      <th className="py-2 px-3 text-right">GPA</th>
                      <th className="py-2 pl-3 text-right">Record</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {loading && students.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-slate-400">
                          Loading academic records...
                        </td>
                      </tr>
                    ) : (
                      students.map((s) => (
                        <tr key={s.student_id} className={s.deleted_at ? 'opacity-55' : ''}>
                          <td className="py-2.5 pr-3">
                            <p className="font-semibold text-slate-100">{s.full_name}</p>
                            <p className="font-mono text-[11px] text-slate-400">{s.student_id}</p>
                          </td>
                          <td className="py-2.5 px-3 text-slate-300">{s.department}</td>
                          <td
                            className={`py-2.5 px-3 text-right font-mono tabular-nums ${
                              s.attendance < 75 ? 'text-[#E76F51] font-semibold' : 'text-slate-200'
                            }`}
                          >
                            {Number(s.attendance).toFixed(1)}%
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-amber-300">
                            {Number(s.gpa).toFixed(2)}
                          </td>
                          <td className="py-2.5 pl-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleArchiveToggle(s)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-100"
                            >
                              {s.deleted_at ? (
                                <>
                                  <RotateCcw className="h-3 w-3 text-teal-400" aria-hidden="true" />
                                  Restore
                                </>
                              ) : (
                                <>
                                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                                  Archive
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeModule === 'performance' && (
            <div className="mt-5 space-y-3">
              <p className="text-xs text-slate-400">
                Students flagged automatically below the 75% attendance policy threshold.
              </p>
              {(insights?.attendanceWarnings || []).map((w) => (
                <div
                  key={w.student_id}
                  className="rounded-xl border border-white/[0.08] bg-[#0B0F18] p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-100">{w.full_name}</p>
                    <p className="text-xs text-slate-400">
                      {w.student_id} · {w.department} · GPA {w.gpa.toFixed(2)}
                    </p>
                    <p className="mt-1.5 text-xs text-slate-300">{w.recommendation}</p>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#E76F51] tabular-nums shrink-0">
                    {w.attendance.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeModule === 'achievements' && (
            <div className="mt-5 divide-y divide-white/[0.06] text-xs">
              {activities
                .filter((a) => a.action_type === 'ACHIEVEMENT')
                .slice(0, 5)
                .map((ev) => (
                  <div key={ev.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-100">{ev.action}</p>
                      <p className="font-mono text-slate-400 mt-0.5">
                        {ev.student_id} · {ev.actor_email || 'dean@aethercampus.edu'}
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-amber-300 shrink-0">Verified</span>
                  </div>
                ))}
            </div>
          )}

          {activeModule === 'departments' && (
            <div className="mt-5 space-y-3">
              {(insights?.topDepartments || []).map((d) => (
                <div
                  key={d.department}
                  className="rounded-xl border border-white/[0.08] bg-[#0B0F18] p-3.5 flex items-center justify-between text-xs"
                >
                  <div>
                    <p className="font-semibold text-slate-100">{d.department}</p>
                    <p className="text-slate-400 tabular-nums">{d.studentCount} active students</p>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <p className="font-bold text-indigo-300">{d.avgGpa.toFixed(2)} GPA</p>
                    <p className="text-teal-300">{d.avgAttendance.toFixed(1)}% att.</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeModule === 'analytics' && (
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0F18] p-4">
                <p className="text-xs text-slate-400">Institution GPA Average</p>
                <p className="mt-1 font-display text-2xl font-bold text-amber-300 tabular-nums">
                  {analytics ? analytics.gpaAverage.toFixed(2) : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0F18] p-4">
                <p className="text-xs text-slate-400">Institution Attendance Average</p>
                <p className="mt-1 font-display text-2xl font-bold text-teal-300 tabular-nums">
                  {analytics ? `${analytics.attendanceAverage.toFixed(1)}%` : '—'}
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-white/[0.08] bg-[#0B0F18] p-4">
                <p className="text-xs font-semibold text-slate-200 mb-2">Year 1–4 Cohort Honors</p>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  {(insights?.performanceTrends || []).map((t) => (
                    <div key={t.cohort} className="rounded-lg bg-[#111622] border border-white/[0.06] p-2.5">
                      <p className="font-semibold text-slate-200">{t.cohort}</p>
                      <p className="font-mono text-indigo-300 tabular-nums mt-0.5">
                        {t.avgGpa.toFixed(2)} GPA
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeModule === 'developer' && (
            <div className="mt-5 space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Explore the full REST specification in interactive Swagger UI or download the
                Postman v2.1 test collection with automatic Bearer JWT scripts.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="/api-docs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white"
                >
                  Open Swagger UI (/api-docs)
                </a>
                <a
                  href="/api/postman-collection"
                  download="NewPart_API.postman_collection.json"
                  className="rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-white/[0.08]"
                >
                  Download Postman Collection
                </a>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
