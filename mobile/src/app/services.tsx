import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { apiRequest } from "../config/api";

type Service = {
  _id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
};

export default function ServicesScreen() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadServices();
  }, []);

  async function loadServices() {
    try {
      const data = await apiRequest("/services");
      setServices(Array.isArray(data) ? data : data.services || []);
    } catch (error: any) {
      Alert.alert("Connection Error", error.message);
    } finally {
      setLoading(false);
    }
  }

  function bookService(service: Service) {
    router.push({
      pathname: "/place-order",
      params: { service: service.name },
    });
  }

  const icons: Record<string, string> = {
  "Dry Cleaning": "DC",
  "Regular Laundry": "RL",
  "Curtain Cleaning": "CC",
  Ironing: "IR",
  "Special Garments": "SG",
};

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Our Services</Text>

      <Text style={styles.subtitle}>
        Professional garment care for your everyday needs.
      </Text>

      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Quality Garment Care</Text>
        <Text style={styles.bannerText}>
          Choose a service and book your laundry pickup.
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#174D38"
          style={{ marginTop: 40 }}
        />
      ) : services.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No services available.</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadServices}>
            <Text style={styles.buttonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        services.map((service) => (
          <View key={service._id} style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.icon}>
                {icons[service.name] || "🧺"}
              </Text>

              <View style={styles.serviceInfo}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.description}>
                  {service.description}
                </Text>
              </View>
            </View>

            <View style={styles.cardBottom}>
              <View>
                <Text style={styles.priceLabel}>Starting from</Text>
                <Text style={styles.price}>
                  Rs. {service.price}
                </Text>
                <Text style={styles.unit}>
                  {service.unit || "per item"}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.bookButton}
                onPress={() => bookService(service)}
              >
                <Text style={styles.bookText}>Book Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}

      <Text style={styles.disclaimer}>
        Prices shown are illustrative demo prices, not verified business rates.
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
    fontSize: 27,
    fontWeight: "bold",
    color: "#174D38",
  },
  subtitle: {
    color: "#778078",
    marginTop: 7,
    marginBottom: 20,
    lineHeight: 20,
  },
  banner: {
    backgroundColor: "#174D38",
    borderRadius: 14,
    padding: 22,
    marginBottom: 22,
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  bannerText: {
    color: "#E2EEE5",
    marginTop: 7,
    lineHeight: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 17,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E0E8E1",
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    fontSize: 34,
    marginRight: 14,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#174D38",
  },
  description: {
    fontSize: 12,
    color: "#778078",
    marginTop: 5,
    lineHeight: 18,
  },
  cardBottom: {
    borderTopWidth: 1,
    borderTopColor: "#EDF0ED",
    marginTop: 16,
    paddingTop: 13,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  priceLabel: {
    fontSize: 11,
    color: "#89918B",
  },
  price: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#174D38",
    marginTop: 3,
  },
  unit: {
    fontSize: 11,
    color: "#89918B",
  },
  bookButton: {
    backgroundColor: "#174D38",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 9,
  },
  bookText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  empty: {
    alignItems: "center",
    marginTop: 40,
  },
  emptyText: {
    color: "#68756E",
  },
  retryButton: {
    backgroundColor: "#174D38",
    padding: 12,
    borderRadius: 8,
    marginTop: 15,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  disclaimer: {
    fontSize: 11,
    color: "#89918B",
    textAlign: "center",
    marginTop: 15,
  },
});
