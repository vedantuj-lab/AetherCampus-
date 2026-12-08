import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';

const TESTIMONIALS = [
  {
    institution: 'Cambridge Regional Institute of Technology',
    outcome: '94% faster semester registration reconciliation',
    outcomeColor: 'text-teal-300',
    quote:
      'Consolidating twelve departmental rosters onto AetherCampus gave our registrars a single auditable source of truth and eliminated manual CSV merges during add/drop week.',
    person: 'Dr. Arishta Menon · Dean of Academic Operations',
    avatar: '/src/assets/images/student_avatar_maya_1796750850413.jpg',
  },
  {
    institution: 'Zurich Polytechnic Consortium',
    outcome: '18% earlier intervention on attendance risk',
    outcomeColor: 'text-amber-300',
    quote:
      'Automated attendance thresholds and real-time cohort GPA tracking allow faculty advisors to reach struggling students four weeks earlier in the term.',
    person: 'Prof. Henrik Lindqvist · Director of Institutional Analytics',
    avatar: '/src/assets/images/student_avatar_liam_1796750851857.jpg',
  },
  {
    institution: 'Pacific Coast Medical & Engineering College',
    outcome: '14ms p95 API latency across 14,500+ records',
    outcomeColor: 'text-[#E76F51]',
    quote:
      'Our portal engineers shipped mobile degree-audit integrations in two days using the Swagger OpenAPI spec, JWT role guards, and Postman test suite.',
    person: 'Elena Rostova · Chief Information Registrar',
    avatar: '/src/assets/images/student_avatar_elena_1796750851864.jpg',
  },
];

export function TestimonialsAndCtaSection() {
  return (
    <>
      <section className="border-t border-white/[0.08] bg-[#0D111A] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-amber-400">Institutional Outcomes</p>
            <h2
              className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-50"
              style={{ textWrap: 'balance' }}
            >
              Trusted by academic operations teams worldwide.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item, idx) => (
              <motion.blockquote
                key={item.institution}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                className="enterprise-card rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <p className={`text-xs font-semibold ${item.outcomeColor}`}>{item.outcome}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">“{item.quote}”</p>
                </div>

                <footer className="mt-6 pt-4 border-t border-white/[0.07] flex items-center gap-3">
                  <img
                    src={item.avatar}
                    alt={`${item.person} portrait`}
                    referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full object-cover border border-white/15 shrink-0"
                  />
                  <div className="min-w-0">
                    <cite className="not-italic block text-xs font-semibold text-slate-100 truncate">
                      {item.institution}
                    </cite>
                    <p className="text-[11px] text-slate-400 truncate">{item.person}</p>
                  </div>
                </footer>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#111622] p-10 md:p-14">
          <div className="h-1 w-full absolute top-0 left-0 quad-accent-gradient" aria-hidden="true" />
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-xl">
              <h2
                className="font-display text-3xl font-bold tracking-tight text-slate-50"
                style={{ textWrap: 'balance' }}
              >
                Run Your Institution Like a Modern Platform
              </h2>
              <p className="mt-3 text-base text-slate-400">
                Launch the interactive operations workspace, test authenticated API workflows, or
                explore full OpenAPI documentation in Swagger UI.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <a
                href="#command-center"
                className="inline-flex items-center justify-center rounded-lg bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-white transition-colors whitespace-nowrap"
              >
                Launch Demo
              </a>
              <a
                href="/api-docs"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-5 py-3 text-sm font-semibold text-slate-100 hover:bg-white/[0.08] transition-colors whitespace-nowrap"
              >
                Explore APIs
                <ArrowUpRight className="h-4 w-4 text-teal-400" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.08] bg-[#090C12]">
        <div className="mx-auto max-w-6xl px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <span className="font-display font-bold text-slate-100 text-sm">AetherCampus</span>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#operations" className="hover:text-slate-100">
              Platform
            </a>
            <a href="#pulse" className="hover:text-slate-100">
              Institutions
            </a>
            <a href="#command-center" className="hover:text-slate-100">
              Developers
            </a>
            <a href="#analytics" className="hover:text-slate-100">
              Analytics
            </a>
            <a
              href="/api-docs"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-100"
            >
              Documentation
            </a>
          </div>
          <span>© {new Date().getFullYear()} AetherCampus Systems</span>
        </div>
      </footer>
    </>
  );
}
