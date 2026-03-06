import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6">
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
