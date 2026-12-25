import Link from 'next/link';
import { FolderClock, Database, ArrowRight, GitCompare } from 'lucide-react';
import { DatabaseNotConfiguredError, listScenarios } from '@/lib/db';
import { formatInr, formatPercent } from '@/lib/format';
import type { SavedScenario } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function ScenariosPage() {
  let scenarios: SavedScenario[] = [];
  let dbError: string | null = null;

  try {
    scenarios = await listScenarios(50);
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      dbError = err.message;
    } else {
      dbError = 'Could not connect to PostgreSQL database. Check your DATABASE_URL environment variable.';
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2.5">
            <FolderClock className="w-7 h-7 text-blue-600" />
            Saved Scenarios
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Scenarios persisted in PostgreSQL (Neon / Supabase). Every scenario gets a shareable{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">/scenario/&#123;id&#125;</code> URL.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800"
          >
            <GitCompare className="w-4 h-4" />
            Compare Two
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white"
          >
            + New Scenario
          </Link>
        </div>
      </div>

      {dbError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex items-start gap-3">
          <Database className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm text-amber-900">
            <p className="font-bold">Cloud Database Not Configured Yet</p>
            <p className="text-xs leading-relaxed">{dbError}</p>
            <p className="text-xs text-amber-800">
              In production, set <code className="font-mono bg-white/80 px-1 rounded">DATABASE_URL</code> in
              Vercel / Render environment variables pointing to a free Neon or Supabase Postgres instance.
              CloudWise is strictly stateless — it never stores saved scenarios in server memory.
            </p>
          </div>
        </div>
      )}

      {!dbError && scenarios.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-3">
          <p className="text-base font-semibold text-slate-800">No saved scenarios yet</p>
          <p className="text-sm text-slate-500">
            Configure a workload on the Advisor page and click &ldquo;Save &amp; Share Scenario&rdquo;.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Open Advisor <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {scenarios.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenarios.map((sc) => (
            <Link
              key={sc.id}
              href={`/scenario/${sc.id}`}
              className="group bg-white rounded-2xl border border-slate-200 hover:border-blue-400 hover:shadow-md p-5 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {sc.estimate.recommendation.serviceModel} · {sc.estimate.recommendation.deploymentModel}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400">{sc.id}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                  {sc.name}
                </h2>
                {sc.description && (
                  <p className="text-xs text-slate-500 line-clamp-2">{sc.description}</p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block">Lowest Cloud</span>
                  <span className="font-bold text-slate-900">
                    {formatInr(sc.estimate.cheapestOption.totalMonthlyCost)}/mo
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Waste Avoided</span>
                  <span className="font-bold text-emerald-700">
                    {formatPercent(sc.estimate.elasticity.overProvisionWastePct)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Users / Peak</span>
                  <span className="font-semibold text-slate-700">
                    {sc.workload.users.toLocaleString('en-IN')} / {sc.estimate.elasticity.peakRps} req/s
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">SLA Breaches</span>
                  <span
                    className={`font-bold ${
                      sc.estimate.elasticity.breachCount > 0 ? 'text-red-600' : 'text-emerald-600'
                    }`}
                  >
                    {sc.estimate.elasticity.breachCount} hr
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
