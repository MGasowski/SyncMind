/** Current synchronisation status of the PowerSync client. */
export type SyncStatus = "synced" | "syncing" | "offline" | "error";

/** Observable state object exposed to UI components. */
export interface SyncState {
  status: SyncStatus;
  lastSyncedAt: string | null;
  pendingChanges: number;
}
