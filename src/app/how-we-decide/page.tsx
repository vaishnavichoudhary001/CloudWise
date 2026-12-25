import Link from 'next/link';
import { BookOpen, Sliders, IndianRupee, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { RATE_CARD, SYSTEM_PARAMETERS } from '@/config/cloudwise';
import { DECISION_RULES } from '@/lib/recommender';

export default function HowWeDecidePage() {
  const serviceRules = DECISION_RULES.filter((r) => r.category === 'Service Model');
  const deployRules = DECISION_RULES.filter((r) => r.category === 'Deployment Model');

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Advisor
        </Link>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2.5">
          <BookOpen className="w-7 h-7 text-blue-600" />
          How We Decide
        </h1>
        <p className="text-slate-600 text-sm mt-1 max-w-3xl">
          CloudWise uses a fully deterministic, transparent rule engine. No black-box scoring —
          every recommendation maps directly to the rules, system parameters, and ABES Cloud rate card below.
        </p>
      </div>

      {/* System Parameters */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Sliders className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-bold text-slate-900">
            System Parameters (Single Config File)
          </h2>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-600">
            All parameters are defined once in{' '}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-slate-800">
              src/config/cloudwise.ts
            </code>
            . Changing a value there updates the calculator, simulator, charts, API, and PDF reports simultaneously.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase">Target Utilisation</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {Math.round(SYSTEM_PARAMETERS.TARGET_UTILISATION * 100)}%
              </p>
              <p className="text-xs text-slate-500 mt-0.5">Per instance effective capacity factor</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase">Minimum Instances</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {SYSTEM_PARAMETERS.MIN_INSTANCES}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">Always running at every hour</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-semibold text-slate-500 uppercase">Scale-Up Delay</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {SYSTEM_PARAMETERS.SCALE_UP_DELAY_HOURS} hour
              </p>
              <p className="text-xs text-slate-500 mt-0.5">New instance serves traffic from next hour</p>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-sm text-blue-950">
            <strong>Core Scaling Formula:</strong>{' '}
            <code className="font-mono text-xs sm:text-sm bg-white/80 px-2 py-1 rounded">
              instancesNeeded(h) = max(MIN_INSTANCES, ceil(rps(h) / (capacity × TARGET_UTILISATION)))
            </code>
          </div>
        </div>
      </section>

      {/* Service Model Rules */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">Service Model Rules (IaaS / PaaS / SaaS)</h2>
          <p className="text-xs text-slate-500">Evaluated top to bottom — the first matching rule wins.</p>
        </div>
        <div className="divide-y divide-slate-100">
          {serviceRules.map((rule) => (
            <div key={rule.id} className="p-5 flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="flex items-center gap-2 shrink-0 sm:w-28">
                <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-slate-100 text-slate-700">
                  {rule.id}
                </span>
                <span className="text-xs font-bold px-2 py-1 rounded bg-blue-100 text-blue-800">
                  {rule.outcome}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                  {rule.condition}
                </p>
                <p className="text-xs text-slate-600">{rule.rationale}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Deployment Model Rules */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">
            Deployment Model Rules (Public / Private / Hybrid / Community)
          </h2>
          <p className="text-xs text-slate-500">Evaluated top to bottom — the first matching rule wins.</p>
        </div>
        <div className="divide-y divide-slate-100">
          {deployRules.map((rule) => (
            <div key={rule.id} className="p-5 flex flex-col sm:flex-row sm:items-start gap-4">
              <div className="flex items-center gap-2 shrink-0 sm:w-32">
                <span className="text-xs font-mono font-bold px-2 py-1 rounded bg-slate-100 text-slate-700">
                  {rule.id}
                </span>
                <span className="text-xs font-bold px-2 py-1 rounded bg-emerald-100 text-emerald-800">
                  {rule.outcome}
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  {rule.condition}
                </p>
                <p className="text-xs text-slate-600">{rule.rationale}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ABES Cloud Rate Card */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-emerald-600" />
          <h2 className="text-lg font-bold text-slate-900">ABES Cloud Rate Card (Fictional)</h2>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-5">Option</th>
                <th className="py-3 px-5">Price</th>
                <th className="py-3 px-5">Capacity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.values(RATE_CARD.iaasVms).map((vm) => (
                <tr key={vm.id}>
                  <td className="py-3 px-5 font-medium text-slate-900">
                    {vm.label} ({vm.vcpu} vCPU, {vm.ramGb} GB)
                  </td>
                  <td className="py-3 px-5 text-slate-700">₹{vm.pricePerHour} per hour</td>
                  <td className="py-3 px-5 text-slate-700">{vm.capacityRps} req/s</td>
                </tr>
              ))}
              <tr>
                <td className="py-3 px-5 font-medium text-slate-900">Reserved IaaS (any size)</td>
                <td className="py-3 px-5 text-slate-700">40% off, charged for all 720 hours/month</td>
                <td className="py-3 px-5 text-slate-700">Same as on-demand</td>
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-900">PaaS app instance</td>
                <td className="py-3 px-5 text-slate-700">₹{RATE_CARD.paas.pricePerHour} per hour, scales 1 at a time</td>
                <td className="py-3 px-5 text-slate-700">{RATE_CARD.paas.capacityRps} req/s</td>
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-900">SaaS subscription</td>
                <td className="py-3 px-5 text-slate-700">₹{RATE_CARD.saas.pricePerUserPerMonth} per user per month</td>
                <td className="py-3 px-5 text-slate-700">Unlimited</td>
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-900">On-premise server (= VM Large)</td>
                <td className="py-3 px-5 text-slate-700">
                  ₹2,40,000 one-time over 36 months + ₹3,000/month power &amp; upkeep
                </td>
                <td className="py-3 px-5 text-slate-700">400 req/s</td>
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-900">Storage</td>
                <td className="py-3 px-5 text-slate-700">₹{RATE_CARD.storagePerGbMonth} per GB-month</td>
                <td className="py-3 px-5 text-slate-700">—</td>
              </tr>
              <tr>
                <td className="py-3 px-5 font-medium text-slate-900">Data transfer out</td>
                <td className="py-3 px-5 text-slate-700">₹{RATE_CARD.dataTransferOutPerGb} per GB</td>
                <td className="py-3 px-5 text-slate-700">—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
