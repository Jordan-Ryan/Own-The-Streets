import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { RunningSession, StreetOwnership } from '../types';

const ProfileScreen: React.FC = () => {
  const { state, dispatch } = useApp();
  const [runningStats, setRunningStats] = useState({
    totalDistance: 0,
    totalRuns: 0,
    totalTime: 0,
    averagePace: 0,
    caloriesBurned: 0,
  });
  const [recentSessions, setRecentSessions] = useState<RunningSession[]>([]);
  const [ownedStreets, setOwnedStreets] = useState<StreetOwnership[]>([]);

  useEffect(() => {
    loadUserStats();
    loadRecentSessions();
    loadOwnedStreets();
  }, []);

  const loadUserStats = () => {
    // Mock stats data
    setRunningStats({
      totalDistance: 45.2,
      totalRuns: 12,
      totalTime: 10800, // 3 hours in seconds
      averagePace: 360, // 6 minutes per km
      caloriesBurned: 3200,
    });
  };

  const loadRecentSessions = () => {
    // Mock recent sessions data
    const mockSessions: RunningSession[] = [
      {
        id: 'session_1',
        userId: state.user?.id || 'user_1',
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
        endTime: new Date(Date.now() - 1.5 * 60 * 60 * 1000),
        distance: 5.2,
        duration: 1800,
        averagePace: 346,
        calories: 350,
        route: [],
        streetsOwned: [],
      },
      {
        id: 'session_2',
        userId: state.user?.id || 'user_1',
        startTime: new Date(Date.now() - 24 * 60 * 60 * 1000),
        endTime: new Date(Date.now() - 23.5 * 60 * 60 * 1000),
        distance: 3.8,
        duration: 1200,
        averagePace: 316,
        calories: 280,
        route: [],
        streetsOwned: [],
      },
    ];
    setRecentSessions(mockSessions);
  };

  const loadOwnedStreets = () => {
    // Mock owned streets data
    const mockStreets: StreetOwnership[] = [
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
    setOwnedStreets(mockStreets);
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const formatPace = (secondsPerKm: number): string => {
    const minutes = Math.floor(secondsPerKm / 60);
    const seconds = secondsPerKm % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}/km`;
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const logout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: () => dispatch({ type: 'LOGOUT' })
        },
      ]
    );
  };

  const connectStrava = () => {
    Alert.alert('Connect Strava', 'This would open Strava OAuth flow');
  };

  const connectGarmin = () => {
    Alert.alert('Connect Garmin', 'This would open Garmin OAuth flow');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {state.user?.name?.charAt(0) || 'U'}
            </Text>
          </View>
          <Text style={styles.userName}>{state.user?.name || 'User'}</Text>
          <Text style={styles.userEmail}>{state.user?.email || 'user@example.com'}</Text>
          <Text style={styles.totalPoints}>{state.user?.totalPoints || 0} Street Points</Text>
        </View>

        {/* Running Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Running Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{runningStats.totalDistance.toFixed(1)}</Text>
              <Text style={styles.statLabel}>Total Distance (km)</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{runningStats.totalRuns}</Text>
              <Text style={styles.statLabel}>Total Runs</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{formatTime(runningStats.totalTime)}</Text>
              <Text style={styles.statLabel}>Total Time</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{formatPace(runningStats.averagePace)}</Text>
              <Text style={styles.statLabel}>Avg Pace</Text>
            </View>
          </View>
        </View>

        {/* Current Streets */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏃‍♂️ Current Streets</Text>
          {ownedStreets.map((street) => (
            <View key={street.id} style={styles.streetCard}>
              <View style={styles.streetHeader}>
                <View style={[styles.streetColor, { backgroundColor: street.color }]} />
                <Text style={styles.streetName}>{street.streetName}</Text>
                <Text style={styles.streetPoints}>+{street.points}</Text>
              </View>
              <View style={styles.streetDetails}>
                <Text style={styles.streetDetail}>{street.distance} km</Text>
                <Text style={styles.streetDetail}>•</Text>
                <Text style={styles.streetDetail}>
                  {Math.floor((Date.now() - street.startTime.getTime()) / (1000 * 60 * 60))}h ago
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Recent Runs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏃‍♂️ Recent Runs</Text>
          {recentSessions.map((session) => (
            <View key={session.id} style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <Text style={styles.sessionDate}>{formatDate(session.startTime)}</Text>
                <Text style={styles.sessionDistance}>{session.distance} km</Text>
              </View>
              <View style={styles.sessionDetails}>
                <Text style={styles.sessionDetail}>{formatPace(session.averagePace)}</Text>
                <Text style={styles.sessionDetail}>•</Text>
                <Text style={styles.sessionDetail}>{session.calories} cal</Text>
                <Text style={styles.sessionDetail}>•</Text>
                <Text style={styles.sessionDetail}>{formatTime(session.duration)}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Fitness App Connections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔗 Fitness Apps</Text>
          <TouchableOpacity style={styles.connectionCard} onPress={connectStrava}>
            <View style={styles.connectionInfo}>
              <Text style={styles.connectionIcon}>🏃‍♂️</Text>
              <View>
                <Text style={styles.connectionName}>Strava</Text>
                <Text style={styles.connectionStatus}>Not connected</Text>
              </View>
            </View>
            <Text style={styles.connectButton}>Connect</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.connectionCard} onPress={connectGarmin}>
            <View style={styles.connectionInfo}>
              <Text style={styles.connectionIcon}>⌚</Text>
              <View>
                <Text style={styles.connectionName}>Garmin</Text>
                <Text style={styles.connectionStatus}>Not connected</Text>
              </View>
            </View>
            <Text style={styles.connectButton}>Connect</Text>
          </TouchableOpacity>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Settings</Text>
          <TouchableOpacity style={styles.settingItem}>
            <Text style={styles.settingText}>Notifications</Text>
            <Text style={styles.settingArrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem}>
            <Text style={styles.settingText}>Privacy</Text>
            <Text style={styles.settingArrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem}>
            <Text style={styles.settingText}>Help & Support</Text>
            <Text style={styles.settingArrow}>›</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.settingItem} onPress={logout}>
            <Text style={[styles.settingText, styles.logoutText]}>Logout</Text>
            <Text style={styles.settingArrow}>›</Text>
          </TouchableOpacity>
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
  profileHeader: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 16,
    color: '#6C757D',
    marginBottom: 10,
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    width: '48%',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#6C757D',
    textAlign: 'center',
  },
  streetCard: {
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
  streetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  streetColor: {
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
  streetPoints: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28A745',
  },
  streetDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streetDetail: {
    fontSize: 14,
    color: '#6C757D',
    marginRight: 8,
  },
  sessionCard: {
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
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sessionDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
  },
  sessionDistance: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  sessionDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sessionDetail: {
    fontSize: 14,
    color: '#6C757D',
    marginRight: 8,
  },
  connectionCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  connectionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectionIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  connectionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  connectionStatus: {
    fontSize: 14,
    color: '#6C757D',
  },
  connectButton: {
    color: '#FF6B6B',
    fontWeight: '600',
    fontSize: 14,
  },
  settingItem: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 1,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingText: {
    fontSize: 16,
    color: '#212529',
  },
  logoutText: {
    color: '#DC3545',
  },
  settingArrow: {
    fontSize: 18,
    color: '#6C757D',
  },
});

export default ProfileScreen;