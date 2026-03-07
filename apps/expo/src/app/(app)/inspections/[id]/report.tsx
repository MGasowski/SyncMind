import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { usePowerSync, useQuery } from "@powersync/react-native";

interface ReportContent {
  executive_summary: string;
  findings_table: Array<{
    item: string;
    status: string;
    severity: string | null;
    notes: string | null;
  }>;
  recommendations: string[];
}

function findingStatusColor(status: string): string {
  switch (status) {
    case "pass":
      return "bg-green-100 text-green-800";
    case "fail":
      return "bg-red-100 text-red-800";
    case "needs_attention":
      return "bg-amber-100 text-amber-800";
    case "na":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function severityColor(severity: string): string {
  switch (severity) {
    case "critical":
      return "bg-red-200 text-red-900";
    case "high":
      return "bg-orange-100 text-orange-800";
    case "medium":
      return "bg-amber-100 text-amber-800";
    case "low":
      return "bg-blue-100 text-blue-800";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function parseReportContent(raw: string | null): ReportContent | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed.executive_summary && parsed.findings_table && parsed.recommendations) {
      return parsed as ReportContent;
    }
    return null;
  } catch {
    return null;
  }
}

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = usePowerSync();

  const { data: reportRows, isLoading: reportLoading } = useQuery(
    "SELECT * FROM reports WHERE inspection_id = ?",
    [id ?? ""],
  );

  const { data: inspectionRows } = useQuery(
    `SELECT i.*, t.name as template_name
     FROM inspections i
     LEFT JOIN inspection_templates t ON i.template_id = t.id
     WHERE i.id = ?`,
    [id ?? ""],
  );

  const { data: aiRequestRows } = useQuery(
    "SELECT status, error FROM ai_requests WHERE inspection_id = ? AND request_type = 'report'",
    [id ?? ""],
  );

  const report = reportRows?.[0];
  const inspection = inspectionRows?.[0];
  const aiRequest = aiRequestRows?.[0];

  async function handleRetry() {
    if (!id) return;
    try {
      await db.execute(
        `UPDATE ai_requests SET status = 'pending', error = NULL, updated_at = datetime('now')
         WHERE inspection_id = ? AND request_type = 'report'`,
        [id],
      );
    } catch (error) {
      console.error("Failed to retry report:", error);
    }
  }

  // Loading state
  if (reportLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <Stack.Screen options={{ title: "Inspection Report" }} />
        <ActivityIndicator size="large" color="#0f766e" />
      </View>
    );
  }

  // Pending / Processing state
  if (!report && aiRequest && (aiRequest.status === "pending" || aiRequest.status === "processing")) {
    return (
      <ScrollView className="flex-1 bg-slate-50">
        <Stack.Screen options={{ title: "Inspection Report" }} />

        <View className="mx-4 mt-6 items-center rounded-xl bg-white p-8 shadow-sm">
          <ActivityIndicator size="large" color="#0f766e" />
          <Text className="mt-4 text-lg font-semibold text-slate-900">
            AI is generating your inspection report...
          </Text>
          <Text className="mt-2 text-center text-sm text-slate-500">
            The report will appear automatically when ready
          </Text>
        </View>

        {/* Skeleton placeholders */}
        <View className="mx-4 mt-4 rounded-xl bg-white p-5 shadow-sm">
          <View className="h-4 w-40 animate-pulse rounded bg-slate-200" />
          <View className="mt-3 h-3 w-full animate-pulse rounded bg-slate-100" />
          <View className="mt-2 h-3 w-4/5 animate-pulse rounded bg-slate-100" />
          <View className="mt-2 h-3 w-3/5 animate-pulse rounded bg-slate-100" />
        </View>

        <View className="mx-4 mt-4 rounded-xl bg-white p-5 shadow-sm">
          <View className="h-4 w-32 animate-pulse rounded bg-slate-200" />
          <View className="mt-3 h-8 w-full animate-pulse rounded bg-slate-100" />
          <View className="mt-2 h-8 w-full animate-pulse rounded bg-slate-100" />
          <View className="mt-2 h-8 w-full animate-pulse rounded bg-slate-100" />
        </View>

        <View className="mx-4 mt-4 mb-8 rounded-xl bg-white p-5 shadow-sm">
          <View className="h-4 w-44 animate-pulse rounded bg-slate-200" />
          <View className="mt-3 h-3 w-full animate-pulse rounded bg-slate-100" />
          <View className="mt-2 h-3 w-4/5 animate-pulse rounded bg-slate-100" />
        </View>
      </ScrollView>
    );
  }

  // Error / Failed state
  if (!report && aiRequest?.status === "failed") {
    return (
      <ScrollView className="flex-1 bg-slate-50">
        <Stack.Screen options={{ title: "Inspection Report" }} />

        <View className="mx-4 mt-6 rounded-xl bg-white p-6 shadow-sm">
          <Text className="text-lg font-semibold text-red-700">
            Report Generation Failed
          </Text>
          <Text className="mt-2 text-sm text-slate-600">
            {aiRequest.error || "An unknown error occurred while generating the report."}
          </Text>
          <Pressable
            className="mt-4 rounded-lg bg-teal-700 px-4 py-3 active:bg-teal-800"
            onPress={handleRetry}
          >
            <Text className="text-center text-base font-semibold text-white">
              Retry Report Generation
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  // No report and no request
  if (!report) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <Stack.Screen options={{ title: "Inspection Report" }} />
        <Text className="text-base text-slate-500">No report available yet.</Text>
      </View>
    );
  }

  // Report Ready state
  const content = parseReportContent(report.content);

  if (!content) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <Stack.Screen options={{ title: "Inspection Report" }} />
        <Text className="text-base text-slate-500">
          Unable to parse report content.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-slate-50">
      <Stack.Screen options={{ title: "Inspection Report" }} />

      {/* Header */}
      <View className="mx-4 mt-6 rounded-xl bg-white p-5 shadow-sm">
        <Text className="text-xl font-bold text-slate-900">
          {inspection?.property_address || "Inspection Report"}
        </Text>
        {inspection?.template_name ? (
          <Text className="mt-1 text-sm text-slate-500">
            {inspection.template_name}
          </Text>
        ) : null}
        <View className="mt-3 flex-row items-center">
          {inspection?.completed_at ? (
            <Text className="text-xs text-slate-400">
              Completed: {new Date(inspection.completed_at).toLocaleDateString()}
            </Text>
          ) : null}
          <View className="ml-auto rounded-full bg-teal-100 px-3 py-1">
            <Text className="text-xs font-semibold text-teal-800">
              AI-Generated Report
            </Text>
          </View>
        </View>
      </View>

      {/* Executive Summary */}
      <View className="mx-4 mt-4 overflow-hidden rounded-xl bg-white shadow-sm">
        <View className="flex-row">
          <View className="w-1 bg-teal-600" />
          <View className="flex-1 p-5">
            <Text className="mb-3 text-base font-semibold text-slate-900">
              Executive Summary
            </Text>
            <Text className="text-sm leading-6 text-slate-700">
              {content.executive_summary}
            </Text>
          </View>
        </View>
      </View>

      {/* Findings Table */}
      <View className="mx-4 mt-4 rounded-xl bg-white p-5 shadow-sm">
        <Text className="mb-4 text-base font-semibold text-slate-900">
          Findings
        </Text>

        {/* Table Header */}
        <View className="flex-row border-b border-slate-200 pb-2">
          <Text className="flex-1 text-xs font-semibold uppercase text-slate-500">
            Item
          </Text>
          <Text className="w-20 text-center text-xs font-semibold uppercase text-slate-500">
            Status
          </Text>
          <Text className="w-20 text-center text-xs font-semibold uppercase text-slate-500">
            Severity
          </Text>
        </View>

        {/* Table Rows */}
        {content.findings_table.map((finding, index) => (
          <View
            key={index}
            className={`border-b border-slate-100 py-3 ${index % 2 === 1 ? "bg-slate-50" : "bg-white"}`}
          >
            <View className="flex-row items-center">
              <Text className="flex-1 text-sm text-slate-800">
                {finding.item}
              </Text>
              <View className="w-20 items-center">
                <View
                  className={`rounded-full px-2 py-0.5 ${findingStatusColor(finding.status)}`}
                >
                  <Text className="text-xs font-medium">
                    {finding.status.replace("_", " ")}
                  </Text>
                </View>
              </View>
              <View className="w-20 items-center">
                {finding.severity ? (
                  <View
                    className={`rounded-full px-2 py-0.5 ${severityColor(finding.severity)}`}
                  >
                    <Text className="text-xs font-medium">
                      {finding.severity}
                    </Text>
                  </View>
                ) : (
                  <Text className="text-xs text-slate-400">--</Text>
                )}
              </View>
            </View>
            {finding.notes ? (
              <Text
                className="mt-1 text-xs text-slate-500"
                numberOfLines={2}
              >
                {finding.notes}
              </Text>
            ) : null}
          </View>
        ))}
      </View>

      {/* Recommendations */}
      <View className="mx-4 mt-4 rounded-xl bg-yellow-50 p-5 shadow-sm">
        <Text className="mb-3 text-base font-semibold text-slate-900">
          Recommendations
        </Text>
        {content.recommendations.map((rec, index) => (
          <View key={index} className="mb-2 flex-row">
            <Text className="mr-2 text-sm font-semibold text-teal-700">
              {index + 1}.
            </Text>
            <Text className="flex-1 text-sm leading-5 text-slate-700">
              {rec}
            </Text>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View className="mx-4 mt-6 mb-8 items-center">
        <Text className="text-xs text-slate-400">
          Generated by SyncMind AI Copilot
        </Text>
        {report.created_at ? (
          <Text className="mt-1 text-xs text-slate-400">
            {new Date(report.created_at).toLocaleString()}
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}
