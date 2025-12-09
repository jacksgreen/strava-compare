// Mock data for testing without authentication

export interface MockActivity {
  id: string;
  stravaActivityId: bigint;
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

// Generate random activity data
function generateMockActivity(index: number, daysAgo: number): MockActivity {
  const types = ['Run', 'Ride', 'Swim', 'Walk'];
  const type = types[Math.floor(Math.random() * types.length)];

  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  const distance = type === 'Run'
    ? 5000 + Math.random() * 15000 // 5-20km
    : type === 'Ride'
    ? 20000 + Math.random() * 80000 // 20-100km
    : 1000 + Math.random() * 4000; // 1-5km for swim/walk

  const movingTime = type === 'Run'
    ? 1800 + Math.random() * 5400 // 30-120 min
    : type === 'Ride'
    ? 3600 + Math.random() * 10800 // 60-240 min
    : 1200 + Math.random() * 2400; // 20-60 min

  const averageSpeed = distance / movingTime;
  const averagePace = type === 'Run' ? (movingTime / 60) / (distance / 1000) : null;

  return {
    id: `mock-${index}`,
    stravaActivityId: BigInt(1000000 + index),
    name: `${type === 'Run' ? 'Morning' : type === 'Ride' ? 'Afternoon' : 'Evening'} ${type}`,
    type,
    startDate: date,
    timezone: 'America/New_York',
    distance,
    movingTime: Math.floor(movingTime),
    elapsedTime: Math.floor(movingTime * 1.1),
    averageSpeed,
    maxSpeed: averageSpeed * 1.3,
    averageHeartrate: type === 'Run' ? 150 + Math.random() * 20 : 130 + Math.random() * 20,
    maxHeartrate: type === 'Run' ? 175 + Math.random() * 15 : 155 + Math.random() * 15,
    averageCadence: type === 'Run' ? 165 + Math.random() * 15 : type === 'Ride' ? 85 + Math.random() * 10 : null,
    totalElevationGain: 50 + Math.random() * 500,
    elevHigh: 100 + Math.random() * 300,
    elevLow: 10 + Math.random() * 50,
    calories: distance * 0.06 + Math.random() * 100,
    deviceName: 'Garmin Forerunner 945',
    averagePace,
    createdAt: date,
    updatedAt: date,
  };
}

// Generate a set of mock activities spanning several months
export function generateMockActivities(count: number = 100): MockActivity[] {
  const activities: MockActivity[] = [];

  for (let i = 0; i < count; i++) {
    // Spread activities over the last 180 days (6 months)
    const daysAgo = Math.floor((i / count) * 180);
    activities.push(generateMockActivity(i, daysAgo));
  }

  // Sort by date descending (most recent first)
  return activities.sort((a, b) => b.startDate.getTime() - a.startDate.getTime());
}

// Get mock activities by type
export function getMockActivitiesByType(type: string, count: number = 100): MockActivity[] {
  return generateMockActivities(count).filter(a => a.type === type);
}

// Get mock activities by date range
export function getMockActivitiesByDateRange(
  startDate: Date,
  endDate: Date,
  count: number = 100
): MockActivity[] {
  return generateMockActivities(count).filter(
    a => a.startDate >= startDate && a.startDate <= endDate
  );
}

// Calculate mock stats
export function calculateMockStats(activities: MockActivity[]) {
  const totalDistance = activities.reduce((sum, a) => sum + a.distance, 0);
  const totalTime = activities.reduce((sum, a) => sum + a.movingTime, 0);
  const totalElevation = activities.reduce((sum, a) => sum + (a.totalElevationGain || 0), 0);

  const runs = activities.filter(a => a.type === 'Run');
  const rides = activities.filter(a => a.type === 'Ride');

  const avgPace = runs.length > 0
    ? runs.reduce((sum, a) => sum + (a.averagePace || 0), 0) / runs.length
    : 0;

  return {
    totalActivities: activities.length,
    totalDistance: Math.round(totalDistance),
    totalTime: Math.round(totalTime),
    totalElevation: Math.round(totalElevation),
    averagePace: avgPace,
    runCount: runs.length,
    rideCount: rides.length,
  };
}

// Check if we're in demo mode (via query param or env var)
export function isDemoMode(): boolean {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    return params.get('demo') === 'true';
  }
  return process.env.NEXT_PUBLIC_DEMO_MODE === 'true';
}
