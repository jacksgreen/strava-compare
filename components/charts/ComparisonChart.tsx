'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ComparisonChartProps {
  period1Data: {
    label: string;
    distance: number;
    activities: number;
    avgPace: number;
    elevation: number;
  };
  period2Data: {
    label: string;
    distance: number;
    activities: number;
    avgPace: number;
    elevation: number;
  };
  metric: 'distance' | 'activities' | 'pace' | 'elevation';
}

export function ComparisonChart({ period1Data, period2Data, metric }: ComparisonChartProps) {
  const metricConfig = {
    distance: { label: 'Total Distance (km)', key: 'distance' },
    activities: { label: 'Number of Activities', key: 'activities' },
    pace: { label: 'Average Pace (min/km)', key: 'avgPace' },
    elevation: { label: 'Total Elevation (m)', key: 'elevation' },
  };

  const config = metricConfig[metric];

  const data = [
    {
      period: period1Data.label,
      value: period1Data[config.key as keyof typeof period1Data],
      fill: '#FC4C02',
    },
    {
      period: period2Data.label,
      value: period2Data[config.key as keyof typeof period2Data],
      fill: '#0EA5E9',
    },
  ];

  // Calculate improvement
  const improvement = ((Number(data[1].value) - Number(data[0].value)) / Number(data[0].value)) * 100;
  const isImprovement = metric === 'pace' ? improvement < 0 : improvement > 0;
  const improvementText = Math.abs(improvement).toFixed(1);

  return (
    <div>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
          <XAxis
            dataKey="period"
            stroke="#737373"
            fontSize={14}
            tickLine={false}
          />
          <YAxis
            stroke="#737373"
            fontSize={12}
            tickLine={false}
            label={{ value: config.label, angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#737373' } }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'white',
              border: '1px solid #E5E5E5',
              borderRadius: '8px',
              fontSize: '14px'
            }}
            formatter={(value: number) => [value.toFixed(2), config.label]}
          />
          <Bar
            dataKey="value"
            radius={[8, 8, 0, 0]}
            fill="#0EA5E9"
          />
        </BarChart>
      </ResponsiveContainer>

      {/* Improvement Badge */}
      <div className="mt-4 text-center">
        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${
          isImprovement
            ? 'bg-success-50 text-success-700'
            : 'bg-error-50 text-error-700'
        }`}>
          <span>
            {isImprovement ? '↗️' : '↘️'}
          </span>
          <span>
            {isImprovement ? '+' : ''}{improvement > 0 ? improvementText : `-${improvementText}`}% change
          </span>
        </div>
      </div>
    </div>
  );
}
