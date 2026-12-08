import { BookOpen, Play } from 'lucide-react';
import { useState } from 'react';
import { AuthUser } from '../types/api';

interface EndpointDef {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  title: string;
  authRequired: boolean;
  requestExample: string;
  bodyPayload?: string;
  sampleResponse: string;
  docNote: string;
}

const ENDPOINTS: EndpointDef[] = [
  {
    id: 'students-list',
    method: 'GET',
    path: '/api/students?department=Computer%20Science&sortBy=gpa&sortOrder=DESC&page=1',
    title: 'List & Filter Students',
    authRequired: false,
    requestExample: `curl -X GET "https://api.aethercampus.edu/api/students?department=Computer%20Science&sortBy=gpa&sortOrder=DESC" \\
  -H "Accept: application/json"`,
    sampleResponse: `{
  "success": true,
  "data": [
    {
      "student_id": "NP-2026-001",
      "full_name": "Maya Sharma",
      "department": "Computer Science",
      "gpa": 3.96,
      "attendance": 98.4,
      "status": "active"
    }
  ],
  "pagination": { "total": 4, "page": 1, "limit": 10, "totalPages": 1 }
}`,
    docNote:
      'Supports full-text search, department/status/year filters, allowlisted column sorting, and deterministic pagination.',
  },
  {
    id: 'students-create',
    method: 'POST',
    path: '/api/students',
    title: 'Enroll New Student',
    authRequired: true,
    bodyPayload: JSON.stringify(
      {
        full_name: 'Nadia Kowalski',
        email: `nadia.kowalski.${Math.floor(100 + Math.random() * 899)}@aethercampus.edu`,
        phone: '+1-415-890-2450',
        department: 'Data Science',
        course: 'M.S. Applied Statistics',
        year: 2,
        attendance: 97.2,
        gpa: 3.92,
        status: 'active',
      },
      null,
      2
    ),
    requestExample: `curl -X POST "https://api.aethercampus.edu/api/students" \\
  -H "Authorization: Bearer <JWT_TOKEN>" \\
  -H "Content-Type: application/json" \\
  -d '{"full_name":"Nadia Kowalski","department":"Data Science","year":2}'`,
    sampleResponse: `{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "student_id": "NP-2026-508",
    "full_name": "Nadia Kowalski",
    "department": "Data Science",
    "status": "active"
  }
}`,
    docNote:
      'Protected by JWT Bearer verification and admin/registrar RBAC. Automatically writes a CREATION event to the audit trail.',
  },
  {
    id: 'analytics',
    method: 'GET',
    path: '/api/analytics/dashboard',
    title: 'Institution Analytics',
    authRequired: false,
    requestExample: `curl -X GET "https://api.aethercampus.edu/api/analytics/dashboard"`,
    sampleResponse: `{
  "success": true,
  "data": {
    "studentCount": 14,
    "activeStudents": 10,
    "gpaAverage": 3.54,
    "attendanceAverage": 89.14
  }
}`,
    docNote:
      'Aggregates campus-wide enrollment counts, active standing, GPA averages, and department breakdowns via parameterized MySQL queries.',
  },
  {
    id: 'insights',
    method: 'GET',
    path: '/api/insights',
    title: 'Attendance Warnings & Trends',
    authRequired: false,
    requestExample: `curl -X GET "https://api.aethercampus.edu/api/insights"`,
    sampleResponse: `{
  "success": true,
  "data": {
    "attendanceWarnings": [
      {
        "student_id": "NP-2026-008",
        "full_name": "Devon Brooks",
        "attendance": 62.8,
        "severity": "critical"
      }
    ]
  }
}`,
    docNote:
      'Automatically identifies students below 75% attendance with severity tiers and Year 1–4 honors attainment trends.',
  },
];

interface DataCommandCenterSectionProps {
  token: string | null;
  user: AuthUser | null;
  onOpenAuth: () => void;
  onDataMutated: () => void;
}

export function DataCommandCenterSection({
  token,
  user,
  onOpenAuth,
  onDataMutated,
}: DataCommandCenterSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(ENDPOINTS[0].id);
  const current = ENDPOINTS.find((e) => e.id === selectedId) || ENDPOINTS[0];
  const [bodyText, setBodyText] = useState(ENDPOINTS[1].bodyPayload || '');
  const [responseOutput, setResponseOutput] = useState(ENDPOINTS[0].sampleResponse);
  const [meta, setMeta] = useState<{ status: number; ms: number } | null>(null);
  const [running, setRunning] = useState(false);

  const selectEndpoint = (ep: EndpointDef) => {
    setSelectedId(ep.id);
    setResponseOutput(ep.sampleResponse);
    setMeta(null);
    if (ep.bodyPayload) setBodyText(ep.bodyPayload);
  };

  const executeLive = async () => {
    if (current.authRequired && !token) {
      onOpenAuth();
      return;
    }
    setRunning(true);
    const t0 = performance.now();
    try {
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      if (current.method === 'POST') headers['Content-Type'] = 'application/json';

      const res = await fetch(current.path, {
        method: current.method,
        headers,
        body: current.method === 'POST' ? bodyText : undefined,
      });
      const ms = Number((performance.now() - t0).toFixed(1));
      setMeta({ status: res.status, ms });
      const raw = await res.text();
      try {
        setResponseOutput(JSON.stringify(JSON.parse(raw), null, 2));
      } catch {
        setResponseOutput(raw);
      }
      if (res.ok && current.method === 'POST') {
        onDataMutated();
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <section
      id="command-center"
      className="border-y border-white/[0.08] bg-[#0D111A] py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-amber-400">Data Command Center</p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50"
              style={{ textWrap: 'balance' }}
            >
              Stripe-grade REST interface with live schema execution.
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-100 hover:bg-white/[0.08] whitespace-nowrap"
            >
              {user ? `Operator: ${user.email}` : 'Authenticate JWT'}
            </button>
            <a
              href="/api-docs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-white whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              Swagger Docs
            </a>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Pane 1: Endpoint Panel */}
          <div className="lg:col-span-3 enterprise-card rounded-2xl p-3 space-y-1">
            <p className="px-3 py-2 text-[11px] font-semibold text-slate-400">API Endpoints</p>
            {ENDPOINTS.map((ep) => {
              const active = ep.id === selectedId;
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => selectEndpoint(ep)}
                  className={`w-full rounded-xl px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'bg-[#1A2234] text-white border border-white/10'
                      : 'hover:bg-white/[0.04] text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        ep.method === 'POST' ? 'text-[#E76F51]' : 'text-teal-400'
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {ep.authRequired ? 'JWT' : 'Public'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-semibold truncate">{ep.title}</p>
                </button>
              );
            })}
          </div>

          {/* Pane 2: Request Example */}
          <div className="lg:col-span-4 enterprise-card rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
                <span className="text-xs font-semibold text-slate-100">Request Example</span>
                <span className="font-mono text-[11px] text-indigo-300">{current.method}</span>
              </div>

              <pre className="mt-3 overflow-x-auto rounded-xl border border-white/[0.07] bg-[#090C12] p-3.5 font-mono text-[11px] leading-relaxed text-slate-200">
                {current.requestExample}
              </pre>

              {current.method === 'POST' && (
                <div className="mt-4">
                  <label
                    htmlFor="command-json-body"
                    className="block text-xs font-medium text-slate-400 mb-1"
                  >
                    Editable JSON Body
                  </label>
                  <textarea
                    id="command-json-body"
                    rows={6}
                    value={bodyText}
                    onChange={(e) => setBodyText(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#090C12] p-3 font-mono text-[11px] text-slate-100"
                  />
                </div>
              )}

              <div className="mt-4 rounded-xl border border-white/[0.07] bg-[#0B0F18] p-3.5">
                <p className="text-[11px] font-semibold text-slate-200">
                  Developer Documentation Note
                </p>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">{current.docNote}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={executeLive}
              disabled={running}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-white transition-colors"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              {running ? 'Running Live Request...' : 'Execute Against Live Server'}
            </button>
          </div>

          {/* Pane 3: Response Output */}
          <div className="lg:col-span-5 enterprise-card rounded-2xl p-5 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07] text-xs">
              <span className="font-semibold text-slate-100">Response Payload</span>
              <span className="font-mono text-[11px] text-teal-400 tabular-nums">
                {meta ? `HTTP ${meta.status} · ${meta.ms} ms` : '200 OK · Sample'}
              </span>
            </div>

            <pre className="mt-3 flex-1 max-h-96 overflow-auto rounded-xl border border-white/[0.07] bg-[#090C12] p-4 font-mono text-[11px] leading-relaxed text-slate-200">
              {responseOutput}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
