import { StreetOwnership, Street, Coordinate, BoostedRoad } from '../types';

export class StreetService {
  private static instance: StreetService;
  private streets: Map<string, Street> = new Map();
  private ownerships: Map<string, StreetOwnership> = new Map();

  static getInstance(): StreetService {
    if (!StreetService.instance) {
      StreetService.instance = new StreetService();
    }
    return StreetService.instance;
  }

  // Calculate points based on distance and ownership duration
  calculatePoints(distance: number, durationHours: number, isBoosted: boolean = false, boostMultiplier: number = 1): number {
    const basePoints = Math.floor(distance * 10); // 10 points per km
    const durationPoints = Math.floor(durationHours * 5); // 5 points per hour
    const totalPoints = basePoints + durationPoints;
    
    return isBoosted ? Math.floor(totalPoints * boostMultiplier) : totalPoints;
  }

  // Check if a coordinate is on a street
  isOnStreet(coordinate: Coordinate, street: Street): boolean {
    // Simplified implementation - in reality, you'd use more sophisticated algorithms
    // like point-in-polygon or distance-to-line calculations
    const threshold = 0.001; // ~100m threshold
    
    for (let i = 0; i < street.coordinates.length - 1; i++) {
      const start = street.coordinates[i];
      const end = street.coordinates[i + 1];
      
      const distance = this.calculateDistance(coordinate, start);
      if (distance < threshold) {
        return true;
      }
    }
    return false;
  }

  // Calculate distance between two coordinates
  private calculateDistance(coord1: Coordinate, coord2: Coordinate): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(coord2.latitude - coord1.latitude);
    const dLon = this.toRad(coord2.longitude - coord1.longitude);
    const lat1 = this.toRad(coord1.latitude);
    const lat2 = this.toRad(coord2.latitude);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  // Create a new street ownership
  createOwnership(
    streetId: string,
    streetName: string,
    userId: string,
    userName: string,
    distance: number,
    isBoosted: boolean = false,
    boostMultiplier: number = 1
  ): StreetOwnership {
    const ownership: StreetOwnership = {
      id: `ownership_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      streetId,
      streetName,
      userId,
      userName,
      startTime: new Date(),
      points: this.calculatePoints(distance, 0, isBoosted, boostMultiplier),
      distance,
      isActive: true,
      color: this.generateUserColor(userId),
    };

    this.ownerships.set(ownership.id, ownership);
    return ownership;
  }

  // Generate a consistent color for a user
  private generateUserColor(userId: string): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9'
    ];
    const hash = userId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    return colors[Math.abs(hash) % colors.length];
  }

  // Get all active ownerships for a user
  getUserOwnerships(userId: string): StreetOwnership[] {
    return Array.from(this.ownerships.values())
      .filter(ownership => ownership.userId === userId && ownership.isActive);
  }

  // Get all ownerships for a street
  getStreetOwnerships(streetId: string): StreetOwnership[] {
    return Array.from(this.ownerships.values())
      .filter(ownership => ownership.streetId === streetId);
  }

  // End ownership (when someone else runs the street)
  endOwnership(ownershipId: string): StreetOwnership | null {
    const ownership = this.ownerships.get(ownershipId);
    if (ownership) {
      ownership.isActive = false;
      ownership.endTime = new Date();
      
      // Recalculate points based on actual duration
      const durationHours = (ownership.endTime.getTime() - ownership.startTime.getTime()) / (1000 * 60 * 60);
      ownership.points = this.calculatePoints(ownership.distance, durationHours);
      
      return ownership;
    }
    return null;
  }

  // Generate random boosted roads
  generateBoostedRoads(streets: Street[]): BoostedRoad[] {
    const boostedRoads: BoostedRoad[] = [];
    const now = new Date();
    
    // Daily boosted road
    const dailyEnd = new Date(now);
    dailyEnd.setDate(dailyEnd.getDate() + 1);
    dailyEnd.setHours(0, 0, 0, 0);
    
    const randomDailyStreet = streets[Math.floor(Math.random() * streets.length)];
    boostedRoads.push({
      streetId: randomDailyStreet.id,
      streetName: randomDailyStreet.name,
      multiplier: 5,
      startTime: now,
      endTime: dailyEnd,
      type: 'daily'
    });

    // Weekly boosted road
    const weeklyEnd = new Date(now);
    weeklyEnd.setDate(weeklyEnd.getDate() + 7);
    weeklyEnd.setHours(0, 0, 0, 0);
    
    const randomWeeklyStreet = streets[Math.floor(Math.random() * streets.length)];
    boostedRoads.push({
      streetId: randomWeeklyStreet.id,
      streetName: randomWeeklyStreet.name,
      multiplier: 10,
      startTime: now,
      endTime: weeklyEnd,
      type: 'weekly'
    });

    return boostedRoads;
  }
}