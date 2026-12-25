'use client';

import { useMemo, useState } from 'react';
import { DEFAULT_WORKLOAD, type VmSizeId } from '@/config/cloudwise';
import { calculateEstimate } from '@/lib/calculator';
import type { WorkloadInput } from '@/lib/types';
import { WorkloadForm } from '@/components/WorkloadForm';
import { ResultsDashboard } from '@/components/ResultsDashboard';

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
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
          ABES Cloud Hackathon 2026 · Problem 2
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Cloud Service-Model &amp; Cost Advisor
        </h1>
        <p className="text-slate-600 max-w-3xl text-sm sm:text-base">
          Enter your startup workload to get an explainable{' '}
          <strong className="text-slate-800">IaaS / PaaS / SaaS</strong> and deployment
          recommendation, compare monthly costs on the fictional{' '}
          <strong className="text-slate-800">ABES Cloud rate card</strong>, and simulate
          24-hour elastic scaling with scale-up delay and SLA breach detection.
        </p>
      </div>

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
