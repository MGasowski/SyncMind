import { Text, TouchableOpacity, View, useColorScheme } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import SyncStatusBadge from "../../components/SyncStatusBadge";
import { supabase } from "../../utils/supabase";

export default function AppLayout() {
  const colorScheme = useColorScheme();

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#0f766e", // teal-700
          },
          headerTintColor: "#ffffff",
          contentStyle: {
            backgroundColor: colorScheme === "dark" ? "#09090B" : "#FFFFFF",
          },
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <SyncStatusBadge />
              <TouchableOpacity
                onPress={handleSignOut}
                style={{ paddingHorizontal: 12, paddingVertical: 6 }}
              >
                <Text style={{ color: "#ffffff", fontWeight: "600", fontSize: 14 }}>
                  Sign Out
                </Text>
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      <StatusBar />
    </>
  );
}
