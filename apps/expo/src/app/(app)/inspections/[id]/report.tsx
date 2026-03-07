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
      return "bg-success/10 text-success";
    case "fail":
      return "bg-destructive/10 text-destructive";
    case "needs_attention":
      return "bg-warning/10 text-warning-foreground";
    case "na":
      return "bg-muted text-muted-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function severityColor(severity: string): string {
  switch (severity) {
    case "critical":
      return "bg-destructive/15 text-destructive";
    case "high":
      return "bg-destructive/10 text-destructive";
    case "medium":
      return "bg-warning/10 text-warning-foreground";
    case "low":
      return "bg-info/10 text-info";
    default:
      return "bg-muted text-muted-foreground";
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
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ title: "Inspection Report" }} />
        <ActivityIndicator size="large" color="oklch(0.52 0.14 45)" />
      </View>
    );
  }

  // Pending / Processing state
  if (!report && aiRequest && (aiRequest.status === "pending" || aiRequest.status === "processing")) {
    return (
      <ScrollView className="flex-1 bg-background">
        <Stack.Screen options={{ title: "Inspection Report" }} />

        <View className="mx-4 mt-6 items-center rounded-xl bg-card p-8 shadow-sm">
          <ActivityIndicator size="large" color="oklch(0.52 0.14 45)" />
          <Text className="mt-4 text-lg font-semibold text-foreground">
            AI is generating your inspection report...
          </Text>
          <Text className="mt-2 text-center text-sm text-muted-foreground">
            The report will appear automatically when ready
          </Text>
        </View>

        {/* Skeleton placeholders */}
        <View className="mx-4 mt-4 rounded-xl bg-card p-5 shadow-sm">
          <View className="h-4 w-40 animate-pulse rounded bg-muted" />
          <View className="mt-3 h-3 w-full animate-pulse rounded bg-muted/60" />
          <View className="mt-2 h-3 w-4/5 animate-pulse rounded bg-muted/60" />
          <View className="mt-2 h-3 w-3/5 animate-pulse rounded bg-muted/60" />
        </View>

        <View className="mx-4 mt-4 rounded-xl bg-card p-5 shadow-sm">
          <View className="h-4 w-32 animate-pulse rounded bg-muted" />
          <View className="mt-3 h-8 w-full animate-pulse rounded bg-muted/60" />
          <View className="mt-2 h-8 w-full animate-pulse rounded bg-muted/60" />
          <View className="mt-2 h-8 w-full animate-pulse rounded bg-muted/60" />
        </View>

        <View className="mx-4 mt-4 mb-8 rounded-xl bg-card p-5 shadow-sm">
          <View className="h-4 w-44 animate-pulse rounded bg-muted" />
          <View className="mt-3 h-3 w-full animate-pulse rounded bg-muted/60" />
          <View className="mt-2 h-3 w-4/5 animate-pulse rounded bg-muted/60" />
        </View>
      </ScrollView>
    );
  }

  // Error / Failed state
  if (!report && aiRequest?.status === "failed") {
    return (
      <ScrollView className="flex-1 bg-background">
        <Stack.Screen options={{ title: "Inspection Report" }} />

        <View className="mx-4 mt-6 rounded-xl bg-card p-6 shadow-sm">
          <Text className="text-lg font-semibold text-destructive">
            Report Generation Failed
          </Text>
          <Text className="mt-2 text-sm text-muted-foreground">
            {aiRequest.error || "An unknown error occurred while generating the report."}
          </Text>
          <Pressable
            className="mt-4 rounded-lg bg-primary px-4 py-3 active:bg-primary/90"
            onPress={handleRetry}
          >
            <Text className="text-center text-base font-semibold text-primary-foreground">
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
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ title: "Inspection Report" }} />
        <Text className="text-base text-muted-foreground">No report available yet.</Text>
      </View>
    );
  }

  // Report Ready state
  const content = parseReportContent(report.content);

  if (!content) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ title: "Inspection Report" }} />
        <Text className="text-base text-muted-foreground">
          Unable to parse report content.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-background">
      <Stack.Screen options={{ title: "Inspection Report" }} />

      {/* Header */}
      <View className="mx-4 mt-6 rounded-xl bg-card p-5 shadow-sm">
        <Text className="text-xl font-bold text-foreground">
          {inspection?.property_address || "Inspection Report"}
        </Text>
        {inspection?.template_name ? (
          <Text className="mt-1 text-sm text-muted-foreground">
            {inspection.template_name}
          </Text>
        ) : null}
        <View className="mt-3 flex-row items-center">
          {inspection?.completed_at ? (
            <Text className="text-xs text-muted-foreground">
              Completed: {new Date(inspection.completed_at).toLocaleDateString()}
            </Text>
          ) : null}
          <View className="ml-auto rounded-full bg-accent px-3 py-1">
            <Text className="text-xs font-semibold text-accent-foreground">
              AI-Generated Report
            </Text>
          </View>
        </View>
      </View>

      {/* Executive Summary */}
      <View className="mx-4 mt-4 overflow-hidden rounded-xl bg-card shadow-sm">
        <View className="flex-row">
          <View className="w-1 bg-primary" />
          <View className="flex-1 p-5">
            <Text className="mb-3 text-base font-semibold text-foreground">
              Executive Summary
            </Text>
            <Text className="text-sm leading-6 text-foreground">
              {content.executive_summary}
            </Text>
          </View>
        </View>
      </View>

      {/* Findings Table */}
      <View className="mx-4 mt-4 rounded-xl bg-card p-5 shadow-sm">
        <Text className="mb-4 text-base font-semibold text-foreground">
          Findings
        </Text>

        {/* Table Header */}
        <View className="flex-row border-b border-border pb-2">
          <Text className="flex-1 text-xs font-semibold uppercase text-muted-foreground">
            Item
          </Text>
          <Text className="w-20 text-center text-xs font-semibold uppercase text-muted-foreground">
            Status
          </Text>
          <Text className="w-20 text-center text-xs font-semibold uppercase text-muted-foreground">
            Severity
          </Text>
        </View>

        {/* Table Rows */}
        {content.findings_table.map((finding, index) => (
          <View
            key={index}
            className={`border-b border-border/50 py-3 ${index % 2 === 1 ? "bg-muted/30" : "bg-card"}`}
          >
            <View className="flex-row items-center">
              <Text className="flex-1 text-sm text-foreground">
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
                  <Text className="text-xs text-muted-foreground">--</Text>
                )}
              </View>
            </View>
            {finding.notes ? (
              <Text
                className="mt-1 text-xs text-muted-foreground"
                numberOfLines={2}
              >
                {finding.notes}
              </Text>
            ) : null}
          </View>
        ))}
      </View>

      {/* Recommendations */}
      <View className="mx-4 mt-4 rounded-xl bg-warning/10 p-5 shadow-sm">
        <Text className="mb-3 text-base font-semibold text-foreground">
          Recommendations
        </Text>
        {content.recommendations.map((rec, index) => (
          <View key={index} className="mb-2 flex-row">
            <Text className="mr-2 text-sm font-semibold text-primary">
              {index + 1}.
            </Text>
            <Text className="flex-1 text-sm leading-5 text-foreground">
              {rec}
            </Text>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View className="mx-4 mt-6 mb-8 items-center">
        <Text className="text-xs text-muted-foreground">
          Generated by FieldPulse AI Copilot
        </Text>
        {report.created_at ? (
          <Text className="mt-1 text-xs text-muted-foreground">
            {new Date(report.created_at).toLocaleString()}
          </Text>
        ) : null}
      </View>
    </ScrollView>
  );
}
