import {
  Activity,
  BookOpen,
  Database,
  Gauge,
  KeyRound,
  Lock,
  Terminal,
} from 'lucide-react';
import { motion } from 'motion/react';

const DEVEX_ITEMS = [
  {
    title: 'Swagger Documentation',
    detail: 'Interactive OpenAPI 3.0.3 explorer mounted at /api-docs with live schema models.',
    href: '/api-docs',
    icon: BookOpen,
    color: 'text-indigo-400',
  },
  {
    title: 'JWT Authentication',
    detail: 'Signed Bearer tokens with 12-round bcrypt password hashing and logout JTI revocation.',
    icon: KeyRound,
    color: 'text-teal-400',
  },
  {
    title: 'MySQL Storage',
    detail: 'Prepared parameterized queries across 6 normalized relational tables via mysql2 pool.',
    icon: Database,
    color: 'text-amber-400',
  },
  {
    title: 'REST APIs',
    detail: 'Clean resource routes with search, multi-facet filtering, sorting, and CSV exports.',
    icon: Terminal,
    color: 'text-[#E76F51]',
  },
  {
    title: 'Health Monitoring',
    detail: 'Real-time /api/health endpoint reporting query latency, uptime, and database mode.',
    icon: Activity,
    color: 'text-teal-400',
  },
  {
    title: 'Rate Limiting',
    detail: 'Tiered express-rate-limit windows protecting general APIs and auth endpoints.',
    icon: Gauge,
    color: 'text-amber-400',
  },
  {
    title: 'Role-Based Access',
    detail: 'Granular server-side RBAC guards separating admin, registrar, and faculty operations.',
    icon: Lock,
    color: 'text-indigo-400',
  },
];

export function DeveloperExperienceSection() {
  return (
    <section id="developer-experience" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-indigo-400">Developer Experience</p>
          <h2
            className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50"
            style={{ textWrap: 'balance' }}
          >
            Production backend primitives ready for university IT teams.
          </h2>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/api-docs"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-white/[0.08] whitespace-nowrap"
          >
            Open Swagger UI
          </a>
          <a
            href="/api/postman-collection"
            download="NewPart_API.postman_collection.json"
            className="rounded-lg bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-white whitespace-nowrap"
          >
            Download Postman Suite
          </a>
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DEVEX_ITEMS.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.25, delay: i * 0.04 }}
              className="enterprise-card rounded-2xl p-5 flex flex-col justify-between"
            >
              <div>
                <div
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B0F18] border border-white/[0.08] ${item.color}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-sm font-bold text-slate-100">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.detail}</p>
              </div>
              {item.href && (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 font-mono text-[11px] font-semibold text-teal-400 hover:underline"
                >
                  Open /api-docs →
                </a>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
