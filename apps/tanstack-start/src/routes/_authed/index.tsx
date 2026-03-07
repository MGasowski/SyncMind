import { useState, useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@powersync/react";

import SyncStatusBadge from "~/components/SyncStatusBadge";
import { supabase } from "~/utils/supabase";

export const Route = createFileRoute("/_authed/")({
  component: DashboardPage,
});

const STATUS_OPTIONS = ["all", "in_progress", "completed", "submitted"] as const;

const STATUS_STYLES: Record<string, string> = {
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  submitted: "bg-teal-100 text-teal-800",
};

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? "bg-slate-100 text-slate-800";
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString();
  } catch {
    return "-";
  }
}

interface InspectionRow {
  id: string;
  property_address: string | null;
  property_type: string | null;
  status: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string | null;
  inspector_name: string | null;
  template_name: string | null;
}

function DashboardPage() {
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const { data: inspections } = useQuery<InspectionRow>(
    `SELECT i.id, i.property_address, i.property_type, i.status, i.started_at, i.completed_at, i.created_at,
       p.full_name as inspector_name,
       t.name as template_name
     FROM inspections i
     LEFT JOIN profiles p ON i.inspector_id = p.id
     LEFT JOIN inspection_templates t ON i.template_id = t.id
     ORDER BY i.created_at DESC`,
  );

  const filtered = useMemo(() => {
    if (!inspections) return [];
    return inspections.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (
        assigneeFilter &&
        !row.inspector_name
          ?.toLowerCase()
          .includes(assigneeFilter.toLowerCase())
      )
        return false;
      if (dateFrom && row.started_at && row.started_at < dateFrom) return false;
      if (dateTo && row.started_at && row.started_at > dateTo + "T23:59:59")
        return false;
      return true;
    });
  }, [inspections, statusFilter, assigneeFilter, dateFrom, dateTo]);

  async function handleLogout() {
    await supabase.auth.signOut();
    void navigate({ to: "/login" });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            SyncMind Dashboard
          </h1>
          <div className="flex items-center gap-3">
            <SyncStatusBadge />
            <button
              onClick={handleLogout}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="border-b border-slate-200 bg-white px-6 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "all" ? "All Statuses" : s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              Assignee
            </label>
            <input
              type="text"
              placeholder="Filter by name..."
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 shadow-sm placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              From
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              To
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm text-slate-700 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <main className="mx-auto max-w-7xl px-6 py-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white py-16">
            <p className="text-lg font-medium text-slate-600">
              No inspections found
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Inspections from field workers will appear here as they sync.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Property Address
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Template
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Inspector
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Started
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Completed
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-slate-900">
                      {row.property_address ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                      {row.template_name ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                      {row.inspector_name ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      {row.status ? (
                        <StatusBadge status={row.status} />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                      {formatDate(row.started_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-600">
                      {formatDate(row.completed_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      <button
                        onClick={() =>
                          void navigate({
                            // Route will be created in Plan 02
                            to: `/inspections/${row.id}` as string,
                          })
                        }
                        className="font-medium text-teal-700 hover:text-teal-900 hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
