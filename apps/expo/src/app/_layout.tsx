import { useEffect, useState } from "react";
import { Slot, useRouter, useSegments } from "expo-router";
import type { Session } from "@supabase/supabase-js";
import { PowerSyncContext } from "@powersync/react-native";

import "../styles.css";

import { supabase } from "../utils/supabase";
import { powerSync, setupPowerSync } from "../utils/powersync";
import { ThemeProvider } from "../utils/theme";

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setInitialized(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Connect/disconnect PowerSync based on auth state
  useEffect(() => {
    if (!initialized) return;

    if (session) {
      void setupPowerSync();
    } else {
      void powerSync.disconnect();
    }
  }, [session, initialized]);

  useEffect(() => {
    if (!initialized) return;
    const inAuthGroup = (segments[0] as string) === "(auth)";
    if (!session && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (session && inAuthGroup) {
      router.replace("/(app)");
    }
  }, [session, initialized, segments]);

  if (!initialized) return null;

  return (
    <ThemeProvider>
      <PowerSyncContext.Provider value={powerSync}>
        <Slot />
      </PowerSyncContext.Provider>
    </ThemeProvider>
  );
}
