import { createFileRoute, useNavigate } from "@tanstack/react-router";

import SyncStatusBadge from "~/components/SyncStatusBadge";
import { supabase } from "~/utils/supabase";

export const Route = createFileRoute("/_authed/")({
  component: DashboardPage,
});

function DashboardPage() {
  const navigate = useNavigate();

  async function handleLogout() {
    await supabase.auth.signOut();
    void navigate({ to: "/login" });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6">
      <div className="absolute right-6 top-6 flex items-center gap-3">
        <SyncStatusBadge />
        <button
          onClick={handleLogout}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Sign Out
        </button>
      </div>
      <h1 className="text-5xl font-extrabold tracking-tight text-slate-900">
        SyncMind
      </h1>
      <p className="mt-3 text-xl font-medium text-teal-700">
        AI-Powered Building Inspection Dashboard
      </p>
      <p className="mt-6 max-w-lg text-center text-base leading-7 text-slate-500">
        Monitor your team&apos;s inspections in real time. Review AI-generated
        findings, track completion status, and export compliance reports — all
        from one dashboard.
      </p>
    </main>
  );
}
