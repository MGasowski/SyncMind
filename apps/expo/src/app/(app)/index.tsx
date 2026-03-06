import { Text, View } from "react-native";
import { Stack } from "expo-router";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Stack.Screen options={{ title: "SyncMind" }} />
      <Text className="text-4xl font-bold text-slate-900">SyncMind</Text>
      <Text className="mt-2 text-lg font-medium text-teal-700">
        Welcome, inspector
      </Text>
      <Text className="mt-2 text-lg font-medium text-teal-700">
        AI-Powered Building Inspection
      </Text>
      <Text className="mt-6 text-center text-base leading-6 text-slate-500">
        Complete field inspections offline with AI-assisted findings, photo
        evidence, and automatic report generation. All data syncs seamlessly
        when you reconnect.
      </Text>
    </View>
  );
}
