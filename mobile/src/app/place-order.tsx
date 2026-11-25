import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { apiRequest, isValidDate, isValidPhone, normalizePhone } from "../config/api";

type Service = {
  _id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
};

export default function PlaceOrderScreen() {
  const params = useLocalSearchParams();

  const [services, setServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [pickupDate, setPickupDate] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadServices();
  }, []);

  async function loadServices() {
    try {
      const data = await apiRequest("/services");

      const list = Array.isArray(data) ? data : data.services || [];
      setServices(list);

      if (params.service) {
        const matchingService = list.find(
          (service: Service) =>
            service.name.toLowerCase() ===
            String(params.service).toLowerCase()
        );

        if (matchingService) {
          setSelectedService(matchingService._id);
        }
      }
    } catch (error: any) {
      Alert.alert("Connection Error", error.message);
    } finally {
      setLoading(false);
    }
  }
useEffect(() => {
  loadSavedProfile();
}, []);

async function loadSavedProfile() {
  try {
    const saved = await AsyncStorage.getItem("laundry_profile");

    if (saved) {
      const profile = JSON.parse(saved);

      setCustomerName(profile.name || "");
      setPhone(profile.phone || "");
      setAddress(profile.address || "");
    }
  } catch (error) {
    console.log("Could not load saved profile:", error);
  }
}
  async function submitOrder() {
    if (!customerName || !phone || !address || !selectedService || !pickupDate) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    if (!isValidPhone(phone)) {
      Alert.alert("Invalid Phone", "Enter a valid Pakistani mobile number, e.g. 03001234567.");
      return;
    }

    if (!isValidDate(pickupDate.trim())) {
      Alert.alert("Invalid Date", "Enter a real date in YYYY-MM-DD format, e.g. 2026-11-25.");
      return;
    }

    const qty = Number(quantity);

    if (!Number.isInteger(qty) || qty < 1) {
      Alert.alert("Invalid Quantity", "Quantity must be at least 1.");
      return;
    }

    setSubmitting(true);

    try {
      await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: normalizePhone(phone),
          address: address.trim(),
          serviceId: selectedService,
          quantity: qty,
          pickupDate: pickupDate.trim(),
          notes: notes.trim(),
        }),
      });

      Alert.alert(
        "Order Placed!",
        "Your laundry order has been submitted successfully.",
        [
          {
            text: "View My Orders",
            onPress: () => router.replace("/orders"),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert("Order Failed", error.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#174D38" />
        <Text style={styles.loadingText}>Loading services...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Book a Laundry Pickup</Text>
      <Text style={styles.subtitle}>
        Enter your details and choose the service you need.
      </Text>

      <Text style={styles.label}>Full Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your name"
        value={customerName}
        onChangeText={setCustomerName}
      />

      <Text style={styles.label}>Phone Number *</Text>
      <TextInput
        style={styles.input}
        placeholder="03XXXXXXXXX"
        keyboardType="phone-pad"
        value={phone}
        onChangeText={setPhone}
      />

      <Text style={styles.label}>Pickup Address *</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Enter your complete address"
        value={address}
        onChangeText={setAddress}
        multiline
      />

      <Text style={styles.label}>Select Service *</Text>

      {services.map((service) => (
        <TouchableOpacity
          key={service._id}
          style={[
            styles.serviceOption,
            selectedService === service._id && styles.selectedOption,
          ]}
          onPress={() => setSelectedService(service._id)}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.serviceName}>{service.name}</Text>
            <Text style={styles.serviceDescription}>
              {service.description}
            </Text>
          </View>

          <Text style={styles.price}>Rs. {service.price}</Text>
        </TouchableOpacity>
      ))}

      <Text style={styles.label}>Quantity *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter quantity"
        keyboardType="number-pad"
        value={quantity}
        onChangeText={setQuantity}
      />

      <Text style={styles.label}>Preferred Pickup Date *</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-MM-DD"
        value={pickupDate}
        onChangeText={setPickupDate}
      />

      <Text style={styles.label}>Special Instructions</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Any special care instructions?"
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <TouchableOpacity
        style={styles.submitButton}
        onPress={submitOrder}
        disabled={submitting}
      >
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.submitText}>Confirm Order</Text>
        )}
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        Educational demo: submitting an order stores it in the demo database.
        It does not notify the actual laundry business.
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
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: "#174D38",
  },
  heading: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#174D38",
  },
  subtitle: {
    color: "#68756E",
    marginTop: 7,
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#174D38",
    marginBottom: 8,
    marginTop: 14,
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
  serviceOption: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DE",
    borderRadius: 10,
    padding: 14,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
  },
  selectedOption: {
    borderColor: "#174D38",
    borderWidth: 2,
    backgroundColor: "#EDF5EF",
  },
  serviceName: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#174D38",
  },
  serviceDescription: {
    color: "#778078",
    fontSize: 12,
    marginTop: 4,
  },
  price: {
    color: "#174D38",
    fontWeight: "bold",
    marginLeft: 10,
  },
  submitButton: {
    backgroundColor: "#174D38",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 25,
  },
  submitText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  disclaimer: {
    color: "#7B847E",
    fontSize: 11,
    textAlign: "center",
    marginTop: 15,
    lineHeight: 17,
  },
});
