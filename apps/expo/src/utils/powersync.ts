import {
  AbstractPowerSyncDatabase,
  CrudEntry,
  PowerSyncBackendConnector,
  UpdateType,
} from "@powersync/common";
import { PowerSyncDatabase } from "@powersync/react-native";
import { powersyncSchema } from "@syncmind/schema";

import { supabase } from "./supabase";

const powersyncUrl = process.env.EXPO_PUBLIC_POWERSYNC_URL!;

/**
 * Supabase connector for PowerSync -- provides auth credentials and handles
 * uploading local CRUD operations to Supabase.
 */
class SupabaseConnector implements PowerSyncBackendConnector {
  async fetchCredentials() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      throw new Error(
        "No active Supabase session. User must be authenticated.",
      );
    }

    return {
      endpoint: powersyncUrl,
      token: session.access_token,
    };
  }

  async uploadData(database: AbstractPowerSyncDatabase): Promise<void> {
    const transaction = await database.getNextCrudTransaction();

    if (!transaction) {
      return;
    }

    try {
      for (const op of transaction.crud) {
        await this.applyOperation(op);
      }
      await transaction.complete();
    } catch (error) {
      console.error("PowerSync upload error:", error);
      throw error;
    }
  }

  private async applyOperation(op: CrudEntry): Promise<void> {
    const table = supabase.from(op.table);

    switch (op.op) {
      case UpdateType.PUT: {
        const { error } = await table.upsert({
          id: op.id,
          ...op.opData,
        });
        if (error) throw error;
        break;
      }
      case UpdateType.PATCH: {
        const { error } = await table
          .update(op.opData!)
          .eq("id", op.id);
        if (error) throw error;
        break;
      }
      case UpdateType.DELETE: {
        const { error } = await table.delete().eq("id", op.id);
        if (error) throw error;
        break;
      }
      default:
        throw new Error(`Unsupported CRUD operation: ${op.op}`);
    }
  }
}

/**
 * PowerSync database instance -- the single source of truth for offline data.
 */
export const powerSync = new PowerSyncDatabase({
  schema: powersyncSchema,
  database: { dbFilename: "syncmind.db" },
});

/**
 * Initialize PowerSync and connect to Supabase.
 * Call this after the user is authenticated.
 */
export async function setupPowerSync(): Promise<void> {
  try {
    console.log("[PowerSync] Connecting to:", powersyncUrl);
    const connector = new SupabaseConnector();
    await powerSync.init();
    await powerSync.connect(connector);
    console.log("[PowerSync] Connected successfully");
  } catch (error) {
    console.error("[PowerSync] Connection failed:", error);
  }
}
