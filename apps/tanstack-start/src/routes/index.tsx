import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className="container h-screen py-16">
      <div className="flex flex-col items-center justify-center gap-4">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-[5rem]">
          SyncMind
        </h1>
        <p className="text-lg text-gray-500">
          AI-powered field inspection platform
        </p>
      </div>
    </main>
  );
}
