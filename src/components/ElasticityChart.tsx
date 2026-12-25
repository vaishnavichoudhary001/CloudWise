'use client';

import {
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceDot,
} from 'recharts';
import type { ElasticitySummary } from '@/lib/types';

interface Props {
  elasticity: ElasticitySummary;
}

export function ElasticityChart({ elasticity }: Props) {
  const breachDots = elasticity.hourly.filter((p) => p.isSlaBreach);

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={elasticity.hourly} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#475569' }}
            interval={2}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#475569' }}
            label={{
              value: 'Instances',
              angle: -90,
              position: 'insideLeft',
              style: { fontSize: 11, fill: '#64748b' },
            }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '0.75rem',
              borderColor: '#cbd5e1',
              fontSize: '12px',
            }}
            formatter={(value: number, name: string) => {
              if (name === 'neededInstances') return [`${value} instances`, 'Needed (Demand)'];
              if (name === 'activeInstances') return [`${value} instances`, 'Active (With 1h Delay)'];
              if (name === 'fixedPeakInstances') return [`${value} instances`, 'Fixed Peak Provisioning'];
              return [value, name];
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: '12px' }}
            formatter={(value) => {
              if (value === 'neededInstances') return 'Needed (Demand)';
              if (value === 'activeInstances') return 'Active (1h Scale-Up Delay)';
              if (value === 'fixedPeakInstances') return 'Fixed Peak Provisioning';
              return value;
            }}
          />
          <Area
            type="stepAfter"
            dataKey="neededInstances"
            fill="#dbeafe"
            stroke="#2563eb"
            strokeWidth={2}
            fillOpacity={0.65}
          />
          <Line
            type="stepAfter"
            dataKey="activeInstances"
            stroke="#f59e0b"
            strokeWidth={2.5}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="fixedPeakInstances"
            stroke="#64748b"
            strokeWidth={2}
            strokeDasharray="6 4"
            dot={false}
          />
          {breachDots.map((b) => (
            <ReferenceDot
              key={b.hour}
              x={b.label}
              y={b.activeInstances}
              r={5}
              fill="#dc2626"
              stroke="#ffffff"
              strokeWidth={1.5}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
