import { useStatus } from "@powersync/react";

/**
 * Displays the current PowerSync sync status as a small pill badge.
 * Automatically updates as connectivity changes via the useStatus() hook.
 */
export default function SyncStatusBadge() {
  const status = useStatus();

  let label: string;
  let dotClass: string;

  if (status.connected && status.hasSynced) {
    label = "Synced";
    dotClass = "bg-green-500";
  } else if (status.connected || status.connecting) {
    label = "Syncing";
    dotClass = "bg-yellow-500 animate-pulse";
  } else {
    label = "Offline";
    dotClass = "bg-gray-400";
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium text-white">
      <span className={`inline-block h-2 w-2 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}
