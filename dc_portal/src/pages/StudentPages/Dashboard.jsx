import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput,
  Image,
} from "react-native";
import axios from "axios";
import { API_URL } from '@env'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

const Dashboard = () => {
  const navigation = useNavigation()
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [reason, setReason] = useState("");
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [studentId, setStudentId] = useState(null);
  const [studentName, setStudentName] = useState(null);

  useEffect(() => {
    const fetchUserIdAndComplaints = async () => {
      try {
        const storedId = await AsyncStorage.getItem('user_id');
        const storename = await AsyncStorage.getItem('user_name');

        if (!storedId) {
          navigation.navigate('Login');
          return;
        }

        setStudentId(storedId);
        setStudentName(storename);

        try {
          setLoading(true);
          console.log(studentId)
          const res = await axios.get(`${API_URL}/api/student/get_complaints/${Number(storedId)}`);

          if (res.data.success) {
            const data = res.data.data.map((c) => {
              const complaintTime = new Date(c.date_time).getTime();
              const currentTime = new Date().getTime();
              const sixHoursInMs = 6 * 60 * 60 * 1000;
              const elapsedMs = currentTime - complaintTime;
              const remainingMs = sixHoursInMs - elapsedMs;
              const remainingSeconds = Math.max(0, Math.floor(remainingMs / 1000));

              return {
                id: c.complaint_id,
                date: c.complaint_date,
                time: c.complaint_time,
                code: c.complaint_id,
                venue: c.venue,
                details: c.complaint,
                faculty_name: c.faculty_name,
                faculty_emailid: c.faculty_emailid,
                timer: remainingSeconds,
                isActive: remainingSeconds > 0,
              };
            });
            setComplaints(data);
          } else {
            setComplaints([]);
          }
        } catch (err) {
          console.error("Failed to fetch complaints:", err);
          Alert.alert("Error", "Failed to fetch complaints. Please check your connection.");
        }
      } catch (error) {
        console.error("Failed to fetch user ID:", error);
        Alert.alert("Error", "Failed to fetch user data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserIdAndComplaints();
  }, [studentId]);

  // useEffect for updating timers
  useEffect(() => {
    const interval = setInterval(() => {
      setComplaints((prevComplaints) =>
        prevComplaints.map((complaint) => {
          const newTimer = Math.max(0, complaint.timer - 1);
          return {
            ...complaint,
            timer: newTimer,
            isActive: newTimer > 0,
          };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleComplaintResponse = async (complaintId, action, reason = null) => {
    try {
      if (!studentId) {
        Alert.alert("Error", "Session expired. Please login again.");
        navigation.navigate('Login');
        return;
      }
      const response = await axios.patch(
        `${API_URL}/api/student/action_complaint/${complaintId}/${Number(studentId)}`,
        { action, reason }
      );

      if (response.data.success) {
        setComplaints((prev) =>
          prev.filter((c) => c.id !== complaintId)
        );
        Alert.alert("Success", response.data.message);
      }
    } catch (err) {
      console.error("Response error:", err);
      Alert.alert("Error", "Failed to process your response. Please try again.");
    }
  };

  const handleAccept = (complaintId) => {
    Alert.alert("Accept Complaint", "Confirm accepting this complaint?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Accept",
        onPress: () => handleComplaintResponse(complaintId, 'accept'),
      },
    ]);
  };

  const handleRevoke = (complaintId) => {
    setSelectedComplaint(complaintId);
    setShowModal(true);
  };

  const submitRevoke = async () => {
    if (!reason.trim()) {
      Alert.alert("Error", "Please enter a reason to revoke this complaint");
      return;
    }

    await handleComplaintResponse(selectedComplaint, 'revoke', reason);
    setShowModal(false);
    setReason("");
    setSelectedComplaint(null);
  };

  const renderComplaintCard = (complaint) => (
    <View key={complaint.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.codeText}>{complaint.code}</Text>
        <Text
          style={[
            styles.timerText,
            complaint.timer > 0 ? styles.activeTimer : null,
          ]}
        >
          {formatTime(complaint.timer)}
        </Text>
      </View>

      <View style={styles.cardContent}>

        <View style={styles.complaintRow}>
          <Text style={styles.label}>Complaint Details:</Text>
          <Text style={styles.valueText}>{complaint.details}</Text>
        </View>

        <View style={styles.complaintRow}>
          <Text style={styles.label}>Venue:</Text>
          <Text style={styles.valueText}>{complaint.venue}</Text>
        </View>

        <View style={styles.complaintRow}>
          <Text style={styles.label}>Complaint Date:</Text>
          <Text style={styles.valueText}>{complaint.date}</Text>
        </View>

        <View style={styles.complaintRow}>
          <Text style={styles.label}>Complaint Time:</Text>
          <Text style={styles.valueText}>{complaint.time}</Text>
        </View>

        <View style={styles.complaintRow}>
          <Text style={styles.label}>Complainty By:</Text>
          <Text style={styles.valueText}>{complaint.faculty_name}</Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.acceptButton}
          onPress={() => handleAccept(complaint.id)}
          disabled={!complaint.isActive}
        >
          <Text style={styles.acceptButtonText}>ACCEPT</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.revokeButton}
          onPress={() => handleRevoke(complaint.id)}
          disabled={!complaint.isActive}
        >
          <Text style={styles.revokeButtonText}>REVOKE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['right', 'bottom', 'left']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      <View style={styles.welcomeContainer}>
        <Image
          source={require("../../assets/profile.jpeg")}
          style={styles.profileImage}
        />
        <View style={styles.welcomeTextContainer}>
          <Text style={styles.welcomeText}>Welcome, {studentName}</Text>
          <Text style={{ color: '#6c757d', fontSize: 14 }}>Your Complaint Dashboard</Text>
        </View>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#e63946" />
          <Text style={{ marginTop: 12, color: '#6c757d', fontSize: 14 }}>Loading complaints...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        >
          <View style={styles.complaintsContainer}>
            {complaints.length > 0 ? (
              complaints.map(renderComplaintCard)
            ) : (
              <View style={{
                alignItems: 'center',
                marginTop: 40,
                backgroundColor: '#fff',
                padding: 20,
                borderRadius: 12,
                elevation: 2
              }}>
                <Text style={{
                  textAlign: "center",
                  fontSize: 16,
                  color: "#6c757d",
                  marginBottom: 8,
                  fontWeight: '500'
                }}>
                  No Active Complaints
                </Text>
                <Text style={{
                  textAlign: "center",
                  fontSize: 14,
                  color: "#adb5bd"
                }}>
                  You're all caught up!
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}

      {/* Revoke Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={{
              fontSize: 18,
              marginBottom: 16,
              color: '#2d3436',
              fontWeight: '600'
            }}>
              Revoke Complaint
            </Text>
            <Text style={{
              fontSize: 14,
              marginBottom: 12,
              color: '#6c757d'
            }}>
              Please provide a reason for revoking this complaint:
            </Text>
            <TextInput
              placeholder="Enter your reason here..."
              value={reason}
              onChangeText={setReason}
              style={styles.input}
              multiline={true}
              numberOfLines={3}
              textAlignVertical="top"
            />
            <View style={{ flexDirection: "row", marginTop: 20 }}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#6c757d" }]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#e63946" }]}
                onPress={submitRevoke}
              >
                <Text style={styles.modalButtonText}>Submit Revoke</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa"
  },
  welcomeContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
    elevation: 2,
  },
  profileImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  welcomeTextContainer: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2d3436",
    marginBottom: 4
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16
  },
  complaintsContainer: {
    paddingBottom: 80
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  cardHeader: {
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e9ecef",
  },
  dateText: {
    fontSize: 13,
    color: "#6c757d",
    fontWeight: "600"
  },
  complaintRow: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: 'flex-start'
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#495057",
    width: 140,
  },
  codeText: {
    fontSize: 14,
    color: "#e63946",
    fontWeight: "700",
    backgroundColor: "#fff1f0",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  valueText: {
    fontSize: 14,
    color: "#495057",
    flex: 1,
    lineHeight: 20
  },
  timerText: {
    fontSize: 15,
    color: "#495057",
    fontFamily: "monospace",
    fontWeight: "600"
  },
  activeTimer: {
    color: "#e63946",
    fontWeight: "700",
    backgroundColor: "#fff1f0",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e9ecef",
  },
  acceptButton: {
    backgroundColor: "#2b9348",
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
    elevation: 1,
  },
  revokeButton: {
    backgroundColor: "#e63946",
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    marginLeft: 8,
    elevation: 1,
  },
  acceptButtonText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 14,
  },
  revokeButtonText: {
    color: "#fff",
    fontWeight: "bold",
    textAlign: "center",
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  modalBox: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 16,
    width: "85%",
    elevation: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: "#dee2e6",
    padding: 12,
    borderRadius: 8,
    fontSize: 15,
    backgroundColor: "#f8f9fa",
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    marginHorizontal: 6,
    borderRadius: 8,
    elevation: 1,
  },
  modalButtonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 14,
  },
});

export default Dashboard;
