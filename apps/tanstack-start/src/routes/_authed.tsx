import { useEffect, useState } from "react";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { PowerSyncContext } from "@powersync/react";

import { supabase } from "~/utils/supabase";
import { getPowerSync, setupPowerSync } from "~/utils/powersync";

export const Route = createFileRoute("/_authed")({
  component: AuthedLayout,
});

function AuthedLayout() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        void navigate({ to: "/login" });
      } else {
        setAuthed(true);
        void setupPowerSync();
      }
      setChecking(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        void navigate({ to: "/login" });
      }
    });

    return () => {
      subscription.unsubscribe();
      void getPowerSync().disconnect();
    };
  }, [navigate]);

  if (checking || !authed) {
    return null;
  }

  return (
    <PowerSyncContext.Provider value={getPowerSync()}>
      <Outlet />
    </PowerSyncContext.Provider>
  );
}
