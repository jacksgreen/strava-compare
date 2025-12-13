'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { format } from 'date-fns';

interface Activity {
  type: string;
  startDate: Date;
  averagePace: number | null;
  name: string;
}

interface PaceChartProps {
  activities: Activity[];
}

export function PaceChart({ activities }: PaceChartProps) {
  // Filter for running activities and prepare data
  const data = activities
    .filter(a => a.type === 'Run' && a.averagePace)
    .slice(0, 30) // Last 30 runs
    .reverse()
    .map(activity => ({
      date: format(new Date(activity.startDate), 'MMM dd'),
      pace: activity.averagePace,
      name: activity.name,
    }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-neutral-500">
        No running activities found
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={data}>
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
          label={{ value: 'Pace (min/km)', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#737373' } }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E5E5',
            borderRadius: '8px',
            fontSize: '14px'
          }}
          formatter={(value: number) => [`${value.toFixed(2)} min/km`, 'Pace']}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="pace"
          stroke="#FC4C02"
          strokeWidth={2}
          dot={{ fill: '#FC4C02', r: 4 }}
          activeDot={{ r: 6 }}
          name="Average Pace"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
