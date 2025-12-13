import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get the authenticated session
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user?.email || '' },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // Filter by activity type
    const startDate = searchParams.get('startDate'); // Filter by start date
    const endDate = searchParams.get('endDate'); // Filter by end date
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build where clause
    const where: any = {
      userId: user.id,
    };

    if (type) {
      where.type = type;
    }

    if (startDate || endDate) {
      where.startDate = {};
      if (startDate) {
        where.startDate.gte = new Date(startDate);
      }
      if (endDate) {
        where.startDate.lte = new Date(endDate);
      }
    }

    // Fetch activities
    const [activities, totalCount] = await Promise.all([
      prisma.activity.findMany({
        where,
        orderBy: { startDate: 'desc' },
        take: limit,
        skip: offset,
        select: {
          id: true,
          stravaActivityId: true,
          name: true,
          type: true,
          startDate: true,
          timezone: true,
          distance: true,
          movingTime: true,
          elapsedTime: true,
          averageSpeed: true,
          maxSpeed: true,
          averageHeartrate: true,
          maxHeartrate: true,
          averageCadence: true,
          totalElevationGain: true,
          elevHigh: true,
          elevLow: true,
          calories: true,
          deviceName: true,
          averagePace: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.activity.count({ where }),
    ]);

    // Convert BigInt to string for JSON serialization
    const serializedActivities = activities.map(activity => ({
      ...activity,
      stravaActivityId: activity.stravaActivityId.toString(),
    }));

    return NextResponse.json({
      activities: serializedActivities,
      totalCount,
      limit,
      offset,
      hasMore: offset + limit < totalCount,
    });
  } catch (error) {
    console.error('Fetch activities error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch activities' },
      { status: 500 }
    );
  }
}
