import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { isValidPhone, normalizePhone } from "../config/api";

export default function ProfileScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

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
        setAddress(profile.address || "");
      }
    } catch {
      Alert.alert("Error", "Could not load your profile.");
    }
  }

  async function saveProfile() {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      Alert.alert("Missing Information", "Please complete all fields.");
      return;
    }

    if (!isValidPhone(phone)) {
      Alert.alert("Invalid Phone", "Enter a valid Pakistani mobile number, e.g. 03001234567.");
      return;
    }

    setSaving(true);

    try {
      await AsyncStorage.setItem(
        "laundry_profile",
        JSON.stringify({
          name: name.trim(),
          phone: phone.trim() ? normalizePhone(phone) : "",
          address: address.trim(),
        })
      );

      Alert.alert("Success", "Your profile has been saved.");
    } catch {
      Alert.alert("Error", "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>FL</Text>
      </View>

      <Text style={styles.heading}>My Profile</Text>
      <Text style={styles.subtitle}>
        Manage your personal information.
      </Text>

      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Phone Number</Text>
      <TextInput
        style={styles.input}
        placeholder="03XXXXXXXXX"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <Text style={styles.label}>Home Address</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Enter your complete address"
        value={address}
        onChangeText={setAddress}
        multiline
      />

      <TouchableOpacity
        style={styles.saveButton}
        onPress={saveProfile}
        disabled={saving}
      >
        <Text style={styles.buttonText}>
          {saving ? "Saving..." : "Save Profile"}
        </Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>My Account</Text>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => router.push("/orders")}
      >
        <Text style={styles.menuIcon}>📦</Text>
        <View style={styles.menuInfo}>
          <Text style={styles.menuTitle}>My Orders</Text>
          <Text style={styles.menuSubtitle}>View and track your orders</Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuItem}
        onPress={() => router.push("/complaints")}
      >
        <Text style={styles.menuIcon}>💬</Text>
        <View style={styles.menuInfo}>
          <Text style={styles.menuTitle}>Complaints & Feedback</Text>
          <Text style={styles.menuSubtitle}>
            Share your experience with us
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerTitle}>Fahim Laundry</Text>
        <Text style={styles.footerText}>Customer Service Demo</Text>
        <Text style={styles.footerText}>F-8/2, Islamabad</Text>
      </View>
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
  avatar: {
    width: 85,
    height: 85,
    borderRadius: 45,
    backgroundColor: "#174D38",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 10,
  },
  avatarText: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#174D38",
    textAlign: "center",
    marginTop: 15,
  },
  subtitle: {
    textAlign: "center",
    color: "#778078",
    marginTop: 6,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#174D38",
    marginTop: 15,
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
  multiline: {
    minHeight: 85,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#174D38",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 22,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#174D38",
    marginTop: 30,
    marginBottom: 12,
  },
  menuItem: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  menuIcon: {
    fontSize: 25,
    marginRight: 13,
  },
  menuInfo: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#174D38",
  },
  menuSubtitle: {
    fontSize: 12,
    color: "#7B857E",
    marginTop: 4,
  },
  arrow: {
    fontSize: 25,
    color: "#174D38",
  },
  footer: {
    alignItems: "center",
    marginTop: 30,
  },
  footerTitle: {
    color: "#174D38",
    fontWeight: "bold",
    fontSize: 16,
  },
  footerText: {
    color: "#89918B",
    fontSize: 12,
    marginTop: 5,
  },
});
