import { View } from "react-native";
import { Slot } from "expo-router";

import { useTheme } from "../../utils/theme";

export default function AuthLayout() {
  const { isDark } = useTheme();

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: isDark ? "oklch(0.18 0.012 55)" : "oklch(0.965 0.006 75)" }}
    >
      <Slot />
    </View>
  );
}
