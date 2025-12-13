'use client';

import { useSession } from 'next-auth/react';
import { useState, useEffect, useMemo } from 'react';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { ComparisonChart } from '@/components/charts/ComparisonChart';
import { metersToKilometers } from '@/lib/strava/utils';
import { subDays } from 'date-fns';

interface Activity {
  id: string;
  stravaActivityId: string; // Changed from bigint to string for JSON serialization
  name: string;
  type: string;
  startDate: Date;
  timezone: string | null;
  distance: number;
  movingTime: number;
  elapsedTime: number;
  averageSpeed: number | null;
  maxSpeed: number | null;
  averageHeartrate: number | null;
  maxHeartrate: number | null;
  averageCadence: number | null;
  totalElevationGain: number | null;
  elevHigh: number | null;
  elevLow: number | null;
  calories: number | null;
  deviceName: string | null;
  averagePace: number | null;
  createdAt: Date;
  updatedAt: Date;
}

type TimeRange = 'last30' | 'last60' | 'last90' | 'custom';
type Metric = 'distance' | 'activities' | 'pace' | 'elevation';

function CompareContent() {
  const { data: session } = useSession();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedMetric, setSelectedMetric] = useState<Metric>('distance');
  const [period1Range, setPeriod1Range] = useState<TimeRange>('last30');
  const [period2Range, setPeriod2Range] = useState<TimeRange>('last60');

  // Fetch activities from API
  useEffect(() => {
    const fetchActivities = async () => {
      if (!session) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/strava/activities?limit=500');
        const data = await response.json();

        if (response.ok) {
          // Convert date strings to Date objects
          const parsedActivities = data.activities.map((activity: any) => ({
            ...activity,
            startDate: new Date(activity.startDate),
            createdAt: new Date(activity.createdAt),
            updatedAt: new Date(activity.updatedAt),
          }));
          setActivities(parsedActivities);
        }
      } catch (error) {
        console.error('Failed to fetch activities:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, [session]);

  // Calculate date ranges
  const today = new Date();

  const getPeriodDates = (range: TimeRange) => {
    switch (range) {
      case 'last30':
        return { start: subDays(today, 30), end: today };
      case 'last60':
        return { start: subDays(today, 60), end: subDays(today, 30) };
      case 'last90':
        return { start: subDays(today, 90), end: subDays(today, 60) };
      default:
        return { start: subDays(today, 30), end: today };
    }
  };

  const period1Dates = getPeriodDates(period1Range);
  const period2Dates = getPeriodDates(period2Range);

  // Filter activities by period
  const period1Activities = useMemo(() => {
    return activities.filter(a => {
      const date = new Date(a.startDate);
      return date >= period1Dates.start && date <= period1Dates.end;
    });
  }, [activities, period1Dates.start, period1Dates.end]);

  const period2Activities = useMemo(() => {
    return activities.filter(a => {
      const date = new Date(a.startDate);
      return date >= period2Dates.start && date <= period2Dates.end;
    });
  }, [activities, period2Dates.start, period2Dates.end]);

  // Calculate stats for each period
  const calculateStats = (activities: Activity[]) => {
    const totalDistance = activities.reduce((sum, a) => sum + a.distance, 0);
    const totalElevation = activities.reduce((sum, a) => sum + (a.totalElevationGain || 0), 0);

    const runs = activities.filter(a => a.type === 'Run' && a.averagePace);
    const avgPace = runs.length > 0
      ? runs.reduce((sum, a) => sum + (a.averagePace || 0), 0) / runs.length
      : 0;

    return {
      distance: Math.round(metersToKilometers(totalDistance) * 10) / 10,
      activities: activities.length,
      avgPace: Math.round(avgPace * 100) / 100,
      elevation: Math.round(totalElevation),
    };
  };

  const period1Stats = calculateStats(period1Activities);
  const period2Stats = calculateStats(period2Activities);

  const period1Data = {
    label: getPeriodLabel(period1Range),
    ...period1Stats,
  };

  const period2Data = {
    label: getPeriodLabel(period2Range),
    ...period2Stats,
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="text-neutral-600 mb-6">Please sign in to compare your activities</p>
          <Button onClick={() => window.location.href = '/'}>Go to Sign In</Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-neutral-400">Loading your activities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-100">Compare Performance</h1>
          <p className="text-neutral-400 mt-1">Compare your fitness metrics across different time periods</p>
        </div>

        {/* Time Period Selectors */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <PeriodSelector
            title="Period 1"
            value={period1Range}
            onChange={setPeriod1Range}
            stats={period1Stats}
            color="primary"
          />
          <PeriodSelector
            title="Period 2"
            value={period2Range}
            onChange={setPeriod2Range}
            stats={period2Stats}
            color="secondary"
          />
        </div>

        {/* Metric Selector */}
        <div className="bg-neutral-900/50 rounded-xl shadow-lg border border-white/5 p-6 mb-8 backdrop-blur-sm">
          <h2 className="text-lg font-semibold text-neutral-100 mb-4">Select Metric to Compare</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <MetricButton
              label="Distance"
              icon="📏"
              active={selectedMetric === 'distance'}
              onClick={() => setSelectedMetric('distance')}
            />
            <MetricButton
              label="Activities"
              icon="🏃"
              active={selectedMetric === 'activities'}
              onClick={() => setSelectedMetric('activities')}
            />
            <MetricButton
              label="Pace"
              icon="⚡"
              active={selectedMetric === 'pace'}
              onClick={() => setSelectedMetric('pace')}
            />
            <MetricButton
              label="Elevation"
              icon="⛰️"
              active={selectedMetric === 'elevation'}
              onClick={() => setSelectedMetric('elevation')}
            />
          </div>
        </div>

        {/* Comparison Chart */}
        <div className="bg-neutral-900/50 rounded-xl shadow-lg border border-white/5 p-6 backdrop-blur-sm">
          <h2 className="text-lg font-semibold text-neutral-100 mb-6">Comparison Results</h2>
          <ComparisonChart
            period1Data={period1Data}
            period2Data={period2Data}
            metric={selectedMetric}
          />
        </div>

        {/* Insights */}
        <div className="mt-8 bg-linear-to-br from-primary-500/10 to-secondary-500/10 rounded-xl p-6 border border-primary-500/20">
          <h3 className="text-lg font-semibold text-neutral-100 mb-3">📊 Key Insights</h3>
          <div className="space-y-2 text-sm text-neutral-300">
            <p>• You completed <strong>{period1Stats.activities}</strong> activities in {period1Data.label}</p>
            <p>• Compared to <strong>{period2Stats.activities}</strong> activities in {period2Data.label}</p>
            <p>• Total distance changed by <strong>{((period1Stats.distance - period2Stats.distance) / period2Stats.distance * 100).toFixed(1)}%</strong></p>
            {period1Stats.avgPace > 0 && period2Stats.avgPace > 0 && (
              <p>• Average pace changed by <strong>{((period1Stats.avgPace - period2Stats.avgPace) / period2Stats.avgPace * 100).toFixed(1)}%</strong></p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function getPeriodLabel(range: TimeRange): string {
  switch (range) {
    case 'last30':
      return 'Last 30 Days';
    case 'last60':
      return '30-60 Days Ago';
    case 'last90':
      return '60-90 Days Ago';
    default:
      return 'Custom';
  }
}

interface PeriodSelectorProps {
  title: string;
  value: TimeRange;
  onChange: (value: TimeRange) => void;
  stats: {
    distance: number;
    activities: number;
    avgPace: number;
    elevation: number;
  };
  color: 'primary' | 'secondary';
}

function PeriodSelector({ title, value, onChange, stats, color }: PeriodSelectorProps) {
  const colorClasses = color === 'primary'
    ? 'border-primary-500/30 bg-primary-500/5'
    : 'border-secondary-500/30 bg-secondary-500/5';

  return (
    <div className={`bg-neutral-900/50 rounded-xl shadow-lg border ${colorClasses} p-6 backdrop-blur-sm`}>
      <h3 className="text-lg font-semibold text-neutral-100 mb-4">{title}</h3>

      <div className="space-y-2 mb-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={`period-${title}`}
            value="last30"
            checked={value === 'last30'}
            onChange={(e) => onChange(e.target.value as TimeRange)}
            className="text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-neutral-300">Last 30 Days</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={`period-${title}`}
            value="last60"
            checked={value === 'last60'}
            onChange={(e) => onChange(e.target.value as TimeRange)}
            className="text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-neutral-300">30-60 Days Ago</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={`period-${title}`}
            value="last90"
            checked={value === 'last90'}
            onChange={(e) => onChange(e.target.value as TimeRange)}
            className="text-primary-500 focus:ring-primary-500"
          />
          <span className="text-sm text-neutral-300">60-90 Days Ago</span>
        </label>
      </div>

      <div className="pt-4 border-t border-white/10 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-neutral-400">Activities:</span>
          <span className="font-semibold text-neutral-100">{stats.activities}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-400">Distance:</span>
          <span className="font-semibold text-neutral-100">{stats.distance} km</span>
        </div>
        {stats.avgPace > 0 && (
          <div className="flex justify-between">
            <span className="text-neutral-400">Avg Pace:</span>
            <span className="font-semibold text-neutral-100">{stats.avgPace.toFixed(2)} min/km</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-neutral-400">Elevation:</span>
          <span className="font-semibold text-neutral-100">{stats.elevation} m</span>
        </div>
      </div>
    </div>
  );
}

interface MetricButtonProps {
  label: string;
  icon: string;
  active: boolean;
  onClick: () => void;
}

function MetricButton({ label, icon, active, onClick }: MetricButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg border transition-all ${
        active
          ? 'border-primary-500 bg-primary-500/10 shadow-lg shadow-primary-900/20'
          : 'border-white/10 bg-neutral-800/50 hover:border-white/20 hover:bg-neutral-800'
      }`}
    >
      <span className="text-2xl">{icon}</span>
      <span className={`text-sm font-semibold ${active ? 'text-primary-400' : 'text-neutral-400'}`}>
        {label}
      </span>
    </button>
  );
}

export default function ComparePage() {
  return <CompareContent />;
}
