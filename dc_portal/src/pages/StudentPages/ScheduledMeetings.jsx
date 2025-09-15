import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from "react-native";
import axios from "axios";
import {API_URL} from '@env'


const ScheduledMeetings = () => {
  const [scheduledMeetings, setScheduledMeetings] = useState([]);
  const [historyMeetings, setHistoryMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const fetchMeetings = async () => {
    try {
      setLoading(true);
      const res = await axios.post(`${API_URL}/api/student/get_scheduled_meetings/${Number(studentId)}`);

      setScheduledMeetings(res.data.scheduled);
      setHistoryMeetings(res.data.history);
    } catch (error) {
      console.error("Error fetching meetings", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  if (loading) {
    return <ActivityIndicator size="large" style={styles.loader} />;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>Upcoming Meetings</Text>
      {scheduledMeetings.length === 0 ? (
        <Text style={styles.emptyText}>No upcoming meetings.</Text>
      ) : (
        scheduledMeetings.map((meeting) => (
          <View key={meeting.meeting_id} style={styles.card}>
            <Text style={styles.text}>Venue: {meeting.venue}</Text>
            <Text style={styles.text}>
              Date: {new Date(meeting.date_time).toLocaleString()}
            </Text>
          </View>
        ))
      )}

      <Text style={styles.sectionTitle}>Past Meetings</Text>
      {historyMeetings.length === 0 ? (
        <Text style={styles.emptyText}>No past meetings.</Text>
      ) : (
        historyMeetings.map((meeting) => (
          <View key={meeting.meeting_id} style={styles.card}>
            <Text style={styles.text}>Venue: {meeting.venue}</Text>
            <Text style={styles.text}>
              Date: {new Date(meeting.date_time).toLocaleString()}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f4f6f9",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginVertical: 12,
    color: "#333",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    paddingBottom: 4,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: "italic",
    color: "#777",
    marginBottom: 10,
  },
  card: {
    padding: 14,
    marginVertical: 8,
    backgroundColor: "#fff",
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  text: {
    fontSize: 15,
    color: "#444",
    marginBottom: 4,
  },
});


export default ScheduledMeetings;
