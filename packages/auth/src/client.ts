import { createClient, type SupabaseClientOptions } from "@supabase/supabase-js";

export function createSupabaseClient(
  url: string,
  anonKey: string,
  options?: {
    storage?: NonNullable<SupabaseClientOptions<"public">["auth"]>["storage"];
  },
) {
  return createClient(url, anonKey, {
    auth: {
      storage: options?.storage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}
