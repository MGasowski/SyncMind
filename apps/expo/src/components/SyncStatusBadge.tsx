import { View, Text } from "react-native";
import { useStatus } from "@powersync/react-native";

/**
 * Displays the current PowerSync sync status as a small pill badge.
 * Automatically updates as connectivity changes via the useStatus() hook.
 */
export default function SyncStatusBadge() {
  const status = useStatus();

  let label: string;
  let dotColor: string;

  if (status.connected && status.hasSynced) {
    label = "Synced";
    dotColor = "#22c55e"; // green-500
  } else if (status.connected || status.connecting) {
    label = "Syncing";
    dotColor = "#eab308"; // yellow-500
  } else {
    label = "Offline";
    dotColor = "#9ca3af"; // gray-400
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
      <Text style={{ color: "#ffffff", fontSize: 12, fontWeight: "500" }}>
        {label}
      </Text>
    </View>
  );
}
