import { useState, useMemo } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@powersync/react";

import SyncStatusBadge from "~/components/SyncStatusBadge";
import { supabase } from "~/utils/supabase";
import { useTheme } from "~/utils/theme";

export const Route = createFileRoute("/_authed/")({
  component: DashboardPage,
});

const STATUS_OPTIONS = ["all", "in_progress", "completed", "submitted"] as const;

const STATUS_STYLES: Record<string, string> = {
  in_progress: "bg-info/10 text-info",
  completed: "bg-success/10 text-success",
  submitted: "bg-primary/10 text-primary",
};

function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] ?? "bg-muted text-muted-foreground";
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

function ThemeToggle() {
  const { mode, setMode } = useTheme();

  function cycleTheme() {
    if (mode === "light") setMode("dark");
    else if (mode === "dark") setMode("system");
    else setMode("light");
  }

  const icon = mode === "dark" ? "\u263E" : mode === "light" ? "\u2600" : "\u25D0";
  const label = mode === "dark" ? "Dark" : mode === "light" ? "Light" : "System";

  return (
    <button
      onClick={cycleTheme}
      className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"
      title={`Theme: ${label}. Click to cycle.`}
    >
      <span className="text-base">{icon}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            FieldPulse Dashboard
          </h1>
          <div className="flex items-center gap-3">
            <SyncStatusBadge />
            <ThemeToggle />
            <button
              onClick={handleLogout}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="border-b border-border bg-card px-6 py-3">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-border bg-input px-3 py-1.5 text-sm text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s === "all" ? "All Statuses" : s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              Assignee
            </label>
            <input
              type="text"
              placeholder="Filter by name..."
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="rounded-md border border-border bg-input px-3 py-1.5 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              From
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-md border border-border bg-input px-3 py-1.5 text-sm text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">
              To
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-md border border-border bg-input px-3 py-1.5 text-sm text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <main className="mx-auto max-w-7xl px-6 py-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card py-16">
            <p className="text-lg font-medium text-muted-foreground">
              No inspections found
            </p>
            <p className="mt-1 text-sm text-muted-foreground/70">
              Inspections from field workers will appear here as they sync.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-sm">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Property Address
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Template
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Inspector
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Started
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Completed
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-accent"
                  >
                    <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-foreground">
                      {row.property_address ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                      {row.template_name ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                      {row.inspector_name ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      {row.status ? (
                        <StatusBadge status={row.status} />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(row.started_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(row.completed_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      <Link
                        to="/inspections/$inspectionId"
                        params={{ inspectionId: row.id }}
                        className="text-sm font-medium text-primary hover:text-primary/80 hover:underline"
                      >
                        View
                      </Link>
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
