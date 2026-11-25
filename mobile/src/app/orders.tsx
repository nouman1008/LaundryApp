import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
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
import { router } from "expo-router";
import { apiRequest, isValidPhone, normalizePhone } from "../config/api";

type Order = {
  _id: string;
  customerName: string;
  phone: string;
  serviceName: string;
  quantity: number;
  totalPrice: number;
  pickupDate: string;
  status: string;
  notes?: string;
};

export default function OrdersScreen() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  // Load the saved phone number from Profile
  useEffect(() => {
    loadSavedPhone();
  }, []);

  async function loadSavedPhone() {
    try {
      const saved = await AsyncStorage.getItem("laundry_profile");

      if (saved) {
        const profile = JSON.parse(saved);

        if (profile.phone) {
          setPhone(profile.phone);
        }
      }
    } catch (error) {
      console.log("Could not load saved phone:", error);
    }
  }

  // Search orders using phone number
  async function searchOrders() {
    const cleanPhone = normalizePhone(phone);

    if (!isValidPhone(phone)) {
      Alert.alert("Invalid Phone", "Enter a valid Pakistani mobile number, e.g. 03001234567.");
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const data = await apiRequest(
        `/orders?phone=${encodeURIComponent(cleanPhone)}`
      );

      setOrders(Array.isArray(data) ? data : data.orders || []);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Unable to load orders. Please try again."
      );
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }

  // Reorder an existing service
  function reorder(order: Order) {
    router.push({
      pathname: "/place-order",
      params: {
        service: order.serviceName,
      },
    });
  }

  // Status badge colors
  function statusColor(status: string) {
    switch (status) {
      case "Delivered":
      case "Completed":
        return "#218838";

      case "Processing":
      case "Picked Up":
        return "#D18A16";

      case "Cancelled":
        return "#C0392B";

      default:
        return "#4169A1";
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>My Orders</Text>

      <Text style={styles.subtitle}>
        Track your laundry orders using your registered phone number.
      </Text>

      {/* Phone number search */}
      <View style={styles.searchBox}>
        <Text style={styles.label}>Registered Phone Number</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter your phone number"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
        />

        <TouchableOpacity
          style={[
            styles.searchButton,
            loading && styles.disabledButton,
          ]}
          onPress={searchOrders}
          disabled={loading}
        >
          <Text style={styles.searchText}>
            {loading ? "Searching..." : "Find Orders"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Loading indicator */}
      {loading && (
        <ActivityIndicator
          size="large"
          color="#174D38"
          style={{ marginTop: 25 }}
        />
      )}

      {/* No orders found */}
      {!loading && searched && orders.length === 0 && (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>No Orders Found</Text>

          <Text style={styles.emptyText}>
            We couldn't find any orders for this phone number.
          </Text>

          <TouchableOpacity
            style={styles.newOrderButton}
            onPress={() => router.push("/place-order")}
          >
            <Text style={styles.newOrderText}>Place New Order</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Order cards */}
      {!loading &&
        orders.map((order) => (
          <View key={order._id} style={styles.orderCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.orderTitle}>
                {order.serviceName}
              </Text>

              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: statusColor(order.status),
                  },
                ]}
              >
                <Text style={styles.statusText}>
                  {order.status}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.detail}>
              Order ID: {order._id.slice(-8).toUpperCase()}
            </Text>

            <Text style={styles.detail}>
              Customer: {order.customerName}
            </Text>

            <Text style={styles.detail}>
              Phone: {order.phone}
            </Text>

            <Text style={styles.detail}>
              Quantity: {order.quantity}
            </Text>

            <Text style={styles.detail}>
              Pickup Date: {order.pickupDate}
            </Text>

            {order.notes ? (
              <Text style={styles.detail}>
                Notes: {order.notes}
              </Text>
            ) : null}

            <Text style={styles.total}>
              Total: Rs. {order.totalPrice}
            </Text>

            <TouchableOpacity
              style={styles.reorderButton}
              onPress={() => reorder(order)}
            >
              <Text style={styles.reorderText}>
                Reorder This Service
              </Text>
            </TouchableOpacity>
          </View>
        ))}

      <Text style={styles.note}>
        Order tracking uses the demo database. Order status updates
        are managed through the backend.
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
    fontSize: 26,
    fontWeight: "bold",
    color: "#174D38",
  },

  subtitle: {
    color: "#68756E",
    marginTop: 7,
    marginBottom: 20,
    lineHeight: 20,
  },

  searchBox: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E0E8E1",
  },

  label: {
    color: "#174D38",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 9,
  },

  input: {
    borderWidth: 1,
    borderColor: "#DCE5DE",
    borderRadius: 9,
    padding: 13,
    fontSize: 15,
    color: "#26352B",
  },

  searchButton: {
    backgroundColor: "#174D38",
    padding: 14,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 12,
  },

  disabledButton: {
    opacity: 0.6,
  },

  searchText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  emptyBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 25,
    marginTop: 25,
    alignItems: "center",
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#174D38",
  },

  emptyText: {
    color: "#778078",
    textAlign: "center",
    marginTop: 8,
  },

  newOrderButton: {
    backgroundColor: "#174D38",
    padding: 13,
    borderRadius: 9,
    marginTop: 18,
  },

  newOrderText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  orderCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 17,
    marginTop: 18,
    borderWidth: 1,
    borderColor: "#E0E8E1",
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },

  orderTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#174D38",
    flex: 1,
  },

  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },

  statusText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "bold",
  },

  divider: {
    height: 1,
    backgroundColor: "#E8EDE9",
    marginVertical: 13,
  },

  detail: {
    fontSize: 13,
    color: "#59645D",
    marginBottom: 8,
  },

  total: {
    color: "#174D38",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 8,
  },

  reorderButton: {
    backgroundColor: "#EAF2EC",
    padding: 13,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 14,
  },

  reorderText: {
    color: "#174D38",
    fontWeight: "bold",
  },

  note: {
    color: "#89918B",
    fontSize: 11,
    textAlign: "center",
    marginTop: 25,
    lineHeight: 17,
  },
});
