import { RunningSession, Coordinate } from '../types';

export interface FitnessData {
  distance: number;
  duration: number;
  calories: number;
  averagePace: number;
  route: Coordinate[];
  startTime: Date;
  endTime: Date;
}

export class FitnessService {
  private static instance: FitnessService;

  static getInstance(): FitnessService {
    if (!FitnessService.instance) {
      FitnessService.instance = new FitnessService();
    }
    return FitnessService.instance;
  }

  // Strava API integration
  async getStravaData(accessToken: string): Promise<FitnessData[]> {
    try {
      const response = await fetch('https://www.strava.com/api/v3/athlete/activities', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch Strava data');
      }

      const activities = await response.json();
      return activities
        .filter((activity: any) => activity.type === 'Run')
        .map((activity: any) => this.mapStravaActivity(activity));
    } catch (error) {
      console.error('Error fetching Strava data:', error);
      throw error;
    }
  }

  private mapStravaActivity(activity: any): FitnessData {
    return {
      distance: activity.distance / 1000, // Convert to km
      duration: activity.moving_time, // seconds
      calories: activity.calories || 0,
      averagePace: activity.average_speed ? 1000 / activity.average_speed : 0, // seconds per km
      route: this.decodePolyline(activity.map?.polyline || ''),
      startTime: new Date(activity.start_date),
      endTime: new Date(activity.start_date_local),
    };
  }

  // Apple Health integration (iOS only)
  async getAppleHealthData(): Promise<FitnessData[]> {
    // This would require native iOS HealthKit integration
    // For now, return mock data
    return this.getMockData();
  }

  // Garmin Connect integration
  async getGarminData(accessToken: string): Promise<FitnessData[]> {
    try {
      const response = await fetch('https://apis.garmin.com/wellness-api/rest/activities', {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch Garmin data');
      }

      const activities = await response.json();
      return activities
        .filter((activity: any) => activity.activityType === 'running')
        .map((activity: any) => this.mapGarminActivity(activity));
    } catch (error) {
      console.error('Error fetching Garmin data:', error);
      throw error;
    }
  }

  private mapGarminActivity(activity: any): FitnessData {
    return {
      distance: activity.distance / 1000, // Convert to km
      duration: activity.duration, // seconds
      calories: activity.calories || 0,
      averagePace: activity.averageSpeed ? 1000 / activity.averageSpeed : 0,
      route: activity.gpsData || [],
      startTime: new Date(activity.startTime),
      endTime: new Date(activity.endTime),
    };
  }

  // Mock data for development/testing
  private getMockData(): FitnessData[] {
    return [
      {
        distance: 5.2,
        duration: 1800, // 30 minutes
        calories: 350,
        averagePace: 346, // 5:46 per km
        route: this.generateMockRoute(),
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        endTime: new Date(Date.now() - 1.5 * 60 * 60 * 1000), // 1.5 hours ago
      },
      {
        distance: 3.8,
        duration: 1200, // 20 minutes
        calories: 280,
        averagePace: 316, // 5:16 per km
        route: this.generateMockRoute(),
        startTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        endTime: new Date(Date.now() - 23.5 * 60 * 60 * 1000),
      },
    ];
  }

  private generateMockRoute(): Coordinate[] {
    // Generate a mock running route
    const startLat = 40.7128;
    const startLon = -74.0060;
    const route: Coordinate[] = [];

    for (let i = 0; i < 20; i++) {
      route.push({
        latitude: startLat + (Math.random() - 0.5) * 0.01,
        longitude: startLon + (Math.random() - 0.5) * 0.01,
      });
    }

    return route;
  }

  // Decode polyline string (used by Strava)
  private decodePolyline(polyline: string): Coordinate[] {
    if (!polyline) return [];

    const coordinates: Coordinate[] = [];
    let index = 0;
    let lat = 0;
    let lng = 0;

    while (index < polyline.length) {
      let b: number;
      let shift = 0;
      let result = 0;

      do {
        b = polyline.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);

      const dlat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lat += dlat;

      shift = 0;
      result = 0;

      do {
        b = polyline.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);

      const dlng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lng += dlng;

      coordinates.push({
        latitude: lat / 1e5,
        longitude: lng / 1e5,
      });
    }

    return coordinates;
  }

  // Create a running session from fitness data
  createRunningSession(userId: string, fitnessData: FitnessData): RunningSession {
    return {
      id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      startTime: fitnessData.startTime,
      endTime: fitnessData.endTime,
      distance: fitnessData.distance,
      duration: fitnessData.duration,
      averagePace: fitnessData.averagePace,
      calories: fitnessData.calories,
      route: fitnessData.route,
      streetsOwned: [], // Will be populated by street service
    };
  }
}