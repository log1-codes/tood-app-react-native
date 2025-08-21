import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import AddTaskModel from '../components/AddTaskModel.jsx';
import { API_URL } from '@env';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Checkbox = ({ completed }) => (
  <View style={[styles.checkboxBase, completed && styles.checkboxChecked]}>
    {completed && <Text style={styles.checkmark}>✓</Text>}
  </View>
);

const Dashboard = () => {
  const [isModalVisible, setisModalVisible] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Generate greeting dynamically
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const hour = currentDate.getHours();
  let greeting = 'Hello';
  if (hour >= 5 && hour < 12) {
    greeting = 'Good Morning';
  } else if (hour >= 12 && hour < 17) {
    greeting = 'Good Afternoon';
  } else if (hour >= 17 && hour < 21) {
    greeting = 'Good Evening';
  } else {
    greeting = 'Good Night';
  }

  const fetchTasks = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await fetch(`${API_URL}/todos`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (response.ok) {
        setTasks(data.todos || []);
      } else {
        Alert.alert('Error', data.message || 'Failed to fetch tasks.');
      }
    } catch (err) {
      Alert.alert('Error', 'An unexpected error occurred.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTasks();
  }, [fetchTasks]);

  const handleAddTask = async taskText => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: taskText }),
      });
      const data = await response.json();
      if (response.ok) {
        setTasks(prev => [...prev, data.todo]);
        setisModalVisible(false);
      } else {
        Alert.alert('Error', data.message || 'Failed to create task.');
      }
    } catch (err) {
      Alert.alert(
        'Error',
        'An unexpected error occurred while adding the task.',
      );
    }
  };

  const handleDeleteTask = async id => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/todos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setTasks(prev => prev.filter(task => task._id !== id));
      } else {
        const data = await response.json();
        Alert.alert('Error', data.message || 'Failed to delete task.');
      }
    } catch (err) {
      Alert.alert(
        'Error',
        'An unexpected error occurred while deleting the task.',
      );
    }
  };

  const handleToggleTask = async task => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;
      const response = await fetch(`${API_URL}/todos/${task._id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: !task.completed }),
      });

      if (response.ok) {
        setTasks(prev =>
          prev.map(t =>
            t._id === task._id ? { ...t, completed: !t.completed } : t,
          ),
        );
      } else {
        const data = await response.json();
        Alert.alert('Error', data.message || 'Failed to update task.');
      }
    } catch (err) {
      Alert.alert(
        'Error',
        'An unexpected error occurred while updating the task.',
      );
    }
  };

  const { totalTasks, completedTasks } = useMemo(
    () => ({
      totalTasks: tasks.length,
      completedTasks: tasks.filter(task => task.completed).length,
    }),
    [tasks],
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4F46E5']}
          />
        }
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.date}>{formattedDate}</Text>
        </View>

        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalTasks}</Text>
            <Text style={styles.statLabel}>Total Tasks</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{completedTasks}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity
            onPress={() => setisModalVisible(true)}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>Add New Task</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.recentSection}>
          <Text style={styles.sectionTitle}>My Todos</Text>
          {loading ? (
            <ActivityIndicator size="large" color="#4F46E5" />
          ) : tasks.length === 0 ? (
            <Text style={styles.noTasksText}>No tasks yet. Add one! 🎉</Text>
          ) : (
            tasks.map(task => (
              <View key={task._id} style={styles.taskItem}>
                <TouchableOpacity
                  style={styles.taskClickableArea}
                  onPress={() => handleToggleTask(task)}
                >
                  <Checkbox completed={task.completed} />
                  <Text
                    style={[
                      styles.taskText,
                      task.completed && styles.completedTask,
                    ]}
                  >
                    {task.text}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDeleteTask(task._id)}
                  style={styles.deleteButton}
                >
                  <Text style={styles.deleteButtonText}>🗑️</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <AddTaskModel
        visible={isModalVisible}
        onClose={() => setisModalVisible(false)}
        onSubmit={handleAddTask}
      />
    </SafeAreaView>
  );
};

export default Dashboard;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  scrollContent: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40 },
  header: { marginBottom: 32 },
  greeting: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  date: { fontSize: 16, color: '#6B7280', fontWeight: '400' },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: '#4F46E5',
    marginBottom: 4,
  },
  statLabel: { fontSize: 14, color: '#6B7280', fontWeight: '500' },
  divider: { width: 1, backgroundColor: '#E5E7EB', marginHorizontal: 24 },
  quickActions: { marginBottom: 40 },
  primaryButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  recentSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    minHeight: 100,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  noTasksText: { textAlign: 'center', color: '#6B7280', marginTop: 20 },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  taskClickableArea: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  taskText: { fontSize: 16, color: '#374151', marginLeft: 12 },
  completedTask: { textDecorationLine: 'line-through', color: '#9CA3AF' },
  deleteButton: { padding: 8 },
  deleteButtonText: { fontSize: 18 },
  checkboxBase: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#4F46E5',
    backgroundColor: 'transparent',
  },
  checkboxChecked: { backgroundColor: '#4F46E5' },
  checkmark: { color: 'white', fontWeight: 'bold' },
});
