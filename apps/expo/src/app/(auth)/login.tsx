import { useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Link } from "expo-router";

import { supabase } from "../../utils/supabase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) Alert.alert("Error", error.message);
    setLoading(false);
    // No manual navigation needed -- onAuthStateChange in _layout handles redirect
  }

  return (
    <View className="flex-1 justify-center px-6">
      <Text className="mb-8 text-center text-3xl font-bold">Sign In</Text>
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        className="mb-4 rounded-lg border border-gray-300 px-4 py-3"
      />
      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        className="mb-6 rounded-lg border border-gray-300 px-4 py-3"
      />
      <TouchableOpacity
        onPress={handleLogin}
        disabled={loading}
        className="rounded-lg bg-teal-700 py-3"
      >
        <Text className="text-center font-semibold text-white">
          {loading ? "Signing in..." : "Sign In"}
        </Text>
      </TouchableOpacity>
      <Link href="/(auth)/signup" className="mt-4 text-center text-teal-700">
        Don't have an account? Sign up
      </Link>
    </View>
  );
}
