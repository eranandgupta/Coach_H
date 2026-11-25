import Link from 'next/link';
import {
  APPROACH_REWRITES,
  NORCROSS,
  OSCARSSON,
  PHASES,
  YEAR,
  checkpoints,
  inr,
  nyPlanPicks,
  type NyFaq,
} from '@/lib/newYearFitness';

export function PhaseList({ workout, diet }: { workout?: { href: string; label: string }[]; diet?: { href: string; label: string }[] }) {
  return (
    <div>
      <ol className="space-y-3">
        {PHASES.map((p, i) => (
          <li key={p.name} className="flex gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-blue/20 text-sm font-bold text-brand-blue">{i + 1}</span>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{p.weeks}</div>
              <h3 className="mt-0.5 font-semibold text-white">{p.name}</h3>
              <p className="mt-1 text-sm leading-relaxed text-gray-400">{p.text}</p>
            </div>
          </li>
        ))}
      </ol>
      {(workout?.length || diet?.length) ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {workout?.length ? (
            <div className="rounded-xl border border-white/10 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Workout plan to follow</div>
              <ul className="mt-2 space-y-1">
                {workout.map((w) => <li key={w.href}><Link href={w.href} className="text-sm text-brand-blue hover:underline">{w.label}</Link></li>)}
              </ul>
            </div>
          ) : null}
          {diet?.length ? (
            <div className="rounded-xl border border-white/10 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Indian diet chart to start from</div>
              <ul className="mt-2 space-y-1">
                {diet.map((d) => <li key={d.href}><Link href={d.href} className="text-sm text-brand-blue hover:underline">{d.label}</Link></li>)}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function ResearchBlock() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="text-3xl font-extrabold text-brand-gold">{NORCROSS.resolverSuccess}% vs {NORCROSS.nonResolverSuccess}%</div>
        <p className="mt-2 text-sm leading-relaxed text-gray-300">
          Of {NORCROSS.resolvers} people who made a New Year resolution, {NORCROSS.resolverSuccess}% were still succeeding six months later, against{' '}
          {NORCROSS.nonResolverSuccess}% of {NORCROSS.nonResolvers} people who wanted the same kind of change but put it off. Confidence, skills and readiness
          measured before 1 January predicted who succeeded.
        </p>
        <a href={NORCROSS.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-gray-500 hover:text-gray-300">
          Source: {NORCROSS.cite}
        </a>
      </div>
      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6">
        <div className="text-3xl font-extrabold text-brand-gold">{OSCARSSON.approach}% vs {OSCARSSON.avoidance}%</div>
        <p className="mt-2 text-sm leading-relaxed text-gray-300">
          In a study of {OSCARSSON.n.toLocaleString('en-IN')} people, resolutions worded as something to do succeeded more often than ones worded as something
          to stop. {OSCARSSON.oneYearSuccess}% of people considered themselves successful a year later, and health, weight loss and eating habits were the most
          popular resolutions.
        </p>
        <a href={OSCARSSON.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs text-gray-500 hover:text-gray-300">
          Source: {OSCARSSON.cite}
        </a>
      </div>
    </div>
  );
}

export function ApproachTable() {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[520px]">
        <thead>
          <tr>
            <th className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Instead of</th>
            <th className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Resolve to</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">
          {APPROACH_REWRITES.map((r) => (
            <tr key={r.avoid}>
              <td className="py-3 px-4 text-sm text-gray-500 line-through decoration-white/20">{r.avoid}</td>
              <td className="py-3 px-4 text-sm text-gray-200">{r.approach}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CheckpointTable() {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full min-w-[420px]">
        <thead>
          <tr>
            {['Starting 1 January, by', 'Weeks', 'Realistic loss'].map((h) => (
              <th key={h} className="py-2.5 px-4 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05]">
          {checkpoints().map((c) => (
            <tr key={c.label}>
              <td className="py-3 px-4 text-sm text-white">{c.label}</td>
              <td className="py-3 px-4 text-sm text-gray-300">{c.weeks}</td>
              <td className="py-3 px-4 text-sm font-semibold text-brand-gold">{c.range}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-4 pb-3 pt-1 text-xs text-gray-500">At 0.5–1 kg a week. The upper end applies mainly to people with a lot to lose; for most people the rate slows as they get lighter.</p>
    </div>
  );
}

export function PlanPicks() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {nyPlanPicks().map((p) => (
        <Link key={p.label} href={p.href} className="rounded-2xl border border-white/10 bg-brand-navy-light/60 p-6 hover:border-brand-blue/50 transition-colors">
          <div className="text-xs font-semibold uppercase tracking-wide text-brand-gold">{p.label}</div>
          <div className="mt-1 text-lg font-bold text-white">{p.plan.name}</div>
          <div className="mt-1 text-2xl font-extrabold text-white">{inr(p.plan.price)}</div>
          <p className="mt-2 text-sm leading-relaxed text-gray-400">{p.why}</p>
        </Link>
      ))}
    </div>
  );
}

export function NyFaqList({ faqs }: { faqs: NyFaq[] }) {
  return (
    <div className="space-y-3">
      {faqs.map((f) => (
        <details key={f.question} className="rounded-xl border border-white/10 bg-brand-navy-light p-5">
          <summary className="cursor-pointer list-none font-semibold text-white">{f.question}</summary>
          <p className="mt-3 text-sm leading-relaxed text-gray-300">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export const yearLabel = YEAR;
