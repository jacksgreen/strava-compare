'use client';

import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { useState, useMemo, Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { generateMockActivities, calculateMockStats, type MockActivity } from '@/lib/mock-data';
import { getActivityIcon, metersToKilometers, secondsToHMS, paceToString } from '@/lib/strava/utils';
import { PaceChart } from '@/components/charts/PaceChart';
import { DistanceChart } from '@/components/charts/DistanceChart';
import { ElevationChart } from '@/components/charts/ElevationChart';
import { motion } from 'framer-motion';

function DashboardContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const isDemoMode = searchParams?.get('demo') === 'true';

  // Use mock data in demo mode or when not authenticated
  const useMockData = isDemoMode || !session;
  const mockActivities = useMemo(() => useMockData ? generateMockActivities(100) : [], [useMockData]);
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    if (useMockData) {
      setSyncing(true);
      // Simulate sync delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      setSyncing(false);
      alert('Demo mode - no sync needed!');
      return;
    }

    setSyncing(true);
    try {
      const response = await fetch('/api/strava/sync', { method: 'POST' });
      const data = await response.json();

      if (response.ok) {
        alert(`Successfully synced ${data.syncedCount} activities!`);
      } else {
        alert(`Sync failed: ${data.error}`);
      }
    } catch (error) {
      alert('Sync failed: Network error');
    } finally {
      setSyncing(false);
    }
  };

  const stats = useMemo(() => calculateMockStats(mockActivities), [mockActivities]);

  if (!useMockData && !session) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Authentication Required</h1>
          <p className="text-neutral-600 mb-6">Please sign in to view your dashboard</p>
          <Button onClick={() => window.location.href = '/'}>Go to Sign In</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Demo Banner */}
        {isDemoMode && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-secondary-900/20 border border-secondary-500/20 rounded-lg p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">👋</span>
              <div>
                <p className="font-semibold text-secondary-200">Demo Mode</p>
                <p className="text-sm text-secondary-400">You're viewing sample data. Connect your Strava to see your real activities.</p>
              </div>
            </div>
            <Button size="sm" onClick={() => window.location.href = '/'}>
              Connect Strava
            </Button>
          </motion.div>
        )}

        {/* Header Section */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-neutral-100">Dashboard</h1>
            <p className="text-neutral-400 mt-1">Track your fitness progress over time</p>
          </div>
          <Button onClick={handleSync} disabled={syncing}>
            {syncing ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Syncing...
              </>
            ) : (
              <>
                <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Sync Activities
              </>
            )}
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Activities"
            value={stats.totalActivities.toString()}
            icon="🏃"
            trend="+12% from last month"
          />
          <StatsCard
            title="Total Distance"
            value={`${Math.round(metersToKilometers(stats.totalDistance))} km`}
            icon="📏"
            trend="+8% from last month"
          />
          <StatsCard
            title="Total Time"
            value={secondsToHMS(stats.totalTime)}
            icon="⏱️"
            trend="+15% from last month"
          />
          <StatsCard
            title="Elevation Gain"
            value={`${Math.round(stats.totalElevation)} m`}
            icon="⛰️"
            trend="+5% from last month"
          />
        </div>

        {/* Charts Section */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-neutral-900/50 rounded-xl shadow-lg border border-white/5 p-6 backdrop-blur-sm">
            <h2 className="text-lg font-semibold text-neutral-100 mb-4">Pace Trend</h2>
            <PaceChart activities={mockActivities} />
          </div>

          <div className="bg-neutral-900/50 rounded-xl shadow-lg border border-white/5 p-6 backdrop-blur-sm">
            <h2 className="text-lg font-semibold text-neutral-100 mb-4">Weekly Distance</h2>
            <DistanceChart activities={mockActivities} />
          </div>
        </div>

        <div className="bg-neutral-900/50 rounded-xl shadow-lg border border-white/5 p-6 mb-8 backdrop-blur-sm">
          <h2 className="text-lg font-semibold text-neutral-100 mb-4">Elevation Gain</h2>
          <ElevationChart activities={mockActivities} />
        </div>

        {/* Activity List */}
        <div className="bg-neutral-900/50 rounded-xl shadow-lg border border-white/5 overflow-hidden backdrop-blur-sm">
          <div className="px-6 py-4 border-b border-white/5">
            <h2 className="text-xl font-semibold text-neutral-100">Recent Activities</h2>
          </div>

          <div className="divide-y divide-white/5">
            {mockActivities.slice(0, 20).map((activity, index) => (
              <ActivityRow key={activity.id} activity={activity} index={index} />
            ))}
          </div>

          {mockActivities.length > 20 && (
            <div className="px-6 py-4 bg-neutral-900/50 border-t border-white/5 text-center">
              <Button variant="ghost" size="sm">
                Load More Activities
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

interface StatsCardProps {
  title: string;
  value: string;
  icon: string;
  trend?: string;
}

function StatsCard({ title, value, icon, trend }: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-neutral-900/50 rounded-xl shadow-lg border border-white/5 p-6 backdrop-blur-sm"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="text-3xl">{icon}</div>
        {trend && (
          <span className="text-xs font-medium text-success-400 bg-success-500/10 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <p className="text-sm text-neutral-400 mb-1">{title}</p>
      <p className="text-2xl font-bold text-neutral-100">{value}</p>
    </motion.div>
  );
}

interface ActivityRowProps {
  activity: MockActivity;
  index: number;
}

function ActivityRow({ activity, index }: ActivityRowProps) {
  const date = new Date(activity.startDate);
  const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const formattedTime = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
      className="px-6 py-4 hover:bg-white/5 transition-colors"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <div className="text-2xl">{getActivityIcon(activity.type)}</div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-neutral-200 truncate">{activity.name}</h3>
            <p className="text-sm text-neutral-400">
              {formattedDate} at {formattedTime}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div className="text-right">
            <p className="font-semibold text-neutral-200">
              {metersToKilometers(activity.distance).toFixed(2)} km
            </p>
            <p className="text-neutral-500">Distance</p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-neutral-200">
              {secondsToHMS(activity.movingTime)}
            </p>
            <p className="text-neutral-500">Time</p>
          </div>

          {activity.averagePace && (
            <div className="text-right">
              <p className="font-semibold text-neutral-200">
                {paceToString(activity.averagePace)} /km
              </p>
              <p className="text-neutral-500">Pace</p>
            </div>
          )}

          {activity.totalElevationGain && (
            <div className="text-right">
              <p className="font-semibold text-neutral-200">
                {Math.round(activity.totalElevationGain)} m
              </p>
              <p className="text-neutral-500">Elevation</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-neutral-400">Loading dashboard...</p>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  );
}
