import axios, { AxiosInstance } from 'axios';
import type { StravaActivity, StravaAthlete, RateLimitInfo } from './types';

export class StravaClient {
  private client: AxiosInstance;
  private accessToken: string;
  private rateLimitInfo: RateLimitInfo = {
    shortTermUsage: 0,
    shortTermLimit: 100,
    longTermUsage: 0,
    longTermLimit: 1000,
  };

  constructor(accessToken: string) {
    this.accessToken = accessToken;
    this.client = axios.create({
      baseURL: 'https://www.strava.com/api/v3',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    // Intercept responses to track rate limits
    this.client.interceptors.response.use(
      (response) => {
        // Update rate limit info from headers
        const shortTermUsage = response.headers['x-ratelimit-usage'];
        const shortTermLimit = response.headers['x-ratelimit-limit'];

        if (shortTermUsage && shortTermLimit) {
          const [usage15min, usageDaily] = shortTermUsage.split(',').map(Number);
          const [limit15min, limitDaily] = shortTermLimit.split(',').map(Number);

          this.rateLimitInfo = {
            shortTermUsage: usage15min,
            shortTermLimit: limit15min,
            longTermUsage: usageDaily,
            longTermLimit: limitDaily,
          };
        }

        return response;
      },
      (error) => {
        // Handle rate limit errors
        if (error.response?.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        }
        throw error;
      }
    );
  }

  /**
   * Get rate limit information
   */
  getRateLimitInfo(): RateLimitInfo {
    return { ...this.rateLimitInfo };
  }

  /**
   * Check if we're approaching rate limits
   */
  isApproachingRateLimit(): boolean {
    const shortTermPercentage = (this.rateLimitInfo.shortTermUsage / this.rateLimitInfo.shortTermLimit) * 100;
    const longTermPercentage = (this.rateLimitInfo.longTermUsage / this.rateLimitInfo.longTermLimit) * 100;
    return shortTermPercentage > 80 || longTermPercentage > 80;
  }

  /**
   * Get current athlete information
   */
  async getAthlete(): Promise<StravaAthlete> {
    const response = await this.client.get<StravaAthlete>('/athlete');
    return response.data;
  }

  /**
   * Get activities for the authenticated athlete
   * @param page Page number (default: 1)
   * @param perPage Number of activities per page (default: 30, max: 200)
   * @param after Unix timestamp to fetch activities after this date
   */
  async getActivities(
    page: number = 1,
    perPage: number = 30,
    after?: number
  ): Promise<StravaActivity[]> {
    const params: any = {
      page,
      per_page: Math.min(perPage, 200), // Strava max is 200
    };

    if (after) {
      params.after = after;
    }

    const response = await this.client.get<StravaActivity[]>('/athlete/activities', {
      params,
    });

    return response.data;
  }

  /**
   * Get a single activity by ID
   */
  async getActivity(activityId: number): Promise<StravaActivity> {
    const response = await this.client.get<StravaActivity>(`/activities/${activityId}`);
    return response.data;
  }

  /**
   * Fetch all activities with pagination, respecting rate limits
   * @param after Unix timestamp to fetch activities after this date
   * @param maxActivities Maximum number of activities to fetch (optional)
   */
  async getAllActivities(after?: number, maxActivities?: number): Promise<StravaActivity[]> {
    const allActivities: StravaActivity[] = [];
    let page = 1;
    const perPage = 100; // Fetch more per page to reduce API calls

    while (true) {
      // Check rate limits before making request
      if (this.isApproachingRateLimit()) {
        console.warn('Approaching rate limit, pausing activity fetch');
        break;
      }

      const activities = await this.getActivities(page, perPage, after);

      if (activities.length === 0) {
        // No more activities to fetch
        break;
      }

      allActivities.push(...activities);

      // Check if we've reached the max activities limit
      if (maxActivities && allActivities.length >= maxActivities) {
        return allActivities.slice(0, maxActivities);
      }

      // If we got fewer activities than requested, we've reached the end
      if (activities.length < perPage) {
        break;
      }

      page++;
    }

    return allActivities;
  }

  /**
   * Wait for rate limit to reset (if needed)
   */
  async waitForRateLimit(): Promise<void> {
    if (this.isApproachingRateLimit()) {
      // Wait 15 minutes for short-term limit to reset
      const waitTime = 15 * 60 * 1000; // 15 minutes in milliseconds
      console.log(`Rate limit approaching, waiting ${waitTime / 1000} seconds...`);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
}

/**
 * Create a new Strava client instance
 */
export function createStravaClient(accessToken: string): StravaClient {
  return new StravaClient(accessToken);
}
