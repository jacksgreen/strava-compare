'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { MockActivity } from '@/lib/mock-data';
import { format, startOfWeek, endOfWeek } from 'date-fns';
import { metersToKilometers } from '@/lib/strava/utils';

interface DistanceChartProps {
  activities: MockActivity[];
}

export function DistanceChart({ activities }: DistanceChartProps) {
  // Group activities by week
  const weeklyData = activities.reduce((acc, activity) => {
    const weekStart = startOfWeek(new Date(activity.startDate));
    const weekKey = format(weekStart, 'MMM dd');

    if (!acc[weekKey]) {
      acc[weekKey] = { week: weekKey, distance: 0, activities: 0 };
    }

    acc[weekKey].distance += metersToKilometers(activity.distance);
    acc[weekKey].activities += 1;

    return acc;
  }, {} as Record<string, { week: string; distance: number; activities: number }>);

  const data = Object.values(weeklyData)
    .slice(-12) // Last 12 weeks
    .map(item => ({
      ...item,
      distance: Math.round(item.distance * 10) / 10,
    }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-neutral-500">
        No activities found
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
        <XAxis
          dataKey="week"
          stroke="#737373"
          fontSize={12}
          tickLine={false}
        />
        <YAxis
          stroke="#737373"
          fontSize={12}
          tickLine={false}
          label={{ value: 'Distance (km)', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#737373' } }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #E5E5E5',
            borderRadius: '8px',
            fontSize: '14px'
          }}
          formatter={(value: number) => [`${value} km`, 'Distance']}
        />
        <Legend />
        <Bar
          dataKey="distance"
          fill="#0EA5E9"
          radius={[8, 8, 0, 0]}
          name="Weekly Distance"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
