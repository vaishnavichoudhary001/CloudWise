'use client';

import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  TrendingDown,
  Zap,
  Shield,
  Layers,
  Clock,
  Scale,
  Cpu,
} from 'lucide-react';
import type { EstimateResult } from '@/lib/types';
import { formatInr, formatPercent } from '@/lib/format';
import { exportScenarioPdf } from '@/lib/pdf-export';
import { CostComparisonChart } from './CostComparisonChart';
import { ElasticityChart } from './ElasticityChart';
import { BreakEvenChart } from './BreakEvenChart';

interface Props {
  estimate: EstimateResult;
  title?: string;
}

const MODEL_BADGE: Record<string, string> = {
  IaaS: 'bg-blue-50 text-blue-700 border-blue-200',
  PaaS: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  SaaS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'On-Premise': 'bg-amber-50 text-amber-800 border-amber-200',
};

export function ResultsDashboard({ estimate, title }: Props) {
  const {
    recommendation,
    costComparison,
    iaasSizeComparison,
    cheapestOption,
    elasticity,
    mixedPlan,
    breakEven,
  } = estimate;

  const matchedRuleIds = recommendation.matchedRules.filter((r) => r.matched);

  return (
    <div className="space-y-8">
      {/* Recommendation Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 text-white p-6 sm:p-8 shadow-xl shadow-slate-900/10">
        <div className="pointer-events-none absolute -right-16 -top-20 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute left-10 -bottom-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-semibold border border-white/10">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                CloudWise Recommendation Engine
              </div>
              {matchedRuleIds.map((r) => (
                <span
                  key={r.id}
                  className="px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-mono font-bold text-slate-200 border border-white/10"
                >
                  Rule {r.id}
                </span>
              ))}
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              <span className="text-blue-300">{recommendation.serviceModel}</span> on a{' '}
              <span className="text-emerald-300">{recommendation.deploymentModel}</span> Cloud
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="rounded-2xl bg-white/[0.07] border border-white/10 p-4 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 text-xs font-bold text-blue-200 uppercase tracking-wide mb-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Why {recommendation.serviceModel}?
                </div>
                <p className="text-sm text-slate-100/95 leading-relaxed">
                  {recommendation.serviceReason}
                </p>
              </div>
              <div className="rounded-2xl bg-white/[0.07] border border-white/10 p-4 backdrop-blur-sm">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-200 uppercase tracking-wide mb-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  Why {recommendation.deploymentModel}?
                </div>
                <p className="text-sm text-slate-100/95 leading-relaxed">
                  {recommendation.deploymentReason}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => exportScenarioPdf(estimate, title)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-blue-50 text-sm font-bold shadow-md transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export PDF Report
            </button>
            <Link
              href="/how-we-decide"
              className="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-white/25 text-white hover:bg-white/10 text-xs font-semibold transition-colors"
            >
              View All Decision Rules →
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Cheapest Cloud
            </span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tabular-nums">
            {formatInr(cheapestOption.totalMonthlyCost)}
            <span className="text-xs font-medium text-slate-400"> / mo</span>
          </p>
          <p className="text-xs text-emerald-700 font-semibold mt-1 truncate">
            {cheapestOption.option}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Waste Avoided
            </span>
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Zap className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tabular-nums">
            {formatPercent(elasticity.overProvisionWastePct)}
          </p>
          <p className="text-xs text-slate-600 font-medium mt-1">
            Saves <strong className="text-slate-900">{formatInr(elasticity.moneySavedPerMonth)}</strong>/mo vs peak
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              SLA Breach Hours
            </span>
            <span
              className={`p-2 rounded-xl ${
                elasticity.breachCount > 0
                  ? 'bg-red-50 text-red-600'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <p
            className={`text-2xl font-extrabold mt-3 tabular-nums ${
              elasticity.breachCount > 0 ? 'text-red-600' : 'text-emerald-600'
            }`}
          >
            {elasticity.breachCount} hr{elasticity.breachCount === 1 ? '' : 's'}
          </p>
          <p className="text-xs text-slate-600 font-medium mt-1">
            From {estimate.systemParameters.scaleUpDelayHours}-hour scale-up delay
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              On-Prem Break-Even
            </span>
            <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <Scale className="w-4 h-4" />
            </span>
          </div>
          <p className="text-2xl font-extrabold text-slate-900 mt-3 tabular-nums">
            {breakEven.breakEvenMonthVsCheapestCloud
              ? `Month ${breakEven.breakEvenMonthVsCheapestCloud}`
              : '> 60 mo'}
          </p>
          <p className="text-xs text-slate-600 font-medium mt-1 truncate">
            vs {breakEven.cheapestCloudLabel}
          </p>
        </div>
      </section>

      {/* Monthly Cost Comparison Table & Chart */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Monthly Cost Comparison (30 Days / 720 Hours)
            </h3>
            <p className="text-xs text-slate-500">
              Compute, storage (₹2/GB-mo), and data transfer out (₹5/GB) shown separately.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
            Mixed Plan Bonus: {mixedPlan.reservedInstances}R + {mixedPlan.peakOnDemandInstances}OD
          </span>
        </div>

        <div className="p-6 space-y-6">
          <CostComparisonChart rows={costComparison} />

          <div className="overflow-x-auto thin-scroll rounded-2xl border border-slate-200/80">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Option</th>
                  <th className="py-3.5 px-4">Model</th>
                  <th className="py-3.5 px-4 text-right">Compute</th>
                  <th className="py-3.5 px-4 text-right">Storage</th>
                  <th className="py-3.5 px-4 text-right">Transfer</th>
                  <th className="py-3.5 px-4 text-right">Total / Month</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {costComparison.map((row) => {
                  const isCheapest = row.id === cheapestOption.id;
                  const total = Math.max(row.totalMonthlyCost, 1);
                  const computePct = (row.computeCost / total) * 100;
                  const storagePct = (row.storageCost / total) * 100;
                  const transferPct = (row.transferCost / total) * 100;
                  return (
                    <tr
                      key={row.id}
                      className={
                        isCheapest ? 'bg-emerald-50/50' : 'hover:bg-slate-50/70 transition-colors'
                      }
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-slate-900">{row.option}</span>
                          {isCheapest && (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-emerald-600 text-white">
                              Lowest Cloud
                            </span>
                          )}
                          {row.id === 'iaas-mixed' && (
                            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-700">
                              Bonus
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{row.detail}</p>
                        {/* Inline cost share bar */}
                        <div className="flex h-1.5 w-40 rounded-full overflow-hidden bg-slate-100 mt-2">
                          <div
                            className="bg-blue-600"
                            style={{ width: `${computePct}%` }}
                            title={`Compute: ${computePct.toFixed(0)}%`}
                          />
                          <div
                            className="bg-sky-500"
                            style={{ width: `${storagePct}%` }}
                            title={`Storage: ${storagePct.toFixed(0)}%`}
                          />
                          <div
                            className="bg-violet-500"
                            style={{ width: `${transferPct}%` }}
                            title={`Transfer: ${transferPct.toFixed(0)}%`}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md text-xs font-bold border ${
                            MODEL_BADGE[row.serviceModel] ?? 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {row.serviceModel}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums text-slate-700 font-medium">
                        {formatInr(row.computeCost)}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums text-slate-700 font-medium">
                        {formatInr(row.storageCost)}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums text-slate-700 font-medium">
                        {formatInr(row.transferCost)}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums font-extrabold text-slate-900">
                        {formatInr(row.totalMonthlyCost)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* IaaS VM Size Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {iaasSizeComparison.map((s) => {
              const selected = s.vmSize === estimate.selectedVmSize;
              return (
                <div
                  key={s.vmSize}
                  className={`rounded-2xl border p-4 transition-all ${
                    selected
                      ? 'border-blue-400 bg-blue-50/50 ring-1 ring-blue-400/30'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Cpu className="w-3.5 h-3.5 text-blue-600" />
                      {s.label}
                    </span>
                    {selected && (
                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-600 text-white">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Peak: <strong>{s.peakInstances}</strong> VM(s) · On-demand:{' '}
                    <strong>{formatInr(s.onDemandCompute)}</strong> · Mixed:{' '}
                    <strong className="text-emerald-700">{formatInr(s.mixedCompute)}</strong>
                  </p>
                </div>
              );
            })}
          </div>

          {/* Mixed plan highlight box */}
          <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wide text-blue-700">
                Bonus · Optimal Mixed Plan ({mixedPlan.vmLabel})
              </p>
              <p className="text-sm text-slate-800 mt-0.5">
                Keep <strong>{mixedPlan.reservedInstances} reserved</strong> instance(s) for steady
                base load and burst up to{' '}
                <strong>{mixedPlan.peakOnDemandInstances} on-demand</strong> instance(s) for peaks.
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <p className="text-xs text-slate-700">
                Saves{' '}
                <strong className="text-emerald-700">
                  {formatInr(mixedPlan.savingsVsOnDemand)}/mo
                </strong>{' '}
                vs pure on-demand
              </p>
              <p className="text-xs text-slate-700">
                Saves{' '}
                <strong className="text-emerald-700">
                  {formatInr(mixedPlan.savingsVsReserved)}/mo
                </strong>{' '}
                vs pure reserved
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Elasticity Simulator */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
              24-Hour Elasticity Simulator ({elasticity.vmLabel})
            </h3>
            <p className="text-xs text-slate-500">
              Target utilisation: {Math.round(estimate.systemParameters.targetUtilisation * 100)}% (
              {elasticity.effectiveCapacityPerInstance.toFixed(0)} req/s per instance) · Min:{' '}
              {estimate.systemParameters.minInstances} · Scale-up delay:{' '}
              {estimate.systemParameters.scaleUpDelayHours} hr
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold">
              Peak: {elasticity.peakInstances} VMs
            </span>
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200/80">
              Elastic: {elasticity.elasticInstanceHoursPerDay} VM-hrs/day
            </span>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <ElasticityChart elasticity={elasticity} />

          {/* SLA Breach table */}
          {elasticity.breachHours.length > 0 ? (
            <div className="rounded-2xl border border-red-200 bg-red-50/50 p-4">
              <div className="flex items-center gap-2 text-red-700 font-bold text-sm mb-3">
                <AlertTriangle className="w-4 h-4" />
                {elasticity.breachCount} SLA Breach Hour{elasticity.breachCount === 1 ? '' : 's'}{' '}
                Caused by 1-Hour Scale-Up Delay
              </div>
              <div className="overflow-x-auto thin-scroll">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-red-200 text-left text-red-800 uppercase tracking-wider">
                      <th className="py-2 px-3">Hour</th>
                      <th className="py-2 px-3 text-right">Traffic (req/s)</th>
                      <th className="py-2 px-3 text-right">Needed Instances</th>
                      <th className="py-2 px-3 text-right">Active Instances</th>
                      <th className="py-2 px-3 text-right">Shortfall (req/s)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-red-100">
                    {elasticity.breachHours.map((b) => (
                      <tr key={b.hour}>
                        <td className="py-2 px-3 font-semibold text-red-900 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {b.label}
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums text-slate-800">
                          {b.rps}
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums font-semibold text-slate-900">
                          {b.neededInstances}
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums font-semibold text-red-700">
                          {b.activeInstances}
                        </td>
                        <td className="py-2 px-3 text-right tabular-nums font-bold text-red-700">
                          −{b.shortfallRps} req/s
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-center gap-2 text-emerald-800 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Zero SLA breaches! Active capacity met demand at every hour despite the 1-hour
              scale-up delay.
            </div>
          )}
        </div>
      </section>

      {/* Break-Even Chart (Bonus) */}
      <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                On-Premise vs Cloud Break-Even
              </h3>
              <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-blue-100 text-blue-700">
                Bonus
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {breakEven.serversNeeded} on-premise server(s):{' '}
              {formatInr(breakEven.onPremOneTimeCost)} upfront +{' '}
              {formatInr(breakEven.onPremRecurringMonthly)}/mo recurring (power, upkeep &amp;
              storage).
            </p>
          </div>
          <div className="text-xs font-bold text-slate-800 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            {breakEven.breakEvenMonthVsCheapestCloud
              ? `On-premise becomes cheaper at Month ${breakEven.breakEvenMonthVsCheapestCloud}`
              : 'Cloud stays cheaper for all 60 months'}
          </div>
        </div>
        <div className="p-6">
          <BreakEvenChart breakEven={breakEven} />
        </div>
      </section>
    </div>
  );
}
