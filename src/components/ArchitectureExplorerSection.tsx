import { ArrowDown, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

interface ArchNode {
  id: string;
  step: string;
  name: string;
  role: string;
  colorClass: string;
  details: string;
  specs: string[];
}

const ARCH_NODES: ArchNode[] = [
  {
    id: 'frontend',
    step: '01',
    name: 'Frontend',
    role: 'React + TypeScript + Swagger UI',
    colorClass: 'text-indigo-300',
    details:
      'Institutional workspace, real-time campus pulse telemetry, and interactive OpenAPI explorer communicating via in-memory Bearer JWT sessions.',
    specs: ['In-memory Bearer JWT session', 'Responsive 1440px operational workspace', 'SVG cohort analytics visualizations'],
  },
  {
    id: 'gateway',
    step: '02',
    name: 'API Gateway',
    role: 'CORS + Rate Limiter + Morgan',
    colorClass: 'text-teal-300',
    details:
      'Enforces origin-aware CORS checks, 300 req/15m general API rate limits, 40 req/15m auth brute-force protection, and structured HTTP access logs.',
    specs: ['express-rate-limit window enforcement', 'Origin-validated CORS policy', '1MB JSON payload ceiling'],
  },
  {
    id: 'express',
    step: '03',
    name: 'Express Backend',
    role: 'JWT Guard + Express Validator',
    colorClass: 'text-amber-300',
    details:
      'Validates JWT signatures against the JTI revocation table, enforces admin/registrar/faculty RBAC permissions, and sanitizes every payload.',
    specs: ['authenticateJWT & requireRole middleware', 'express-validator input validation', 'Centralized AppError serialization'],
  },
  {
    id: 'services',
    step: '04',
    name: 'Services Layer',
    role: 'Controllers & ERP Domain Logic',
    colorClass: 'text-[#E76F51]',
    details:
      'Coordinates student CRUD, soft-delete/restore workflows, automated achievement awards, cohort insights, CSV formula neutralization, and audit logs.',
    specs: ['studentController · analyticsController', 'erpController · authController', 'Automated activity audit logging'],
  },
  {
    id: 'mysql',
    step: '05',
    name: 'MySQL Database',
    role: 'mysql2 Pool & Relational Schema',
    colorClass: 'text-teal-300',
    details:
      'Executes prepared parameterized queries across users, departments, students, achievements, activities, and revoked_tokens with foreign-key integrity.',
    specs: ['Prepared ? parameterized queries', 'Indexed student_id, gpa, deleted_at', 'Seamless preview store fallback'],
  },
];

export function ArchitectureExplorerSection() {
  const [activeId, setActiveId] = useState<string>('express');
  const activeNode = ARCH_NODES.find((n) => n.id === activeId) || ARCH_NODES[0];

  return (
    <section id="architecture" className="mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#E76F51]">Architecture Visualization</p>
          <h2
            className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50"
            style={{ textWrap: 'balance' }}
          >
            Five-tier institutional pipeline from interface to MySQL cluster.
          </h2>
        </div>
        <p className="text-xs text-slate-400">Hover or select any layer to inspect system contracts.</p>
      </div>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-5 gap-3 items-stretch">
        {ARCH_NODES.map((node, idx) => {
          const isActive = node.id === activeId;
          return (
            <div key={node.id} className="flex flex-col md:flex-row items-stretch gap-2">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                transition={{ duration: 0.15 }}
                onMouseEnter={() => setActiveId(node.id)}
                onFocus={() => setActiveId(node.id)}
                onClick={() => setActiveId(node.id)}
                className={`flex-1 rounded-xl border p-4 text-left transition-colors ${
                  isActive
                    ? 'border-white/25 bg-[#171E2E]'
                    : 'border-white/[0.08] bg-[#111622] hover:border-white/20'
                }`}
              >
                <span className={`font-mono text-xs font-semibold ${node.colorClass}`}>
                  {node.step}
                </span>
                <h3 className="mt-1 font-display text-sm font-bold text-slate-100">{node.name}</h3>
                <p className="mt-1 text-xs text-slate-400 leading-snug">{node.role}</p>
              </motion.button>

              {idx < ARCH_NODES.length - 1 && (
                <div className="flex items-center justify-center text-slate-600 shrink-0 py-1 md:py-0">
                  <ArrowRight className="hidden md:block h-4 w-4" aria-hidden="true" />
                  <ArrowDown className="md:hidden h-4 w-4" aria-hidden="true" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <motion.div
        key={activeNode.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
        className="mt-6 enterprise-card rounded-2xl p-6 md:p-8"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <p className={`text-xs font-semibold ${activeNode.colorClass}`}>
              Tier {activeNode.step} · {activeNode.role}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-slate-50">{activeNode.name}</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{activeNode.details}</p>
          </div>
          <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0B0F18] p-5">
            <p className="text-xs font-medium text-slate-400 mb-3">Layer Safeguards & Contracts</p>
            <ul className="space-y-2 text-xs text-slate-200">
              {activeNode.specs.map((spec) => (
                <li key={spec} className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 rounded-full bg-teal-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono">{spec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
