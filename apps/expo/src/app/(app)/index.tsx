import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { useQuery } from "@powersync/react-native";

function parseChecklistItems(raw: string | null): unknown[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString();
  } catch {
    return dateStr;
  }
}

function statusColor(status: string | null): string {
  switch (status) {
    case "in_progress":
      return "bg-warning/10 text-warning-foreground";
    case "completed":
      return "bg-success/10 text-success";
    case "submitted":
      return "bg-info/10 text-info";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function statusLabel(status: string | null): string {
  switch (status) {
    case "in_progress":
      return "In Progress";
    case "completed":
      return "Completed";
    case "submitted":
      return "Submitted";
    default:
      return status ?? "Unknown";
  }
}

export default function HomeScreen() {
  const router = useRouter();

  const { data: templates, isLoading: templatesLoading } = useQuery(
    "SELECT * FROM inspection_templates ORDER BY name",
  );

  const { data: recentInspections, isLoading: inspectionsLoading } = useQuery(
    `SELECT i.*, t.name as template_name
     FROM inspections i
     LEFT JOIN inspection_templates t ON i.template_id = t.id
     ORDER BY i.created_at DESC
     LIMIT 10`,
  );

  const isLoading = templatesLoading || inspectionsLoading;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ title: "FieldPulse" }} />
        <ActivityIndicator size="large" color="oklch(0.52 0.14 45)" />
        <Text className="mt-4 text-base text-muted-foreground">Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background">
      <Stack.Screen options={{ title: "FieldPulse" }} />

      {/* Start Inspection Section */}
      <View className="px-4 pt-6 pb-2">
        <Text className="text-lg font-bold text-foreground">
          Start Inspection
        </Text>
      </View>

      {templates.length === 0 ? (
        <View className="mx-4 rounded-xl bg-card p-6">
          <Text className="text-center text-base text-muted-foreground">
            No templates available. Seed templates via Supabase SQL Editor.
          </Text>
        </View>
      ) : (
        <View className="px-4">
          {templates.map((template) => {
            const items = parseChecklistItems(template.checklist_items);
            return (
              <Pressable
                key={template.id}
                className="mb-3 rounded-xl border border-border bg-card p-5 active:bg-accent"
                onPress={() =>
                  router.push(`/inspections/new?templateId=${template.id}`)
                }
              >
                <Text className="text-base font-semibold text-primary">
                  {template.name}
                </Text>
                {template.description ? (
                  <Text className="mt-1 text-sm text-muted-foreground">
                    {template.description}
                  </Text>
                ) : null}
                <Text className="mt-2 text-xs font-medium text-muted-foreground">
                  {items.length} checklist items
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Recent Inspections Section */}
      <View className="px-4 pt-6 pb-2">
        <Text className="text-lg font-bold text-foreground">
          Recent Inspections
        </Text>
      </View>

      {recentInspections.length === 0 ? (
        <View className="mx-4 rounded-xl bg-card p-6">
          <Text className="text-center text-base text-muted-foreground">
            No inspections yet. Start one by selecting a template above.
          </Text>
        </View>
      ) : (
        <View className="px-4 pb-8">
          {recentInspections.map((inspection) => (
            <Pressable
              key={inspection.id}
              className="mb-3 rounded-xl bg-card p-5 active:bg-accent"
              onPress={() => router.push(`/inspections/${inspection.id}`)}
            >
              <View className="flex-row items-center justify-between">
                <Text
                  className="flex-1 text-base font-medium text-foreground"
                  numberOfLines={1}
                >
                  {inspection.property_address}
                </Text>
                <View
                  className={`ml-2 rounded-full px-2.5 py-0.5 ${statusColor(inspection.status)}`}
                >
                  <Text className="text-xs font-medium">
                    {statusLabel(inspection.status)}
                  </Text>
                </View>
              </View>
              {inspection.template_name ? (
                <Text className="mt-1 text-sm text-muted-foreground">
                  {inspection.template_name}
                </Text>
              ) : null}
              <Text className="mt-1 text-xs text-muted-foreground">
                {formatDate(inspection.created_at)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
