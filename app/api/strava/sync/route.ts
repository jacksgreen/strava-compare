import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createStravaClient } from '@/lib/strava/client';
import { calculateAveragePace } from '@/lib/strava/utils';

export async function POST(request: NextRequest) {
  try {
    // Get the authenticated session
    const session = await getServerSession(authOptions);

    if (!session || !session.accessToken) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if there's a recent sync (within last 5 minutes)
    const recentSync = await prisma.syncHistory.findFirst({
      where: {
        userId: session.user?.email || '',
        syncedAt: {
          gte: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
        },
      },
    });

    if (recentSync) {
      return NextResponse.json(
        { error: 'Please wait at least 5 minutes between syncs' },
        { status: 429 }
      );
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user?.email || '' },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Create Strava client
    const stravaClient = createStravaClient(session.accessToken);

    // Get the timestamp of the most recent activity in our database
    const latestActivity = await prisma.activity.findFirst({
      where: { userId: user.id },
      orderBy: { startDate: 'desc' },
    });

    const after = latestActivity
      ? Math.floor(new Date(latestActivity.startDate).getTime() / 1000)
      : Math.floor(Date.now() / 1000) - 60 * 60 * 24 * 180; // 6 months ago

    // Fetch activities from Strava
    const activities = await stravaClient.getAllActivities(after, 500); // Limit to 500 activities

    let syncedCount = 0;
    let errorMessage: string | null = null;

    try {
      // Save activities to database
      for (const activity of activities) {
        const averagePace = calculateAveragePace(activity);

        await prisma.activity.upsert({
          where: { stravaActivityId: BigInt(activity.id) },
          update: {
            name: activity.name,
            type: activity.type,
            startDate: new Date(activity.start_date),
            timezone: activity.timezone,
            distance: activity.distance,
            movingTime: activity.moving_time,
            elapsedTime: activity.elapsed_time,
            averageSpeed: activity.average_speed,
            maxSpeed: activity.max_speed,
            averageHeartrate: activity.average_heartrate,
            maxHeartrate: activity.max_heartrate,
            averageCadence: activity.average_cadence,
            totalElevationGain: activity.total_elevation_gain,
            elevHigh: activity.elev_high,
            elevLow: activity.elev_low,
            calories: activity.calories,
            deviceName: activity.device_name,
            averagePace,
            rawData: activity as any,
            updatedAt: new Date(),
          },
          create: {
            userId: user.id,
            stravaActivityId: BigInt(activity.id),
            name: activity.name,
            type: activity.type,
            startDate: new Date(activity.start_date),
            timezone: activity.timezone,
            distance: activity.distance,
            movingTime: activity.moving_time,
            elapsedTime: activity.elapsed_time,
            averageSpeed: activity.average_speed,
            maxSpeed: activity.max_speed,
            averageHeartrate: activity.average_heartrate,
            maxHeartrate: activity.max_heartrate,
            averageCadence: activity.average_cadence,
            totalElevationGain: activity.total_elevation_gain,
            elevHigh: activity.elev_high,
            elevLow: activity.elev_low,
            calories: activity.calories,
            deviceName: activity.device_name,
            averagePace,
            rawData: activity as any,
          },
        });

        syncedCount++;
      }

      // Record successful sync
      await prisma.syncHistory.create({
        data: {
          userId: user.id,
          activitiesCount: syncedCount,
          success: true,
        },
      });

      return NextResponse.json({
        success: true,
        syncedCount,
        message: `Successfully synced ${syncedCount} activities`,
      });
    } catch (error) {
      errorMessage = error instanceof Error ? error.message : 'Unknown error';

      // Record failed sync
      await prisma.syncHistory.create({
        data: {
          userId: user.id,
          activitiesCount: syncedCount,
          success: false,
          errorMessage,
        },
      });

      throw error;
    }
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { error: 'Failed to sync activities', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
