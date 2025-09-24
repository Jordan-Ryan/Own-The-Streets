import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { Group, LeaderboardEntry } from '../types';

const GroupsScreen: React.FC = () => {
  const { state } = useApp();
  const [groups, setGroups] = useState<Group[]>([]);
  const [currentGroup, setCurrentGroup] = useState<Group | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  useEffect(() => {
    loadGroups();
    loadLeaderboard();
  }, []);

  const loadGroups = () => {
    // Mock groups data
    const mockGroups: Group[] = [
      {
        id: 'group_1',
        name: 'Morning Runners',
        members: [
          { id: 'user_1', name: 'John Doe', email: 'john@example.com', totalPoints: 1250, currentStreets: [] },
          { id: 'user_2', name: 'Jane Smith', email: 'jane@example.com', totalPoints: 980, currentStreets: [] },
          { id: 'user_3', name: 'Mike Johnson', email: 'mike@example.com', totalPoints: 750, currentStreets: [] },
        ],
        leaderboard: [],
      },
      {
        id: 'group_2',
        name: 'Weekend Warriors',
        members: [
          { id: 'user_4', name: 'Sarah Wilson', email: 'sarah@example.com', totalPoints: 1100, currentStreets: [] },
          { id: 'user_5', name: 'Tom Brown', email: 'tom@example.com', totalPoints: 890, currentStreets: [] },
        ],
        leaderboard: [],
      },
    ];
    setGroups(mockGroups);
    setCurrentGroup(mockGroups[0]);
  };

  const loadLeaderboard = () => {
    // Mock leaderboard data
    const mockLeaderboard: LeaderboardEntry[] = [
      { userId: 'user_1', userName: 'John Doe', totalPoints: 1250, ownedStreets: 8, rank: 1 },
      { userId: 'user_2', userName: 'Jane Smith', totalPoints: 980, ownedStreets: 6, rank: 2 },
      { userId: 'user_3', userName: 'Mike Johnson', totalPoints: 750, ownedStreets: 4, rank: 3 },
      { userId: 'user_4', userName: 'Sarah Wilson', totalPoints: 650, ownedStreets: 5, rank: 4 },
      { userId: 'user_5', userName: 'Tom Brown', email: 'tom@example.com', totalPoints: 520, ownedStreets: 3, rank: 5 },
    ];
    setLeaderboard(mockLeaderboard);
  };

  const createGroup = () => {
    if (!newGroupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }

    const newGroup: Group = {
      id: `group_${Date.now()}`,
      name: newGroupName.trim(),
      members: state.user ? [state.user] : [],
      leaderboard: [],
    };

    setGroups([...groups, newGroup]);
    setCurrentGroup(newGroup);
    setNewGroupName('');
    setShowCreateGroup(false);
    Alert.alert('Success', 'Group created successfully!');
  };

  const joinGroup = (group: Group) => {
    if (state.user && !group.members.find(member => member.id === state.user?.id)) {
      const updatedGroup = {
        ...group,
        members: [...group.members, state.user],
      };
      
      const updatedGroups = groups.map(g => g.id === group.id ? updatedGroup : g);
      setGroups(updatedGroups);
      setCurrentGroup(updatedGroup);
      Alert.alert('Success', `Joined ${group.name}!`);
    }
  };

  const getRankIcon = (rank: number): string => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `${rank}`;
    }
  };

  const getRankColor = (rank: number): string => {
    switch (rank) {
      case 1: return '#FFD700';
      case 2: return '#C0C0C0';
      case 3: return '#CD7F32';
      default: return '#6C757D';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Groups & Leaderboard</Text>
          <TouchableOpacity 
            style={styles.createButton}
            onPress={() => setShowCreateGroup(true)}
          >
            <Text style={styles.createButtonText}>+ Create Group</Text>
          </TouchableOpacity>
        </View>

        {/* Create Group Modal */}
        {showCreateGroup && (
          <View style={styles.modal}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Create New Group</Text>
              <TextInput
                style={styles.input}
                placeholder="Group name"
                value={newGroupName}
                onChangeText={setNewGroupName}
                autoFocus
              />
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={styles.cancelButton}
                  onPress={() => setShowCreateGroup(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.confirmButton}
                  onPress={createGroup}
                >
                  <Text style={styles.confirmButtonText}>Create</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Current Group */}
        {currentGroup && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Current Group</Text>
            <View style={styles.groupCard}>
              <Text style={styles.groupName}>{currentGroup.name}</Text>
              <Text style={styles.groupMembers}>{currentGroup.members.length} members</Text>
            </View>
          </View>
        )}

        {/* Available Groups */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Available Groups</Text>
          {groups.map((group) => (
            <TouchableOpacity 
              key={group.id} 
              style={styles.groupItem}
              onPress={() => joinGroup(group)}
            >
              <View style={styles.groupInfo}>
                <Text style={styles.groupItemName}>{group.name}</Text>
                <Text style={styles.groupItemMembers}>{group.members.length} members</Text>
              </View>
              <Text style={styles.joinButton}>Join</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Leaderboard */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏆 Leaderboard</Text>
          {leaderboard.map((entry) => (
            <View key={entry.userId} style={styles.leaderboardItem}>
              <View style={styles.rankContainer}>
                <Text style={[styles.rankIcon, { color: getRankColor(entry.rank) }]}>
                  {getRankIcon(entry.rank)}
                </Text>
                <Text style={styles.rankNumber}>{entry.rank}</Text>
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{entry.userName}</Text>
                <Text style={styles.userStats}>{entry.ownedStreets} streets • {entry.totalPoints} points</Text>
              </View>
              <TouchableOpacity style={styles.viewStreetsButton}>
                <Text style={styles.viewStreetsText}>View Streets</Text>
              </TouchableOpacity>
            </View>
          ))}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
  },
  createButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    width: '80%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#DEE2E6',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginRight: 10,
    backgroundColor: '#F8F9FA',
  },
  cancelButtonText: {
    textAlign: 'center',
    color: '#6C757D',
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#FF6B6B',
  },
  confirmButtonText: {
    textAlign: 'center',
    color: '#FFFFFF',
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
  groupCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  groupName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 5,
  },
  groupMembers: {
    fontSize: 14,
    color: '#6C757D',
  },
  groupItem: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  groupInfo: {
    flex: 1,
  },
  groupItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  groupItemMembers: {
    fontSize: 14,
    color: '#6C757D',
  },
  joinButton: {
    color: '#FF6B6B',
    fontWeight: '600',
    fontSize: 14,
  },
  leaderboardItem: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rankContainer: {
    alignItems: 'center',
    marginRight: 15,
    minWidth: 40,
  },
  rankIcon: {
    fontSize: 20,
    marginBottom: 2,
  },
  rankNumber: {
    fontSize: 12,
    color: '#6C757D',
    fontWeight: '600',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 4,
  },
  userStats: {
    fontSize: 14,
    color: '#6C757D',
  },
  viewStreetsButton: {
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  viewStreetsText: {
    fontSize: 12,
    color: '#FF6B6B',
    fontWeight: '600',
  },
});

export default GroupsScreen;