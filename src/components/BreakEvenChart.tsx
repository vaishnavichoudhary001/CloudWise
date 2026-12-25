'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BreakEvenAnalysis } from '@/lib/types';
import { formatInr } from '@/lib/format';

interface Props {
  breakEven: BreakEvenAnalysis;
}

export function BreakEvenChart({ breakEven }: Props) {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={breakEven.points} margin={{ top: 10, right: 20, left: 10, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#475569' }}
            tickFormatter={(m) => `M${m}`}
            interval={5}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#475569' }}
            tickFormatter={(v) => `₹${v >= 100000 ? `${(v / 100000).toFixed(1)}L` : `${(v / 1000).toFixed(0)}k`}`}
          />
          <Tooltip
            labelFormatter={(m) => `Month ${m}`}
            formatter={(value: number, name: string) => [formatInr(value), name]}
            contentStyle={{
              borderRadius: '0.75rem',
              borderColor: '#cbd5e1',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="onPremiseCumulative"
            name="On-Premise Cumulative"
            stroke="#dc2626"
            strokeWidth={2.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="onDemandIaasCumulative"
            name="On-Demand IaaS Cumulative"
            stroke="#2563eb"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="cheapestCloudCumulative"
            name={`Cheapest Cloud (${breakEven.cheapestCloudLabel})`}
            stroke="#059669"
            strokeWidth={2.5}
            dot={false}
          />
          {breakEven.breakEvenMonthVsCheapestCloud !== null && (
            <ReferenceLine
              x={breakEven.breakEvenMonthVsCheapestCloud}
              stroke="#059669"
              strokeDasharray="4 4"
              label={{
                value: `Break-even: M${breakEven.breakEvenMonthVsCheapestCloud}`,
                position: 'top',
                fill: '#065f46',
                fontSize: 11,
                fontWeight: 600,
              }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
