import { View, Text } from "react-native";
import { useStatus } from "@powersync/react-native";

/**
 * Displays the current PowerSync sync status as a small pill badge.
 * Automatically updates as connectivity changes via the useStatus() hook.
 * Uses design system semantic tokens for status colors.
 */
export default function SyncStatusBadge() {
  const status = useStatus();

  let label: string;
  let dotColor: string;

  if (status.connected && status.hasSynced) {
    label = "Synced";
    dotColor = "oklch(0.55 0.14 155)"; // success token
  } else if (status.connected || status.connecting) {
    label = "Syncing";
    dotColor = "oklch(0.72 0.16 80)"; // warning token
  } else {
    label = "Offline";
    dotColor = "oklch(0.52 0.015 55)"; // muted-foreground token
  }

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(255,255,255,0.15)",
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 4,
        marginRight: 8,
      }}
    >
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: dotColor,
          marginRight: 4,
        }}
      />
      <Text style={{ color: "oklch(0.98 0.005 75)", fontSize: 12, fontWeight: "500" }}>
        {label}
      </Text>
    </View>
  );
}
