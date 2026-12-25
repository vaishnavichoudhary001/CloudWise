'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CostBreakdownRow } from '@/lib/types';
import { formatInr } from '@/lib/format';

interface Props {
  rows: CostBreakdownRow[];
}

export function CostComparisonChart({ rows }: Props) {
  const data = rows.map((row) => ({
    name: row.option
      .replace('IaaS VM ', 'VM ')
      .replace('App Instance', '')
      .replace('Subscription', '')
      .replace('Server (= VM Large)', '')
      .trim(),
    Compute: Math.round(row.computeCost),
    Storage: Math.round(row.storageCost),
    Transfer: Math.round(row.transferCost),
    Total: Math.round(row.totalMonthlyCost),
  }));

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 8, bottom: 24 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#475569' }}
            interval={0}
            angle={-15}
            textAnchor="end"
            height={52}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#475569' }}
            tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
          />
          <Tooltip
            formatter={(value: number, name: string) => [formatInr(value), name]}
            contentStyle={{
              borderRadius: '0.75rem',
              borderColor: '#cbd5e1',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar dataKey="Compute" stackId="a" fill="#2563eb" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Storage" stackId="a" fill="#0ea5e9" radius={[0, 0, 0, 0]} />
          <Bar dataKey="Transfer" stackId="a" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
