/** Role a user can hold within SyncMind. */
export type UserRole = "inspector" | "manager" | "admin";

/** Mirrors the `profiles` table in Supabase. */
export interface UserProfile {
  id: string;
  fullName: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}
