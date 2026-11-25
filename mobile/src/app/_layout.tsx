import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />

      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#FFFFFF",
          },
          headerTintColor: "#174D38",
          headerTitleStyle: {
            fontWeight: "bold",
          },
          contentStyle: {
            backgroundColor: "#F7F9F7",
          },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />

        <Stack.Screen
          name="services"
          options={{
            title: "Our Services",
          }}
        />

        <Stack.Screen
          name="place-order"
          options={{
            title: "Place Order",
          }}
        />

        <Stack.Screen
          name="orders"
          options={{
            title: "My Orders",
          }}
        />

        <Stack.Screen
          name="profile"
          options={{
            title: "My Profile",
          }}
        />

        <Stack.Screen
          name="complaints"
          options={{
            title: "Complaints & Feedback",
          }}
        />
      </Stack>
    </>
  );
}
