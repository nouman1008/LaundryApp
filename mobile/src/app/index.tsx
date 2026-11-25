import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>FAHIM LAUNDRY</Text>
            <Text style={styles.location}>F-8/2, Islamabad</Text>
          </View>
          <Text style={styles.icon}>LA</Text>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroTitle}>
            Fresh Clothes,{'\n'}Fresh Confidence.
          </Text>
          <Text style={styles.heroText}>
            Professional laundry and dry cleaning at your convenience.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={() => router.push("/place-order" as any)}
          >
            <Text style={styles.primaryButtonText}>Book a Pickup →</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Our Services</Text>
          <Pressable onPress={() => router.push("/services" as any)}>
            <Text style={styles.seeAll}>See All</Text>
          </Pressable>
        </View>

        <View style={styles.serviceGrid}>
          <ServiceCard icon="DC" title="Dry Cleaning" />
          <ServiceCard icon="RL" title="Laundry" />
          <ServiceCard icon="CC" title="Curtain Cleaning" />
          <ServiceCard icon="IR" title="Ironing" />
        </View>

        <View style={styles.offerCard}>
          <Text style={styles.offerTitle}>Easy Pickup & Delivery</Text>
          <Text style={styles.offerText}>
            Schedule your laundry pickup from home.
          </Text>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => router.push("/place-order" as any)}
          >
            <Text style={styles.secondaryButtonText}>Order Now</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Quick Access</Text>

        <View style={styles.quickLinks}>
          <QuickButton
            icon="ORD"
            title="My Orders"
            onPress={() => router.push("/orders" as any)}
          />
          <QuickButton
            icon="ME"
            title="My Profile"
            onPress={() => router.push("/profile" as any)}
          />
        </View>

        <Text style={styles.footer}>
          Fahim Laundry Demo App
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function ServiceCard({ icon, title }: { icon: string; title: string }) {
  return (
    <View style={styles.serviceCard}>
      <Text style={styles.serviceIcon}>{icon}</Text>
      <Text style={styles.serviceTitle}>{title}</Text>
    </View>
  );
}

function QuickButton({
  icon,
  title,
  onPress,
}: {
  icon: string;
  title: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.quickButton} onPress={onPress}>
      <Text style={styles.quickIcon}>{icon}</Text>
      <Text style={styles.quickText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9F7",
  },
  header: {
    padding: 22,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    fontSize: 21,
    fontWeight: "900",
    color: "#174D38",
    letterSpacing: 1,
  },
  location: {
    fontSize: 13,
    color: "#777",
    marginTop: 5,
  },
  icon: {
    fontSize: 35,
  },
  hero: {
    backgroundColor: "#174D38",
    marginHorizontal: 18,
    padding: 25,
    borderRadius: 20,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "bold",
    lineHeight: 37,
  },
  heroText: {
    color: "#E0ECE5",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 12,
  },
  primaryButton: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginTop: 22,
  },
  primaryButtonText: {
    color: "#174D38",
    fontWeight: "bold",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginTop: 28,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#202820",
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 15,
  },
  seeAll: {
    color: "#23845A",
    fontWeight: "bold",
  },
  serviceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginHorizontal: 18,
  },
  serviceCard: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 14,
    marginBottom: 12,
    alignItems: "center",
    elevation: 2,
  },
  serviceIcon: {
    fontSize: 32,
  },
  serviceTitle: {
    color: "#333",
    fontWeight: "600",
    marginTop: 10,
  },
  offerCard: {
    margin: 18,
    padding: 20,
    backgroundColor: "#E4F0E8",
    borderRadius: 16,
  },
  offerTitle: {
    color: "#174D38",
    fontSize: 18,
    fontWeight: "bold",
  },
  offerText: {
    color: "#52675A",
    marginTop: 8,
    lineHeight: 21,
  },
  secondaryButton: {
    backgroundColor: "#174D38",
    padding: 12,
    borderRadius: 9,
    alignSelf: "flex-start",
    marginTop: 15,
  },
  secondaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  quickLinks: {
    flexDirection: "row",
    marginHorizontal: 18,
    gap: 12,
  },
  quickButton: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 13,
    alignItems: "center",
  },
  quickIcon: {
    fontSize: 27,
  },
  quickText: {
    marginTop: 8,
    fontWeight: "600",
    color: "#333",
  },
  footer: {
    textAlign: "center",
    color: "#999",
    fontSize: 12,
    marginVertical: 25,
  },
});
