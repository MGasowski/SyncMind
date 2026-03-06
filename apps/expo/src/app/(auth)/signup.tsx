import { useState } from "react";
import { Alert, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Link } from "expo-router";

import { supabase } from "../../utils/supabase";

export default function SignupScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      Alert.alert("Error", error.message);
    } else {
      Alert.alert(
        "Account Created",
        "Check your email for a confirmation link if email verification is enabled.",
      );
    }
    setLoading(false);
    // No manual navigation needed -- onAuthStateChange in _layout handles redirect
  }

  return (
    <View className="flex-1 justify-center px-6">
      <Text className="mb-8 text-center text-3xl font-bold">
        Create Account
      </Text>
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
        onPress={handleSignup}
        disabled={loading}
        className="rounded-lg bg-teal-700 py-3"
      >
        <Text className="text-center font-semibold text-white">
          {loading ? "Creating account..." : "Create Account"}
        </Text>
      </TouchableOpacity>
      <Link href="/(auth)/login" className="mt-4 text-center text-teal-700">
        Already have an account? Sign in
      </Link>
    </View>
  );
}
