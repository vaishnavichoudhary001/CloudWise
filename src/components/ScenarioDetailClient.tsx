'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Copy, Check, ArrowLeft, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import type { SavedScenario } from '@/lib/types';
import { ResultsDashboard } from './ResultsDashboard';

interface Props {
  scenario: SavedScenario;
}

export function ScenarioDetailClient({ scenario }: Props) {
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this saved scenario permanently?')) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/scenarios/${scenario.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete scenario.');
      }
      router.push('/scenarios');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete.');
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <Link
            href="/scenarios"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Saved Scenarios
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">{scenario.name}</h1>
          {scenario.description && (
            <p className="text-sm text-slate-600 mt-1">{scenario.description}</p>
          )}
          <p className="text-xs text-slate-400 mt-1.5">
            ID: <code className="font-mono text-slate-600">{scenario.id}</code> · Saved{' '}
            {new Date(scenario.createdAt).toLocaleString('en-IN')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied Link
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Share URL
              </>
            )}
          </button>

          <Link
            href={`/compare?a=${scenario.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-xs font-semibold text-blue-700"
          >
            Compare with another
          </Link>

          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-medium">
          {error}
        </div>
      )}

      <ResultsDashboard estimate={scenario.estimate} title={scenario.name} />
    </div>
  );
}
