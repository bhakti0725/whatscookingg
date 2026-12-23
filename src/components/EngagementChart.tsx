'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';

export interface ChartRow {
  label: string;
  value: number | null;
  color: string;
}

function ChartTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-label">{label}</div>
      <div>{payload[0].value} avg engagement</div>
    </div>
  );
}

const AXIS = { stroke: '#9c98a8', fontSize: 12, tickLine: false, axisLine: false };

export default function EngagementChart({
  rows,
  horizontal = false,
}: {
  rows: ChartRow[];
  horizontal?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={rows} layout={horizontal ? 'vertical' : 'horizontal'}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#34323f"
          vertical={horizontal}
          horizontal={!horizontal}
        />
        {horizontal ? (
          <>
            <XAxis type="number" {...AXIS} />
            <YAxis type="category" dataKey="label" width={140} {...AXIS} />
          </>
        ) : (
          <>
            <XAxis dataKey="label" {...AXIS} />
            <YAxis {...AXIS} />
          </>
        )}
        <Tooltip content={ChartTooltip} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar
          dataKey="value"
          isAnimationActive={false}
          radius={horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]}
        >
          {rows.map((row) => (
            <Cell key={row.label} fill={row.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
