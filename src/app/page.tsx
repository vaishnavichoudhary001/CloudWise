'use client';

import { useMemo, useState } from 'react';
import { DEFAULT_WORKLOAD, SYSTEM_PARAMETERS, type VmSizeId } from '@/config/cloudwise';
import { calculateEstimate } from '@/lib/calculator';
import type { WorkloadInput } from '@/lib/types';
import { WorkloadForm } from '@/components/WorkloadForm';
import { ResultsDashboard } from '@/components/ResultsDashboard';
import { Gauge, Clock, CalendarDays, ShieldCheck } from 'lucide-react';

export default function HomePage() {
  const [workload, setWorkload] = useState<WorkloadInput>({
    name: DEFAULT_WORKLOAD.name,
    description: DEFAULT_WORKLOAD.description,
    users: DEFAULT_WORKLOAD.users,
    storageGb: DEFAULT_WORKLOAD.storageGb,
    dataOutGb: DEFAULT_WORKLOAD.dataOutGb,
    needsOsControl: DEFAULT_WORKLOAD.needsOsControl,
    dataMustStayOnCampus: DEFAULT_WORKLOAD.dataMustStayOnCampus,
    trafficCurve: [...DEFAULT_WORKLOAD.trafficCurve],
  });
  const [preferredVmSize, setPreferredVmSize] = useState<VmSizeId | undefined>(undefined);
  const [estimateTick, setEstimateTick] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccessUrl, setSaveSuccessUrl] = useState<string | null>(null);

  const estimate = useMemo(() => {
    void estimateTick;
    return calculateEstimate(workload, preferredVmSize);
  }, [workload, preferredVmSize, estimateTick]);

  const handleSaveScenario = async (name: string, description: string) => {
    setIsSaving(true);
    setSaveError(null);
    setSaveSuccessUrl(null);
    try {
      const res = await fetch('/api/scenarios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description: description || undefined,
          workload,
          preferredVmSize,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save scenario.');
      }
      setSaveSuccessUrl(data.shareUrl);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save scenario.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Polished Hero Header */}
      <section className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/80 shadow-sm p-6 sm:p-8 lg:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 text-blue-700 text-xs font-bold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              ABES Cloud Hackathon 2026 · Problem 2
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight text-slate-900 leading-tight">
              Cloud Service-Model &amp;{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Cost Advisor
              </span>
            </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Model your startup workload to get an explainable{' '}
              <strong className="font-semibold text-slate-800">IaaS / PaaS / SaaS</strong> and
              deployment recommendation, compare 30-day costs on the{' '}
              <strong className="font-semibold text-slate-800">ABES Cloud rate card</strong>, and
              simulate 24-hour elastic scaling with SLA breach detection.
            </p>
          </div>

          {/* Live System Parameter Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5 shrink-0">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
              <Gauge className="w-4 h-4 text-blue-600 shrink-0" />
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Target Util</p>
                <p className="font-bold text-slate-800">
                  {Math.round(SYSTEM_PARAMETERS.TARGET_UTILISATION * 100)}% / inst
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Scale Delay</p>
                <p className="font-bold text-slate-800">
                  {SYSTEM_PARAMETERS.SCALE_UP_DELAY_HOURS} hour
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
              <CalendarDays className="w-4 h-4 text-indigo-600 shrink-0" />
              <div>
                <p className="text-[10px] font-semibold text-slate-400 uppercase">Billing Cycle</p>
                <p className="font-bold text-slate-800">
                  {SYSTEM_PARAMETERS.DAYS_PER_MONTH} days ({SYSTEM_PARAMETERS.HOURS_PER_MONTH}h)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <p className="text-[10px] font-semibold text-emerald-600 uppercase">Pricing</p>
                <p className="font-bold text-emerald-800">Simulated (₹0)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <WorkloadForm
        value={workload}
        preferredVmSize={preferredVmSize}
        onChange={setWorkload}
        onVmSizeChange={setPreferredVmSize}
        onSubmitEstimate={() => setEstimateTick((t) => t + 1)}
        onSaveScenario={handleSaveScenario}
        isSaving={isSaving}
        saveError={saveError}
        saveSuccessUrl={saveSuccessUrl}
      />

      <ResultsDashboard estimate={estimate} title={workload.name} />
    </div>
  );
}
