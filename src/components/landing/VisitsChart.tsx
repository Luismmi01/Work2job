/**
 * Work2Job - Visits Chart
 * Gráfica de visitas a la landing del negocio.
 */

'use client';

import React, { useId } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { VisitDay } from '@/core/demo/landing-analytics';

function shortDate(iso: string): string {
  const [, month, day] = iso.split('-');
  return `${day}/${month}`;
}

export interface VisitsChartProps {
  days: VisitDay[];
  height?: number;
}

export function VisitsChart({ days, height = 220 }: VisitsChartProps) {
  const gradientId = useId().replace(/:/g, '');
  const data = days.map((day) => ({
    ...day,
    label: shortDate(day.date),
  }));

  return (
    <div className="min-w-0" style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0A2540" stopOpacity={0.32} />
              <stop offset="100%" stopColor="#0A2540" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#dce4ef" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: '#6583b0' }}
            tickLine={false}
            axisLine={false}
            interval={Math.max(0, Math.ceil(data.length / 7) - 1)}
            minTickGap={12}
          />
          <YAxis
            width={40}
            tick={{ fontSize: 10, fill: '#6583b0' }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 8,
              border: '1px solid #dce4ef',
              fontSize: 12,
              color: '#0A2540',
            }}
            labelFormatter={(label) => `Día ${label}`}
            formatter={(value) => [`${Number(value).toLocaleString('es-MX')} visitas`, 'Visitas']}
          />
          <Area
            type="monotone"
            dataKey="visits"
            name="Visitas"
            stroke="#0A2540"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default VisitsChart;
