import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { uuid } from "../../../utils/uuid";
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

  const { data: reportRows } = useQuery(
    "SELECT * FROM reports WHERE inspection_id = ?",
    [id ?? ""],
  );

  const { data: reportRequests } = useQuery(
    "SELECT * FROM ai_requests WHERE inspection_id = ? AND request_type = 'report'",
    [id ?? ""],
  );

  const inspection = inspections?.[0];
  const checklistItems = parseChecklistItems(inspection?.checklist_items ?? null);
  const totalItems = checklistItems.length;
  const completed = findingsCount?.[0]?.count ?? 0;
  const progressPercent = totalItems > 0 ? Math.round((completed / totalItems) * 100) : 0;
  const allDone = totalItems > 0 && completed >= totalItems;

  const report = reportRows?.[0];
  const reportRequest = reportRequests?.[0];
  const reportPending =
    reportRequest &&
    (reportRequest.status === "pending" || reportRequest.status === "processing");

  async function handleCompleteInspection() {
    if (!id) return;
    try {
      await db.execute(
        `UPDATE inspections SET status = 'completed', completed_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`,
        [id],
      );

      // Gather all findings for the inspection to build report input
      const allFindings = await db.getAll<{
        checklist_item_id: string;
        status: string;
        severity: string | null;
        notes: string | null;
      }>(
        "SELECT checklist_item_id, status, severity, notes FROM findings WHERE inspection_id = ?",
        [id],
      );

      // Build input data for AI report generation
      const inputData = JSON.stringify({
        property_address: inspection?.property_address,
        property_type: inspection?.property_type || "Unknown",
        template_name: inspection?.template_name || "Inspection",
        findings: allFindings.map((f) => {
          const item = checklistItems.find(
            (ci: any) => ci.id === f.checklist_item_id,
          );
          return {
            item_label: (item as any)?.label || f.checklist_item_id,
            status: f.status,
            severity: f.severity,
            notes: f.notes,
          };
        }),
      });

      // Queue AI report generation request
      await db.execute(
        `INSERT INTO ai_requests (id, inspection_id, finding_id, request_type, status, input_data, created_at, updated_at)
         VALUES (?, ?, NULL, 'report', 'pending', ?, datetime('now'), datetime('now'))`,
        [uuid(), id, inputData],
      );
    } catch (error) {
      console.error("Failed to complete inspection:", error);
    }
  }

  async function handleRetryReport() {
    if (!reportRequest?.id) return;
    try {
      await db.execute(
        `UPDATE ai_requests SET status = 'pending', error = NULL, updated_at = datetime('now') WHERE id = ?`,
        [reportRequest.id],
      );
    } catch (error) {
      console.error("Failed to retry report:", error);
    }
  }

  async function handleManualQueueReport() {
    if (!id || !inspection) return;
    try {
      const allFindings = await db.getAll<{
        checklist_item_id: string;
        status: string;
        severity: string | null;
        notes: string | null;
      }>(
        "SELECT checklist_item_id, status, severity, notes FROM findings WHERE inspection_id = ?",
        [id],
      );

      const inputData = JSON.stringify({
        property_address: inspection.property_address,
        property_type: inspection.property_type || "Unknown",
        template_name: inspection.template_name || "Inspection",
        findings: allFindings.map((f) => {
          const item = checklistItems.find(
            (ci: any) => ci.id === f.checklist_item_id,
          );
          return {
            item_label: (item as any)?.label || f.checklist_item_id,
            status: f.status,
            severity: f.severity,
            notes: f.notes,
          };
        }),
      });

      await db.execute(
        `INSERT INTO ai_requests (id, inspection_id, finding_id, request_type, status, input_data, created_at, updated_at)
         VALUES (?, ?, NULL, 'report', 'pending', ?, datetime('now'), datetime('now'))`,
        [uuid(), id, inputData],
      );
    } catch (error) {
      console.error("Failed to queue report:", error);
    }
  }

  if (inspectionLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ title: "Inspection" }} />
        <ActivityIndicator size="large" color="oklch(0.52 0.14 45)" />
        <Text className="mt-4 text-base text-muted-foreground">Loading...</Text>
      </View>
    );
  }

  if (!inspection) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ title: "Inspection" }} />
        <Text className="text-base text-muted-foreground">Inspection not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background">
      <Stack.Screen
        options={{ title: inspection.property_address || "Inspection" }}
      />

      {/* Header Card */}
      <View className="mx-4 mt-6 rounded-xl bg-card p-5 shadow-sm">
        <View className="flex-row items-start justify-between">
          <View className="flex-1">
            <Text className="text-xl font-bold text-foreground">
              {inspection.property_address}
            </Text>
            {inspection.template_name ? (
              <Text className="mt-1 text-sm text-muted-foreground">
                {inspection.template_name}
              </Text>
            ) : null}
          </View>

          {/* AI Report Ready Badge */}
          {report && inspection.status === "completed" ? (
            <View className="ml-2 rounded-full bg-success/10 px-2.5 py-1">
              <Text className="text-xs font-semibold text-success">
                AI Report Ready
              </Text>
            </View>
          ) : null}
        </View>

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
      <View className="mx-4 mt-4 rounded-xl bg-card p-5 shadow-sm">
        <Text className="mb-3 text-base font-semibold text-foreground">
          Progress
        </Text>

        {/* Progress Bar */}
        <View className="h-3 overflow-hidden rounded-full bg-muted">
          <View
            className="h-3 rounded-full bg-primary"
            style={{ width: `${progressPercent}%` }}
          />
        </View>

        <Text className="mt-2 text-sm text-muted-foreground">
          {completed} of {totalItems} items completed ({progressPercent}%)
        </Text>
      </View>

      {/* Property Details Card */}
      {inspection.property_type ? (
        <View className="mx-4 mt-4 rounded-xl bg-card p-5 shadow-sm">
          <Text className="mb-2 text-base font-semibold text-foreground">
            Property Details
          </Text>
          <View className="flex-row">
            <Text className="text-sm font-medium text-muted-foreground">Type: </Text>
            <Text className="text-sm text-foreground">
              {inspection.property_type}
            </Text>
          </View>
          <View className="mt-1 flex-row">
            <Text className="text-sm font-medium text-muted-foreground">
              Address:{" "}
            </Text>
            <Text className="flex-1 text-sm text-foreground">
              {inspection.property_address}
            </Text>
          </View>
        </View>
      ) : null}

      {/* Action Buttons */}
      <View className="mx-4 mt-6 pb-8">
        <Pressable
          className="rounded-lg bg-primary px-4 py-3.5 active:bg-primary/90"
          onPress={() => router.push(`/inspections/${id}/checklist`)}
        >
          <Text className="text-center text-base font-semibold text-primary-foreground">
            Continue Checklist
          </Text>
        </Pressable>

        {allDone && inspection.status !== "completed" ? (
          <Pressable
            className="mt-3 rounded-lg bg-success px-4 py-3.5 active:bg-success/90"
            onPress={handleCompleteInspection}
          >
            <Text className="text-center text-base font-semibold text-success-foreground">
              Complete Inspection
            </Text>
          </Pressable>
        ) : null}

        {/* Report Buttons - shown when inspection is completed */}
        {inspection.status === "completed" ? (
          <>
            {report ? (
              <Pressable
                className="mt-3 rounded-lg bg-primary/90 px-4 py-3.5 active:bg-primary/80"
                onPress={() => router.push(`/inspections/${id}/report`)}
              >
                <Text className="text-center text-base font-semibold text-primary-foreground">
                  View Report
                </Text>
              </Pressable>
            ) : reportPending ? (
              <View className="mt-3 flex-row items-center justify-center rounded-lg bg-muted px-4 py-3.5">
                <ActivityIndicator size="small" color="oklch(0.52 0.015 55)" />
                <Text className="ml-2 text-base font-semibold text-muted-foreground">
                  Generating Report...
                </Text>
              </View>
            ) : reportRequest?.status === "failed" ? (
              <Pressable
                className="mt-3 rounded-lg bg-destructive/10 px-4 py-3.5 active:bg-destructive/20"
                onPress={handleRetryReport}
              >
                <Text className="text-center text-base font-semibold text-destructive">
                  Report Failed - Retry
                </Text>
              </Pressable>
            ) : !reportRequest ? (
              <Pressable
                className="mt-3 rounded-lg bg-accent px-4 py-3.5 active:bg-accent/80"
                onPress={handleManualQueueReport}
              >
                <Text className="text-center text-base font-semibold text-primary">
                  Generate AI Report
                </Text>
              </Pressable>
            ) : null}
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}
