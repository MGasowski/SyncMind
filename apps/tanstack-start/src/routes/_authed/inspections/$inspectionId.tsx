import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@powersync/react";

export const Route = createFileRoute("/_authed/inspections/$inspectionId")({
  component: InspectionDetailPage,
});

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

function parseReportContent(raw: string | null | undefined): ReportContent | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.executive_summary === "string" &&
      Array.isArray(parsed.findings_table) &&
      Array.isArray(parsed.recommendations)
    ) {
      return parsed as ReportContent;
    }
    return null;
  } catch {
    return null;
  }
}

const FINDING_STATUS_COLORS: Record<string, string> = {
  pass: "bg-green-100 text-green-800",
  fail: "bg-red-100 text-red-800",
  needs_attention: "bg-amber-100 text-amber-800",
  na: "bg-slate-100 text-slate-600",
};

const SEVERITY_COLORS: Record<string, string> = {
  critical: "bg-red-200 text-red-900",
  high: "bg-orange-100 text-orange-800",
  medium: "bg-amber-100 text-amber-800",
  low: "bg-blue-100 text-blue-800",
};

const INSPECTION_STATUS_STYLES: Record<string, string> = {
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  submitted: "bg-teal-100 text-teal-800",
};

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString();
  } catch {
    return "-";
  }
}

function formatDateTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleString();
  } catch {
    return "-";
  }
}

interface InspectionDetail {
  id: string;
  property_address: string | null;
  property_type: string | null;
  status: string | null;
  started_at: string | null;
  completed_at: string | null;
  notes: string | null;
  inspector_name: string | null;
  template_name: string | null;
}

interface FindingCount {
  status: string;
  count: number;
}

interface ReportRow {
  id: string;
  inspection_id: string;
  content: string | null;
  ai_generated: number | null;
  created_at: string | null;
}

interface AiRequestRow {
  status: string | null;
  error: string | null;
}

function InspectionDetailPage() {
  const { inspectionId } = Route.useParams();

  const { data: inspectionRows } = useQuery<InspectionDetail>(
    `SELECT i.*, p.full_name as inspector_name, t.name as template_name
     FROM inspections i
     LEFT JOIN profiles p ON i.inspector_id = p.id
     LEFT JOIN inspection_templates t ON i.template_id = t.id
     WHERE i.id = ?`,
    [inspectionId],
  );

  const { data: reportRows } = useQuery<ReportRow>(
    `SELECT * FROM reports WHERE inspection_id = ?`,
    [inspectionId],
  );

  const { data: aiRequestRows } = useQuery<AiRequestRow>(
    `SELECT status, error FROM ai_requests WHERE inspection_id = ? AND request_type = 'report'`,
    [inspectionId],
  );

  const { data: findingCounts } = useQuery<FindingCount>(
    `SELECT status, COUNT(*) as count FROM findings WHERE inspection_id = ? GROUP BY status`,
    [inspectionId],
  );

  const inspection = inspectionRows?.[0] ?? null;
  const report = reportRows?.[0] ?? null;
  const aiRequest = aiRequestRows?.[0] ?? null;
  const reportContent = report ? parseReportContent(report.content) : null;

  const countsMap: Record<string, number> = {};
  if (findingCounts) {
    for (const row of findingCounts) {
      countsMap[row.status] = row.count;
    }
  }

  if (!inspection) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-lg text-slate-500">Inspection not found</p>
      </div>
    );
  }

  const statusStyle =
    INSPECTION_STATUS_STYLES[inspection.status ?? ""] ??
    "bg-slate-100 text-slate-800";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto max-w-5xl">
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-900"
          >
            <span aria-hidden="true">&larr;</span> Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-6">
        {/* Inspection Metadata */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            {inspection.property_address ?? "Unknown Property"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600">
            {inspection.template_name && (
              <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {inspection.template_name}
              </span>
            )}
            {inspection.inspector_name && (
              <span>Inspector: {inspection.inspector_name}</span>
            )}
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle}`}
            >
              {(inspection.status ?? "unknown").replace("_", " ")}
            </span>
            <span>Started: {formatDate(inspection.started_at)}</span>
            {inspection.completed_at && (
              <span>Completed: {formatDate(inspection.completed_at)}</span>
            )}
          </div>
        </div>

        {/* Findings Summary Card */}
        <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Findings Summary
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(
              [
                { key: "pass", label: "Pass", color: "bg-green-50 text-green-700 border-green-200" },
                { key: "fail", label: "Fail", color: "bg-red-50 text-red-700 border-red-200" },
                { key: "needs_attention", label: "Needs Attention", color: "bg-amber-50 text-amber-700 border-amber-200" },
                { key: "na", label: "N/A", color: "bg-slate-50 text-slate-600 border-slate-200" },
              ] as const
            ).map(({ key, label, color }) => (
              <div
                key={key}
                className={`rounded-lg border p-4 text-center ${color}`}
              >
                <div className="text-2xl font-bold">{countsMap[key] ?? 0}</div>
                <div className="mt-1 text-xs font-medium">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Report Section */}
        {reportContent ? (
          <div className="space-y-6">
            {/* Executive Summary */}
            <div className="rounded-xl border-l-4 border-teal-500 bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-lg font-semibold text-slate-900">
                Executive Summary
              </h2>
              <p className="leading-relaxed text-slate-700">
                {reportContent.executive_summary}
              </p>
            </div>

            {/* Findings Table */}
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-900">
                Detailed Findings
              </h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Item
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Severity
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reportContent.findings_table.map((finding, idx) => {
                      const statusColor =
                        FINDING_STATUS_COLORS[finding.status] ??
                        "bg-slate-100 text-slate-600";
                      const sevColor = finding.severity
                        ? (SEVERITY_COLORS[finding.severity] ??
                          "bg-slate-100 text-slate-600")
                        : null;

                      return (
                        <tr key={idx} className="transition-colors hover:bg-slate-50">
                          <td className="px-4 py-3 text-sm font-medium text-slate-900">
                            {finding.item}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColor}`}
                            >
                              {finding.status.replace("_", " ")}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {sevColor ? (
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${sevColor}`}
                              >
                                {finding.severity}
                              </span>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {finding.notes ?? "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recommendations */}
            {reportContent.recommendations.length > 0 && (
              <div className="rounded-xl bg-yellow-50 p-6 shadow-sm">
                <h2 className="mb-3 text-lg font-semibold text-slate-900">
                  Recommendations
                </h2>
                <ol className="list-inside list-decimal space-y-2 text-sm leading-relaxed text-slate-700">
                  {reportContent.recommendations.map((rec, idx) => (
                    <li key={idx}>{rec}</li>
                  ))}
                </ol>
              </div>
            )}

            {/* Footer */}
            <div className="text-center text-xs text-slate-400">
              Generated by SyncMind AI Copilot
              {report?.created_at && ` on ${formatDateTime(report.created_at)}`}
            </div>
          </div>
        ) : report && !reportContent ? (
          <div className="rounded-xl bg-white p-6 text-center shadow-sm">
            <p className="text-slate-500">
              Report data could not be parsed. Raw content may be malformed.
            </p>
          </div>
        ) : aiRequest?.status === "pending" ||
          aiRequest?.status === "processing" ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" />
                <p className="text-sm font-medium text-slate-700">
                  AI is generating the report...
                </p>
              </div>
              <div className="mt-4 space-y-3">
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
              </div>
            </div>
          </div>
        ) : aiRequest?.status === "failed" ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-red-800">
              Report Generation Failed
            </h2>
            <p className="mt-2 text-sm text-red-700">
              {aiRequest.error ?? "An unknown error occurred during report generation."}
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-white p-6 text-center shadow-sm">
            <p className="text-slate-500">
              No report available for this inspection.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
