import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack } from "expo-router";

export default function Index() {
  return (
    <SafeAreaView className="bg-background">
      <Stack.Screen options={{ title: "Home Page" }} />
      <View className="bg-background h-full w-full p-4">
        <Text className="text-foreground pb-2 text-center text-5xl font-bold">
          SyncMind
        </Text>
        <Text className="text-foreground text-center text-lg">
          AI-powered field inspection platform
        </Text>
      </View>
    </SafeAreaView>
  );
}
