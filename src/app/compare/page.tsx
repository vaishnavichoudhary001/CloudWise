'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { GitCompare, Database, ArrowRight } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SavedScenario } from '@/lib/types';
import { formatHourLabel, formatInr, formatPercent } from '@/lib/format';

function CompareContent() {
  const searchParams = useSearchParams();
  const initialA = searchParams.get('a') || '';
  const initialB = searchParams.get('b') || '';

  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [idA, setIdA] = useState(initialA);
  const [idB, setIdB] = useState(initialB);

  useEffect(() => {
    let active = true;
    fetch('/api/scenarios')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load scenarios.');
        return data.scenarios as SavedScenario[];
      })
      .then((list) => {
        if (!active) return;
        setScenarios(list);
        if (!initialA && list[0]) setIdA(list[0].id);
        if (!initialB && list[1]) setIdB(list[1].id);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load scenarios.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialA, initialB]);

  const scenarioA = useMemo(() => scenarios.find((s) => s.id === idA) ?? null, [scenarios, idA]);
  const scenarioB = useMemo(() => scenarios.find((s) => s.id === idB) ?? null, [scenarios, idB]);

  const trafficData = useMemo(() => {
    if (!scenarioA && !scenarioB) return [];
    return Array.from({ length: 24 }, (_, h) => ({
      hour: formatHourLabel(h),
      A: scenarioA ? scenarioA.workload.trafficCurve[h] : 0,
      B: scenarioB ? scenarioB.workload.trafficCurve[h] : 0,
    }));
  }, [scenarioA, scenarioB]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2.5">
          <GitCompare className="w-7 h-7 text-blue-600" />
          Compare Two Saved Scenarios
        </h1>
        <p className="text-slate-600 text-sm mt-1">
          Side-by-side comparison of architecture recommendations, monthly costs, elasticity metrics,
          and 24-hour traffic curves.
        </p>
      </div>

      {loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Loading saved scenarios from database…
        </div>
      )}

      {!loading && error && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex items-start gap-3">
          <Database className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm text-amber-900">
            <p className="font-bold">Could not load saved scenarios</p>
            <p className="text-xs">{error}</p>
          </div>
        </div>
      )}

      {!loading && !error && scenarios.length < 2 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <p className="text-base font-semibold text-slate-800">
            Save at least 2 scenarios to compare them side-by-side
          </p>
          <p className="text-xs text-slate-500">
            Currently found {scenarios.length} saved scenario{scenarios.length === 1 ? '' : 's'} in PostgreSQL.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Create Scenario <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {!loading && !error && scenarios.length >= 2 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wide text-blue-700 block mb-1.5">
                Scenario A
              </span>
              <select
                value={idA}
                onChange={(e) => setIdA(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.id})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-700 block mb-1.5">
                Scenario B
              </span>
              <select
                value={idB}
                onChange={(e) => setIdB(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {scenarios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.id})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {scenarioA && scenarioB && (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                  <h2 className="text-lg font-bold text-slate-900">Side-by-Side Breakdown</h2>
                </div>
                <div className="overflow-x-auto thin-scroll">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase">
                        <th className="py-3 px-5">Metric</th>
                        <th className="py-3 px-5 text-blue-800">{scenarioA.name}</th>
                        <th className="py-3 px-5 text-indigo-800">{scenarioB.name}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-3 px-5 font-medium text-slate-600">Recommendation</td>
                        <td className="py-3 px-5 font-bold text-slate-900">
                          {scenarioA.estimate.recommendation.serviceModel} ·{' '}
                          {scenarioA.estimate.recommendation.deploymentModel}
                        </td>
                        <td className="py-3 px-5 font-bold text-slate-900">
                          {scenarioB.estimate.recommendation.serviceModel} ·{' '}
                          {scenarioB.estimate.recommendation.deploymentModel}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-5 font-medium text-slate-600">Active Users</td>
                        <td className="py-3 px-5">{scenarioA.workload.users.toLocaleString('en-IN')}</td>
                        <td className="py-3 px-5">{scenarioB.workload.users.toLocaleString('en-IN')}</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-5 font-medium text-slate-600">Storage / Data Out</td>
                        <td className="py-3 px-5">
                          {scenarioA.workload.storageGb} GB / {scenarioA.workload.dataOutGb} GB
                        </td>
                        <td className="py-3 px-5">
                          {scenarioB.workload.storageGb} GB / {scenarioB.workload.dataOutGb} GB
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-5 font-medium text-slate-600">OS Control / On-Campus</td>
                        <td className="py-3 px-5">
                          {scenarioA.workload.needsOsControl ? 'Yes' : 'No'} /{' '}
                          {scenarioA.workload.dataMustStayOnCampus ? 'Yes' : 'No'}
                        </td>
                        <td className="py-3 px-5">
                          {scenarioB.workload.needsOsControl ? 'Yes' : 'No'} /{' '}
                          {scenarioB.workload.dataMustStayOnCampus ? 'Yes' : 'No'}
                        </td>
                      </tr>
                      <tr className="bg-emerald-50/40">
                        <td className="py-3 px-5 font-semibold text-slate-800">Cheapest Cloud Total</td>
                        <td className="py-3 px-5 font-bold text-emerald-700">
                          {formatInr(scenarioA.estimate.cheapestOption.totalMonthlyCost)}/mo (
                          {scenarioA.estimate.cheapestOption.option})
                        </td>
                        <td className="py-3 px-5 font-bold text-emerald-700">
                          {formatInr(scenarioB.estimate.cheapestOption.totalMonthlyCost)}/mo (
                          {scenarioB.estimate.cheapestOption.option})
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-5 font-medium text-slate-600">Optimal Mixed Plan</td>
                        <td className="py-3 px-5">
                          {scenarioA.estimate.mixedPlan.reservedInstances}R +{' '}
                          {scenarioA.estimate.mixedPlan.peakOnDemandInstances}OD (
                          {formatInr(scenarioA.estimate.mixedPlan.totalMonthlyCompute)}/mo)
                        </td>
                        <td className="py-3 px-5">
                          {scenarioB.estimate.mixedPlan.reservedInstances}R +{' '}
                          {scenarioB.estimate.mixedPlan.peakOnDemandInstances}OD (
                          {formatInr(scenarioB.estimate.mixedPlan.totalMonthlyCompute)}/mo)
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-5 font-medium text-slate-600">Peak Traffic / Avg Traffic</td>
                        <td className="py-3 px-5">
                          {scenarioA.estimate.elasticity.peakRps} /{' '}
                          {scenarioA.estimate.elasticity.avgRps.toFixed(1)} req/s
                        </td>
                        <td className="py-3 px-5">
                          {scenarioB.estimate.elasticity.peakRps} /{' '}
                          {scenarioB.estimate.elasticity.avgRps.toFixed(1)} req/s
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-5 font-medium text-slate-600">Over-Provision Waste %</td>
                        <td className="py-3 px-5 font-semibold">
                          {formatPercent(scenarioA.estimate.elasticity.overProvisionWastePct)}
                        </td>
                        <td className="py-3 px-5 font-semibold">
                          {formatPercent(scenarioB.estimate.elasticity.overProvisionWastePct)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-5 font-medium text-slate-600">SLA Breach Hours</td>
                        <td
                          className={`py-3 px-5 font-bold ${
                            scenarioA.estimate.elasticity.breachCount > 0
                              ? 'text-red-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {scenarioA.estimate.elasticity.breachCount} hr
                        </td>
                        <td
                          className={`py-3 px-5 font-bold ${
                            scenarioB.estimate.elasticity.breachCount > 0
                              ? 'text-red-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {scenarioB.estimate.elasticity.breachCount} hr
                        </td>
                      </tr>
                      <tr>
                        <td className="py-3 px-5 font-medium text-slate-600">On-Prem Break-Even</td>
                        <td className="py-3 px-5">
                          {scenarioA.estimate.breakEven.breakEvenMonthVsCheapestCloud
                            ? `Month ${scenarioA.estimate.breakEven.breakEvenMonthVsCheapestCloud}`
                            : '> 60 mo'}
                        </td>
                        <td className="py-3 px-5">
                          {scenarioB.estimate.breakEven.breakEvenMonthVsCheapestCloud
                            ? `Month ${scenarioB.estimate.breakEven.breakEvenMonthVsCheapestCloud}`
                            : '> 60 mo'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4">24-Hour Traffic Curve Overlay</h3>
                <div className="w-full h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trafficData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#475569' }} interval={2} />
                      <YAxis
                        tick={{ fontSize: 11, fill: '#475569' }}
                        label={{
                          value: 'req/s',
                          angle: -90,
                          position: 'insideLeft',
                          style: { fontSize: 11, fill: '#64748b' },
                        }}
                      />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line
                        type="monotone"
                        dataKey="A"
                        name={scenarioA.name}
                        stroke="#2563eb"
                        strokeWidth={2.5}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="B"
                        name={scenarioB.name}
                        stroke="#6366f1"
                        strokeWidth={2.5}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Loading comparison view…
        </div>
      }
    >
      <CompareContent />
    </Suspense>
  );
}
