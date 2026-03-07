import { useState } from "react";
import { uuid } from "../../../utils/uuid";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { usePowerSync, useQuery } from "@powersync/react-native";

import { supabase } from "../../../utils/supabase";

export default function NewInspectionScreen() {
  const router = useRouter();
  const { templateId } = useLocalSearchParams<{ templateId: string }>();
  const db = usePowerSync();

  const { data: templates, isLoading } = useQuery(
    "SELECT * FROM inspection_templates WHERE id = ?",
    [templateId ?? ""],
  );

  const template = templates?.[0];

  const [propertyAddress, setPropertyAddress] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleStartInspection() {
    const trimmedAddress = propertyAddress.trim();
    if (!trimmedAddress) {
      Alert.alert("Required", "Please enter a property address.");
      return;
    }

    setSubmitting(true);
    try {
      const newId = uuid();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert("Error", "You must be signed in to create an inspection.");
        setSubmitting(false);
        return;
      }

      await db.execute(
        `INSERT INTO inspections (id, template_id, inspector_id, property_address, property_type, status, started_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'in_progress', datetime('now'), datetime('now'), datetime('now'))`,
        [
          newId,
          templateId ?? null,
          user.id,
          trimmedAddress,
          propertyType.trim() || null,
        ],
      );

      router.replace(`/inspections/${newId}`);
    } catch (error) {
      console.error("Failed to create inspection:", error);
      Alert.alert("Error", "Failed to create inspection. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ title: "New Inspection" }} />
        <ActivityIndicator size="large" color="oklch(0.52 0.14 45)" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Stack.Screen options={{ title: "New Inspection" }} />
      <ScrollView className="flex-1 px-4 pt-6" keyboardShouldPersistTaps="handled">
        {/* Template Info */}
        {template ? (
          <View className="mb-6 rounded-xl border border-border bg-accent p-5">
            <Text className="text-base font-semibold text-primary">
              {template.name}
            </Text>
            {template.description ? (
              <Text className="mt-1 text-sm text-muted-foreground">
                {template.description}
              </Text>
            ) : null}
          </View>
        ) : (
          <View className="mb-6 rounded-xl border border-warning/30 bg-warning/10 p-5">
            <Text className="text-sm text-warning-foreground">
              Template not found. The inspection will be created without a
              template.
            </Text>
          </View>
        )}

        {/* Property Address */}
        <View className="mb-4">
          <Text className="mb-1.5 text-sm font-medium text-foreground">
            Property Address <Text className="text-destructive">*</Text>
          </Text>
          <TextInput
            className="rounded-lg border border-border bg-card px-3 py-3 text-base text-foreground"
            placeholder="123 Main St, City, State"
            placeholderTextColor="oklch(0.52 0.015 55)"
            value={propertyAddress}
            onChangeText={setPropertyAddress}
            autoFocus
            returnKeyType="next"
          />
        </View>

        {/* Property Type */}
        <View className="mb-8">
          <Text className="mb-1.5 text-sm font-medium text-foreground">
            Property Type
          </Text>
          <TextInput
            className="rounded-lg border border-border bg-card px-3 py-3 text-base text-foreground"
            placeholder="e.g. Commercial, Residential, Industrial"
            placeholderTextColor="oklch(0.52 0.015 55)"
            value={propertyType}
            onChangeText={setPropertyType}
            returnKeyType="done"
          />
        </View>

        {/* Start Button */}
        <Pressable
          className={`rounded-lg px-4 py-3.5 ${
            submitting ? "bg-primary/70" : "bg-primary active:bg-primary/90"
          }`}
          onPress={handleStartInspection}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="oklch(0.98 0.005 75)" />
          ) : (
            <Text className="text-center text-base font-semibold text-primary-foreground">
              Start Inspection
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
