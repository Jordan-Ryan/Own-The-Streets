import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useApp } from '../context/AppContext';
import { BoostedRoad, StreetOwnership } from '../types';

const { width } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const { state } = useApp();
  const [boostedRoads, setBoostedRoads] = useState<BoostedRoad[]>([]);
  const [recentOwnerships, setRecentOwnerships] = useState<StreetOwnership[]>([]);

  useEffect(() => {
    // Load boosted roads and recent ownerships
    loadBoostedRoads();
    loadRecentOwnerships();
  }, []);

  const loadBoostedRoads = () => {
    // Mock boosted roads data
    const mockBoostedRoads: BoostedRoad[] = [
      {
        streetId: 'street_1',
        streetName: 'Main Street',
        multiplier: 5,
        startTime: new Date(),
        endTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
        type: 'daily',
      },
      {
        streetId: 'street_2',
        streetName: 'Central Avenue',
        multiplier: 10,
        startTime: new Date(),
        endTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        type: 'weekly',
      },
    ];
    setBoostedRoads(mockBoostedRoads);
  };

  const loadRecentOwnerships = () => {
    // Mock recent ownerships data
    const mockOwnerships: StreetOwnership[] = [
      {
        id: 'own_1',
        streetId: 'street_1',
        streetName: 'Oak Street',
        userId: state.user?.id || 'user_1',
        userName: state.user?.name || 'You',
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
        points: 150,
        distance: 1.2,
        isActive: true,
        color: '#FF6B6B',
      },
      {
        id: 'own_2',
        streetId: 'street_2',
        streetName: 'Pine Avenue',
        userId: state.user?.id || 'user_1',
        userName: state.user?.name || 'You',
        startTime: new Date(Date.now() - 5 * 60 * 60 * 1000),
        points: 280,
        distance: 2.1,
        isActive: true,
        color: '#4ECDC4',
      },
    ];
    setRecentOwnerships(mockOwnerships);
  };

  const getTimeRemaining = (endTime: Date): string => {
    const now = new Date();
    const diff = endTime.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
  };

  const getOwnershipDuration = (startTime: Date): string => {
    const now = new Date();
    const diff = now.getTime() - startTime.getTime();
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{state.user?.name || 'Runner'}</Text>
          <Text style={styles.totalPoints}>{state.user?.totalPoints || 0} Street Points</Text>
        </View>

        {/* Boosted Roads */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔥 Boosted Roads</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.boostedScroll}>
            {boostedRoads.map((road) => (
              <LinearGradient
                key={road.streetId}
                colors={['#FF6B6B', '#FF8E8E']}
                style={styles.boostedCard}
              >
                <Text style={styles.boostedTitle}>{road.streetName}</Text>
                <Text style={styles.boostedMultiplier}>{road.multiplier}x Points</Text>
                <Text style={styles.boostedTime}>{getTimeRemaining(road.endTime)}</Text>
                <Text style={styles.boostedType}>{road.type.toUpperCase()}</Text>
              </LinearGradient>
            ))}
          </ScrollView>
        </View>

        {/* Your Streets */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏃‍♂️ Your Streets</Text>
          {recentOwnerships.map((ownership) => (
            <View key={ownership.id} style={styles.ownershipCard}>
              <View style={styles.ownershipHeader}>
                <View style={[styles.colorIndicator, { backgroundColor: ownership.color }]} />
                <Text style={styles.streetName}>{ownership.streetName}</Text>
                <Text style={styles.points}>+{ownership.points}</Text>
              </View>
              <View style={styles.ownershipDetails}>
                <Text style={styles.detailText}>{ownership.distance} km</Text>
                <Text style={styles.detailText}>•</Text>
                <Text style={styles.detailText}>{getOwnershipDuration(ownership.startTime)}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>🏃‍♂️</Text>
              <Text style={styles.actionText}>Start Run</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>🗺️</Text>
              <Text style={styles.actionText}>View Map</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>👥</Text>
              <Text style={styles.actionText}>Groups</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionIcon}>🏆</Text>
              <Text style={styles.actionText}>Leaderboard</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  greeting: {
    fontSize: 16,
    color: '#6C757D',
    marginBottom: 4,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 8,
  },
  totalPoints: {
    fontSize: 18,
    color: '#FF6B6B',
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 15,
    paddingHorizontal: 20,
  },
  boostedScroll: {
    paddingLeft: 20,
  },
  boostedCard: {
    width: width * 0.7,
    padding: 20,
    borderRadius: 15,
    marginRight: 15,
  },
  boostedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  boostedMultiplier: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  boostedTime: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 4,
  },
  boostedType: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
    fontWeight: '600',
  },
  ownershipCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  ownershipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  colorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  streetName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    flex: 1,
  },
  points: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28A745',
  },
  ownershipDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    color: '#6C757D',
    marginRight: 8,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    width: (width - 60) / 2,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212529',
  },
});

export default HomeScreen;