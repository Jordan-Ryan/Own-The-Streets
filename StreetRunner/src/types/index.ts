export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  totalPoints: number;
  currentStreets: StreetOwnership[];
  groupId?: string;
}

export interface StreetOwnership {
  id: string;
  streetId: string;
  streetName: string;
  userId: string;
  userName: string;
  startTime: Date;
  endTime?: Date;
  points: number;
  distance: number;
  isActive: boolean;
  color: string;
}

export interface Street {
  id: string;
  name: string;
  coordinates: Coordinate[];
  length: number;
  isBoosted: boolean;
  boostMultiplier: number;
  boostEndTime?: Date;
}

export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface Group {
  id: string;
  name: string;
  members: User[];
  leaderboard: LeaderboardEntry[];
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  totalPoints: number;
  ownedStreets: number;
  rank: number;
}

export interface RunningSession {
  id: string;
  userId: string;
  startTime: Date;
  endTime?: Date;
  distance: number;
  duration: number;
  averagePace: number;
  calories: number;
  route: Coordinate[];
  streetsOwned: StreetOwnership[];
}

export interface BoostedRoad {
  streetId: string;
  streetName: string;
  multiplier: number;
  startTime: Date;
  endTime: Date;
  type: 'daily' | 'weekly';
}