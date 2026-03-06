import { useEffect } from "react";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { PowerSyncContext } from "@powersync/react";

import { supabase } from "~/utils/supabase";
import { powerSync, setupPowerSync } from "~/utils/powersync";

export const Route = createFileRoute("/_authed")({
  beforeLoad: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      throw redirect({ to: "/login" });
    }
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  useEffect(() => {
    void setupPowerSync();
    return () => {
      void powerSync.disconnect();
    };
  }, []);

  return (
    <PowerSyncContext.Provider value={powerSync}>
      <Outlet />
    </PowerSyncContext.Provider>
  );
}
