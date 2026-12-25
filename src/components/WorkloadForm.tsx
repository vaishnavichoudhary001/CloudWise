'use client';

import { useState } from 'react';
import {
  WORKLOAD_TEMPLATES,
  type VmSizeId,
} from '@/config/cloudwise';
import type { WorkloadInput } from '@/lib/types';
import { formatHourLabel } from '@/lib/format';
import { Sparkles, Server, ShieldCheck, Activity, HardDrive, ArrowUpRight, Users } from 'lucide-react';

interface Props {
  value: WorkloadInput;
  preferredVmSize?: VmSizeId;
  onChange: (next: WorkloadInput) => void;
  onVmSizeChange: (size?: VmSizeId) => void;
  onSubmitEstimate: () => void;
  onSaveScenario?: (name: string, description: string) => Promise<void>;
  isSaving?: boolean;
  saveError?: string | null;
  saveSuccessUrl?: string | null;
}

export function WorkloadForm({
  value,
  preferredVmSize,
  onChange,
  onVmSizeChange,
  onSubmitEstimate,
  onSaveScenario,
  isSaving,
  saveError,
  saveSuccessUrl,
}: Props) {
  const [scenarioName, setScenarioName] = useState(value.name || '');
  const [scenarioDesc, setScenarioDesc] = useState(value.description || '');
  const [showSavePanel, setShowSavePanel] = useState(false);

  const applyTemplate = (templateId: string) => {
    const tpl = WORKLOAD_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    setScenarioName(tpl.name);
    setScenarioDesc(tpl.description);
    onChange({
      name: tpl.name,
      description: tpl.description,
      users: tpl.users,
      storageGb: tpl.storageGb,
      dataOutGb: tpl.dataOutGb,
      needsOsControl: tpl.needsOsControl,
      dataMustStayOnCampus: tpl.dataMustStayOnCampus,
      trafficCurve: [...tpl.trafficCurve],
    });
  };

  const updateHourTraffic = (hour: number, raw: string) => {
    const parsed = Number(raw);
    const nextVal = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    const nextCurve = [...value.trafficCurve];
    nextCurve[hour] = nextVal;
    onChange({ ...value, trafficCurve: nextCurve });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveScenario) return;
    await onSaveScenario(scenarioName.trim() || 'Untitled Scenario', scenarioDesc.trim());
  };

  const peakRps = Math.max(...value.trafficCurve, 1);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/70">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Workload Profile</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Start with a template or enter custom parameters and a 24-hour traffic curve.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {WORKLOAD_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => applyTemplate(tpl.id)}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
              >
                {tpl.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Core numeric inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
              <Users className="w-3.5 h-3.5 text-blue-600" />
              Active Users
            </span>
            <input
              type="number"
              min={1}
              max={10000000}
              value={value.users}
              onChange={(e) => onChange({ ...value, users: Math.max(1, Number(e.target.value) || 0) })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
              <HardDrive className="w-3.5 h-3.5 text-blue-600" />
              Storage (GB / month)
            </span>
            <input
              type="number"
              min={0}
              max={1000000}
              value={value.storageGb}
              onChange={(e) => onChange({ ...value, storageGb: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
              <ArrowUpRight className="w-3.5 h-3.5 text-blue-600" />
              Data Transfer Out (GB)
            </span>
            <input
              type="number"
              min={0}
              max={1000000}
              value={value.dataOutGb}
              onChange={(e) => onChange({ ...value, dataOutGb: Math.max(0, Number(e.target.value) || 0) })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
              <Server className="w-3.5 h-3.5 text-blue-600" />
              IaaS VM Size
            </span>
            <select
              value={preferredVmSize ?? 'auto'}
              onChange={(e) =>
                onVmSizeChange(e.target.value === 'auto' ? undefined : (e.target.value as VmSizeId))
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="auto">Auto (cheapest fit)</option>
              <option value="small">Small (2 vCPU, 100 req/s, ₹4/hr)</option>
              <option value="medium">Medium (4 vCPU, 200 req/s, ₹8/hr)</option>
              <option value="large">Large (8 vCPU, 400 req/s, ₹16/hr)</option>
            </select>
          </label>
        </div>

        {/* Toggle constraints */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label
            className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
              value.needsOsControl
                ? 'border-blue-500 bg-blue-50/70'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <input
              type="checkbox"
              checked={value.needsOsControl}
              onChange={(e) => onChange({ ...value, needsOsControl: e.target.checked })}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <div>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <Server className="w-4 h-4 text-blue-600" />
                OS-level control required
              </span>
              <span className="text-xs text-slate-600 block mt-0.5">
                Needs root SSH, custom kernel tuning, or native Linux packages (recommends IaaS).
              </span>
            </div>
          </label>

          <label
            className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
              value.dataMustStayOnCampus
                ? 'border-indigo-500 bg-indigo-50/70'
                : 'border-slate-200 hover:bg-slate-50'
            }`}
          >
            <input
              type="checkbox"
              checked={value.dataMustStayOnCampus}
              onChange={(e) => onChange({ ...value, dataMustStayOnCampus: e.target.checked })}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <div>
              <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-indigo-600" />
                Data must stay on campus
              </span>
              <span className="text-xs text-slate-600 block mt-0.5">
                Compliance or privacy requirement keeping data on campus (Private or Hybrid cloud).
              </span>
            </div>
          </label>
        </div>

        {/* 24-hour traffic curve */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Activity className="w-3.5 h-3.5 text-blue-600" />
              24-Hour Traffic Curve (requests / second for hours 00:00 – 23:00)
            </span>
            <span className="text-xs text-slate-500">
              Peak: <strong className="text-slate-800">{Math.max(...value.trafficCurve, 0)} req/s</strong>
            </span>
          </div>

          {/* Visual preview bars */}
          <div className="flex items-end gap-1 h-16 px-2 py-2 bg-slate-50 rounded-t-xl border border-b-0 border-slate-200">
            {value.trafficCurve.map((rps, hour) => {
              const heightPct = Math.max(4, Math.round((rps / peakRps) * 100));
              return (
                <div
                  key={hour}
                  className="flex-1 bg-blue-500/80 hover:bg-blue-600 rounded-t transition-all"
                  style={{ height: `${heightPct}%` }}
                  title={`${formatHourLabel(hour)}: ${rps} req/s`}
                />
              );
            })}
          </div>

          {/* Editable 24-hour grid */}
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-2 p-3 bg-white border border-slate-200 rounded-b-xl">
            {value.trafficCurve.map((rps, hour) => (
              <label key={hour} className="block">
                <span className="text-[10px] font-medium text-slate-500 block mb-0.5 text-center">
                  {String(hour).padStart(2, '0')}h
                </span>
                <input
                  type="number"
                  min={0}
                  max={100000}
                  value={rps}
                  onChange={(e) => updateHourTraffic(hour, e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-1.5 py-1 text-xs text-center text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onSubmitEstimate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Recalculate Estimate
          </button>

          {onSaveScenario && (
            <button
              type="button"
              onClick={() => setShowSavePanel((s) => !s)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors cursor-pointer"
            >
              {showSavePanel ? 'Hide Save Form' : 'Save & Share Scenario'}
            </button>
          )}
        </div>

        {/* Save Scenario Drawer */}
        {showSavePanel && onSaveScenario && (
          <form
            onSubmit={handleSave}
            className="mt-2 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                minLength={2}
                maxLength={100}
                placeholder="Scenario name (e.g., Campus Food App v1)"
                value={scenarioName}
                onChange={(e) => setScenarioName(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                maxLength={500}
                placeholder="Optional short note"
                value={scenarioDesc}
                onChange={(e) => setScenarioDesc(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {isSaving ? 'Saving to Cloud DB…' : 'Save to Database'}
              </button>
              {saveError && <p className="text-xs text-red-600 font-medium">{saveError}</p>}
              {saveSuccessUrl && (
                <a
                  href={saveSuccessUrl}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Saved! Open shareable link → {saveSuccessUrl}
                </a>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
