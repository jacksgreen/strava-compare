import type { StravaActivity } from './types';

/**
 * Convert meters per second to minutes per kilometer
 */
export function metersPerSecondToMinPerKm(mps: number): number {
  if (mps === 0) return 0;
  const secondsPerKm = 1000 / mps;
  return secondsPerKm / 60; // Convert to minutes
}

/**
 * Convert meters per second to km/h
 */
export function metersPerSecondToKmPerHour(mps: number): number {
  return mps * 3.6;
}

/**
 * Convert meters to kilometers
 */
export function metersToKilometers(meters: number): number {
  return meters / 1000;
}

/**
 * Convert meters to miles
 */
export function metersToMiles(meters: number): number {
  return meters * 0.000621371;
}

/**
 * Convert seconds to hours:minutes:seconds format
 */
export function secondsToHMS(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Convert pace (min/km) to a readable string format
 */
export function paceToString(minPerKm: number): string {
  const minutes = Math.floor(minPerKm);
  const seconds = Math.round((minPerKm - minutes) * 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Calculate average pace from a Strava activity
 */
export function calculateAveragePace(activity: StravaActivity): number | null {
  if (activity.type !== 'Run' && activity.type !== 'Walk') {
    return null;
  }

  if (activity.distance === 0 || activity.moving_time === 0) {
    return null;
  }

  const mps = activity.distance / activity.moving_time;
  return metersPerSecondToMinPerKm(mps);
}

/**
 * Format activity type for display
 */
export function formatActivityType(type: string): string {
  return type
    .split(/(?=[A-Z])/)
    .join(' ')
    .trim();
}

/**
 * Get activity type icon/emoji
 */
export function getActivityIcon(type: string): string {
  const icons: Record<string, string> = {
    Run: '🏃',
    Ride: '🚴',
    Swim: '🏊',
    Walk: '🚶',
    Hike: '🥾',
    AlpineSki: '⛷️',
    BackcountrySki: '🎿',
    Canoeing: '🛶',
    Crossfit: '🏋️',
    EBikeRide: '🚴',
    Elliptical: '🏃',
    Golf: '⛳',
    Handcycle: '🚴',
    IceSkate: '⛸️',
    InlineSkate: '⛸️',
    Kayaking: '🛶',
    Kitesurf: '🪁',
    NordicSki: '⛷️',
    RockClimbing: '🧗',
    RollerSki: '⛷️',
    Rowing: '🚣',
    Snowboard: '🏂',
    Snowshoe: '🥾',
    Soccer: '⚽',
    StairStepper: '🪜',
    StandUpPaddling: '🏄',
    Surfing: '🏄',
    VirtualRide: '🚴',
    VirtualRun: '🏃',
    WeightTraining: '🏋️',
    Windsurf: '🏄',
    Workout: '💪',
    Yoga: '🧘',
  };

  return icons[type] || '🏃';
}

/**
 * Calculate the time ago from a date
 */
export function timeAgo(date: Date | string): string {
  const now = new Date();
  const activityDate = typeof date === 'string' ? new Date(date) : date;
  const diffInSeconds = Math.floor((now.getTime() - activityDate.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 2592000) {
    const weeks = Math.floor(diffInSeconds / 604800);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 31536000) {
    const months = Math.floor(diffInSeconds / 2592000);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  } else {
    const years = Math.floor(diffInSeconds / 31536000);
    return `${years} year${years > 1 ? 's' : ''} ago`;
  }
}
