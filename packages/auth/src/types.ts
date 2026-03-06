import type { Session } from "@supabase/supabase-js";

export type AuthUser = {
  id: string;
  email: string;
};

export type AuthState = {
  user: AuthUser | null;
  session: Session | null;
  initialized: boolean;
};
