'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';

interface Activity {
  startDate: Date;
  totalElevationGain: number | null;
  name: string;
}

interface ElevationChartProps {
  activities: Activity[];
}

export function ElevationChart({ activities }: ElevationChartProps) {
  const data = activities
    .filter(a => a.totalElevationGain && a.totalElevationGain > 0)
    .slice(0, 20)
    .reverse()
    .map(activity => ({
      date: format(new Date(activity.startDate), 'MMM dd'),
      elevation: Math.round(activity.totalElevationGain || 0),
      name: activity.name,
    }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-neutral-500">
        No elevation data found
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
        <XAxis
          dataKey="date"
          stroke="#737373"
          fontSize={12}
          tickLine={false}
        />
        <YAxis
          stroke="#737373"
          fontSize={12}
          tickLine={false}
          label={{ value: 'Elevation (m)', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#737373' } }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E5E5',
            borderRadius: '8px',
            fontSize: '14px'
          }}
          formatter={(value: number) => [`${value} m`, 'Elevation']}
        />
        <Legend />
        <Area
          type="monotone"
          dataKey="elevation"
          stroke="#10B981"
          fill="#10B981"
          fillOpacity={0.3}
          strokeWidth={2}
          name="Elevation Gain"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
