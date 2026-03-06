import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { usePowerSync, useQuery } from "@powersync/react-native";

function parseChecklistItems(raw: string | null): unknown[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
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

export default function InspectionOverviewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const db = usePowerSync();

  const { data: inspections, isLoading: inspectionLoading } = useQuery(
    `SELECT i.*, t.name as template_name, t.checklist_items
     FROM inspections i
     LEFT JOIN inspection_templates t ON i.template_id = t.id
     WHERE i.id = ?`,
    [id ?? ""],
  );

  const { data: findingsCount } = useQuery(
    "SELECT COUNT(*) as count FROM findings WHERE inspection_id = ?",
    [id ?? ""],
  );

  const inspection = inspections?.[0];
  const checklistItems = parseChecklistItems(inspection?.checklist_items ?? null);
  const totalItems = checklistItems.length;
  const completed = findingsCount?.[0]?.count ?? 0;
  const progressPercent = totalItems > 0 ? Math.round((completed / totalItems) * 100) : 0;
  const allDone = totalItems > 0 && completed >= totalItems;

  async function handleCompleteInspection() {
    if (!id) return;
    try {
      await db.execute(
        `UPDATE inspections SET status = 'completed', completed_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`,
        [id],
      );
    } catch (error) {
      console.error("Failed to complete inspection:", error);
    }
  }

  if (inspectionLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Stack.Screen options={{ title: "Inspection" }} />
        <ActivityIndicator size="large" color="#0f766e" />
        <Text className="mt-4 text-base text-slate-500">Loading...</Text>
      </View>
    );
  }

  if (!inspection) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Stack.Screen options={{ title: "Inspection" }} />
        <Text className="text-base text-slate-500">Inspection not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-slate-50">
      <Stack.Screen
        options={{ title: inspection.property_address || "Inspection" }}
      />

      {/* Header Card */}
      <View className="mx-4 mt-6 rounded-xl bg-white p-5 shadow-sm">
        <Text className="text-xl font-bold text-slate-900">
          {inspection.property_address}
        </Text>
        {inspection.template_name ? (
          <Text className="mt-1 text-sm text-slate-500">
            {inspection.template_name}
          </Text>
        ) : null}

        <View className="mt-3 flex-row items-center">
          <View
            className={`rounded-full px-3 py-1 ${statusColor(inspection.status)}`}
          >
            <Text className="text-xs font-semibold">
              {statusLabel(inspection.status)}
            </Text>
          </View>
        </View>
      </View>

      {/* Progress Card */}
      <View className="mx-4 mt-4 rounded-xl bg-white p-5 shadow-sm">
        <Text className="mb-3 text-base font-semibold text-slate-900">
          Progress
        </Text>

        {/* Progress Bar */}
        <View className="h-3 overflow-hidden rounded-full bg-slate-200">
          <View
            className="h-3 rounded-full bg-teal-700"
            style={{ width: `${progressPercent}%` }}
          />
        </View>

        <Text className="mt-2 text-sm text-slate-600">
          {completed} of {totalItems} items completed ({progressPercent}%)
        </Text>
      </View>

      {/* Property Details Card */}
      {inspection.property_type ? (
        <View className="mx-4 mt-4 rounded-xl bg-white p-5 shadow-sm">
          <Text className="mb-2 text-base font-semibold text-slate-900">
            Property Details
          </Text>
          <View className="flex-row">
            <Text className="text-sm font-medium text-slate-500">Type: </Text>
            <Text className="text-sm text-slate-700">
              {inspection.property_type}
            </Text>
          </View>
          <View className="mt-1 flex-row">
            <Text className="text-sm font-medium text-slate-500">
              Address:{" "}
            </Text>
            <Text className="flex-1 text-sm text-slate-700">
              {inspection.property_address}
            </Text>
          </View>
        </View>
      ) : null}

      {/* Action Buttons */}
      <View className="mx-4 mt-6 pb-8">
        <Pressable
          className="rounded-lg bg-teal-700 px-4 py-3.5 active:bg-teal-800"
          onPress={() => router.push(`/inspections/${id}/checklist`)}
        >
          <Text className="text-center text-base font-semibold text-white">
            Continue Checklist
          </Text>
        </Pressable>

        {allDone && inspection.status !== "completed" ? (
          <Pressable
            className="mt-3 rounded-lg bg-green-600 px-4 py-3.5 active:bg-green-700"
            onPress={handleCompleteInspection}
          >
            <Text className="text-center text-base font-semibold text-white">
              Complete Inspection
            </Text>
          </Pressable>
        ) : null}
      </View>
    </ScrollView>
  );
}
