import type { SupabaseClient } from "@supabase/supabase-js";

export function createAuthHelpers(supabase: SupabaseClient) {
  return {
    signUp: (email: string, password: string) =>
      supabase.auth.signUp({ email, password }),

    signIn: (email: string, password: string) =>
      supabase.auth.signInWithPassword({ email, password }),

    signOut: () => supabase.auth.signOut(),

    getSession: () => supabase.auth.getSession(),

    onAuthStateChange: (
      callback: Parameters<typeof supabase.auth.onAuthStateChange>[0],
    ) => {
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange(callback);
      return { unsubscribe: () => subscription.unsubscribe() };
    },
  };
}
