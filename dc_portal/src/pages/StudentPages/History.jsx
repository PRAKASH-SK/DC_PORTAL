import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import {API_URL} from '@env'
import AsyncStorage from '@react-native-async-storage/async-storage';

const History = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [studentId,setStudentId] =useState(null);

  // Get student ID from navigation params or use a default
  useEffect(() => {
  const fetchUserId = async () => {
    try {
    const storedId = await AsyncStorage.getItem('user_id');
    if (storedId) setStudentId(storedId);
    else navigation.replace('Login'); // if no ID, redirect to login
  } catch (error) {
    console.error("Failed to fetch user ID:", error);
  }// if you want to store it in state
  };
  fetchUserId();
}, []);


  const fetchComplaintHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/complaints/history/${Number(studentId)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setComplaints(data.data || []);
      } else {
        Alert.alert('Error', data.message || 'Failed to fetch complaint history');
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
      Alert.alert('Error', 'Network error. Please check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchComplaintHistory();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchComplaintHistory();
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = date.toLocaleString('default', { month: 'short' }).toUpperCase();
    const year = date.getFullYear();
    const time = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${day} ${month} ${year} - ${time}`;
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'accepted':
      case 'active':
        return '#22c55e';
      case 'revoked':
      case 'expired':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const getStatusBackgroundColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'accepted':
      case 'active':
        return '#dcfce7';
      case 'revoked':
      case 'expired':
        return '#fef2f2';
      default:
        return '#f3f4f6';
    }
  };

  const ComplaintCard = ({ complaint }) => (
    <View style={styles.cardContainer}>
      <View style={styles.cardHeader}>
        <Text style={styles.dateText}>{formatDate(complaint.date_time)}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusBackgroundColor(complaint.status) },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: getStatusColor(complaint.status) },
            ]}
          >
            {complaint.status || 'Unknown'}
          </Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.issueRow}>
          <Text style={styles.label}>Issue:</Text>
          <Text style={styles.value}>
            {complaint.issue || 'No issue description'}
          </Text>
        </View>

        <View style={styles.venueRow}>
          <Text style={styles.label}>Venue:</Text>
          <Text style={styles.value}>
            {complaint.venue || 'No venue specified'}
          </Text>
        </View>

        <Text
          style={[styles.statusLabel, { color: getStatusColor(complaint.status) }]}
        >
          {complaint.status || 'Unknown'}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.loadingText}>Loading complaint history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.pageTitle}>My History:</Text>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {complaints.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="document-text-outline"
                size={48}
                color="#9ca3af"
              />
              <Text style={styles.emptyText}>No complaint history found</Text>
              <Text style={styles.emptySubtext}>
                Your complaint records will appear here
              </Text>
            </View>
          ) : (
            <View style={styles.cardsContainer}>
              {complaints.map((complaint, index) => (
                <ComplaintCard key={index} complaint={complaint} />
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#6366f1',
    marginBottom: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6b7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
  },
  cardsContainer: {
    gap: 16,
  },
  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  cardContent: {
    gap: 8,
  },
  issueRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  venueRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    minWidth: 60,
    marginRight: 8,
  },
  value: {
    fontSize: 14,
    color: '#6b7280',
    flex: 1,
  },
  statusLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    textTransform: 'capitalize',
  },
});

export default History;
