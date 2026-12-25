import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Database } from 'lucide-react';
import { DatabaseNotConfiguredError, getScenarioById } from '@/lib/db';
import { ScenarioDetailClient } from '@/components/ScenarioDetailClient';

export const dynamic = 'force-dynamic';

export default async function ScenarioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  try {
    const scenario = await getScenarioById(id);
    if (!scenario) {
      notFound();
    }
    return <ScenarioDetailClient scenario={scenario} />;
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 flex items-start gap-3">
          <Database className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-2 text-sm text-amber-900">
            <p className="font-bold">Database Not Configured</p>
            <p className="text-xs">{err.message}</p>
            <Link href="/" className="inline-block text-xs font-semibold text-blue-700 hover:underline">
              ← Return to Advisor
            </Link>
          </div>
        </div>
      );
    }
    throw err;
  }
}
