import { Text, TouchableOpacity, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import SyncStatusBadge from "../../components/SyncStatusBadge";
import { supabase } from "../../utils/supabase";
import { useTheme } from "../../utils/theme";

export default function AppLayout() {
  const { mode, isDark, setMode } = useTheme();

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  function handleToggleTheme() {
    const next = mode === "light" ? "dark" : mode === "dark" ? "system" : "light";
    setMode(next);
  }

  const themeIcon = mode === "light" ? "Sun" : mode === "dark" ? "Moon" : "Auto";

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: isDark ? "oklch(0.22 0.012 55)" : "oklch(0.52 0.14 45)",
          },
          headerTintColor: isDark ? "oklch(0.92 0.008 75)" : "oklch(0.98 0.005 75)",
          contentStyle: {
            backgroundColor: isDark ? "oklch(0.18 0.012 55)" : "oklch(0.965 0.006 75)",
          },
          headerRight: () => (
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <SyncStatusBadge />
              <TouchableOpacity
                onPress={handleToggleTheme}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  marginRight: 4,
                  backgroundColor: "rgba(255,255,255,0.15)",
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: isDark ? "oklch(0.92 0.008 75)" : "oklch(0.98 0.005 75)", fontSize: 12, fontWeight: "600" }}>
                  {themeIcon}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSignOut}
                style={{ paddingHorizontal: 12, paddingVertical: 6 }}
              >
                <Text style={{ color: isDark ? "oklch(0.92 0.008 75)" : "oklch(0.98 0.005 75)", fontWeight: "600", fontSize: 14 }}>
                  Sign Out
                </Text>
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      <StatusBar style={isDark ? "light" : "light"} />
    </>
  );
}
