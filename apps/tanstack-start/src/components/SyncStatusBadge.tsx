import { useStatus } from "@powersync/react";

/**
 * Displays the current PowerSync sync status as a small pill badge.
 * Automatically updates as connectivity changes via the useStatus() hook.
 */
export default function SyncStatusBadge() {
  const status = useStatus();

  let label: string;
  let badgeClass: string;

  if (status.connected && status.hasSynced) {
    label = "Synced";
    badgeClass = "bg-success/10 text-success";
  } else if (status.connected || status.connecting) {
    label = "Syncing";
    badgeClass = "bg-info/10 text-info animate-pulse";
  } else {
    label = "Offline";
    badgeClass = "bg-warning/10 text-warning";
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${badgeClass}`}>
      <span
        className={`inline-block h-2 w-2 rounded-full ${
          status.connected && status.hasSynced
            ? "bg-success"
            : status.connected || status.connecting
              ? "bg-info animate-pulse"
              : "bg-warning"
        }`}
      />
      {label}
    </span>
  );
}
