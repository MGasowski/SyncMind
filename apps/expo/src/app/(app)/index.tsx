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
      return "bg-amber-100 text-amber-800";
    case "completed":
      return "bg-green-100 text-green-800";
    case "submitted":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-slate-100 text-slate-800";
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
      <View className="flex-1 items-center justify-center bg-white">
        <Stack.Screen options={{ title: "SyncMind" }} />
        <ActivityIndicator size="large" color="#0f766e" />
        <Text className="mt-4 text-base text-slate-500">Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-slate-50">
      <Stack.Screen options={{ title: "SyncMind" }} />

      {/* Start Inspection Section */}
      <View className="px-4 pt-6 pb-2">
        <Text className="text-lg font-bold text-slate-900">
          Start Inspection
        </Text>
      </View>

      {templates.length === 0 ? (
        <View className="mx-4 rounded-xl bg-white p-6">
          <Text className="text-center text-base text-slate-500">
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
                className="mb-3 rounded-xl border border-teal-200 bg-white p-4 active:bg-teal-50"
                onPress={() =>
                  router.push(`/inspections/new?templateId=${template.id}`)
                }
              >
                <Text className="text-base font-semibold text-teal-700">
                  {template.name}
                </Text>
                {template.description ? (
                  <Text className="mt-1 text-sm text-slate-500">
                    {template.description}
                  </Text>
                ) : null}
                <Text className="mt-2 text-xs font-medium text-slate-400">
                  {items.length} checklist items
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {/* Recent Inspections Section */}
      <View className="px-4 pt-6 pb-2">
        <Text className="text-lg font-bold text-slate-900">
          Recent Inspections
        </Text>
      </View>

      {recentInspections.length === 0 ? (
        <View className="mx-4 rounded-xl bg-white p-6">
          <Text className="text-center text-base text-slate-500">
            No inspections yet. Start one by selecting a template above.
          </Text>
        </View>
      ) : (
        <View className="px-4 pb-8">
          {recentInspections.map((inspection) => (
            <Pressable
              key={inspection.id}
              className="mb-3 rounded-xl bg-white p-4 active:bg-slate-50"
              onPress={() => router.push(`/inspections/${inspection.id}`)}
            >
              <View className="flex-row items-center justify-between">
                <Text
                  className="flex-1 text-base font-medium text-slate-900"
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
                <Text className="mt-1 text-sm text-slate-500">
                  {inspection.template_name}
                </Text>
              ) : null}
              <Text className="mt-1 text-xs text-slate-400">
                {formatDate(inspection.created_at)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}
