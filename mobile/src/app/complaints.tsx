import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, isValidPhone, normalizePhone } from "../config/api";

export default function ComplaintsScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Automatically load saved customer details
  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const saved = await AsyncStorage.getItem("laundry_profile");

      if (saved) {
        const profile = JSON.parse(saved);

        setName(profile.name || "");
        setPhone(profile.phone || "");
      }
    } catch (error) {
      console.log("Could not load customer profile:", error);
    }
  }

  // Submit complaint to backend
  async function submitComplaint() {
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanMessage = message.trim();
    const cleanOrderId = orderId.trim();

    if (!cleanName || !cleanPhone || !cleanMessage) {
      Alert.alert(
        "Missing Information",
        "Please enter your name, phone number and complaint."
      );
      return;
    }

    if (!isValidPhone(cleanPhone)) {
      Alert.alert("Invalid Phone", "Enter a valid Pakistani mobile number, e.g. 03001234567.");
      return;
    }

    setLoading(true);

    try {
      const complaintData: {
        customerName: string;
        phone: string;
        message: string;
        orderId?: string;
      } = {
        customerName: cleanName,
        phone: normalizePhone(cleanPhone),
        message: cleanMessage,
      };

      if (cleanOrderId) {
        complaintData.orderId = cleanOrderId;
      }

      await apiRequest("/complaints", {
        method: "POST",
        body: JSON.stringify(complaintData),
      });

      Alert.alert(
        "Complaint Submitted",
        "Thank you. Your feedback has been recorded.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );

      setMessage("");
      setOrderId("");
    } catch (error: any) {
      Alert.alert(
        "Submission Failed",
        error.message || "Unable to submit your complaint."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>Complaints & Feedback</Text>

      <Text style={styles.subtitle}>
        Your feedback helps us improve our laundry services.
      </Text>

      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>
          We value your feedback!
        </Text>

        <Text style={styles.infoText}>
          Report damaged garments, delayed delivery, or any issue
          related to your laundry order.
        </Text>
      </View>

      <Text style={styles.label}>Customer Name *</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your name"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Phone Number *</Text>

      <TextInput
        style={styles.input}
        placeholder="03XXXXXXXXX"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <Text style={styles.label}>Order ID (Optional)</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your order ID"
        value={orderId}
        onChangeText={setOrderId}
        autoCapitalize="characters"
      />

      <Text style={styles.label}>
        Your Complaint / Feedback *
      </Text>

      <TextInput
        style={[styles.input, styles.messageInput]}
        placeholder="Describe your issue or feedback..."
        value={message}
        onChangeText={setMessage}
        multiline
        textAlignVertical="top"
      />

      <TouchableOpacity
        style={[
          styles.submitButton,
          loading && styles.disabledButton,
        ]}
        onPress={submitComplaint}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitText}>
            Submit Feedback
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Text style={styles.backText}>Go Back</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        Fahim Laundry | F-8/2, Islamabad
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9F7",
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  heading: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#174D38",
  },

  subtitle: {
    color: "#778078",
    marginTop: 8,
    marginBottom: 20,
    lineHeight: 20,
  },

  infoBox: {
    backgroundColor: "#EAF2EC",
    padding: 17,
    borderRadius: 12,
    marginBottom: 15,
  },

  infoTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#174D38",
  },

  infoText: {
    color: "#59645D",
    fontSize: 13,
    marginTop: 7,
    lineHeight: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#174D38",
    marginTop: 16,
    marginBottom: 8,
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DE",
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
  },

  messageInput: {
    minHeight: 130,
  },

  submitButton: {
    backgroundColor: "#174D38",
    padding: 17,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 25,
  },

  disabledButton: {
    opacity: 0.6,
  },

  submitText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },

  backButton: {
    padding: 14,
    alignItems: "center",
    marginTop: 8,
  },

  backText: {
    color: "#174D38",
    fontWeight: "600",
  },

  footer: {
    color: "#89918B",
    fontSize: 12,
    textAlign: "center",
    marginTop: 20,
  },
});
