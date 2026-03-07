import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { uuid } from "../../../../utils/uuid";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { usePowerSync, useQuery } from "@powersync/react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";

import { AISuggestionSheet } from "../../../../components/AISuggestionSheet";
import { supabase } from "../../../../utils/supabase";

interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  category: string;
}

type FindingStatus = "pass" | "fail" | "needs_attention" | "na";
type Severity = "low" | "medium" | "high" | "critical";

function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function parseChecklistItems(raw: string | null): ChecklistItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const STATUS_OPTIONS: { value: FindingStatus; label: string; color: string; activeColor: string }[] = [
  { value: "pass", label: "Pass", color: "bg-muted text-muted-foreground", activeColor: "bg-success text-success-foreground" },
  { value: "fail", label: "Fail", color: "bg-muted text-muted-foreground", activeColor: "bg-destructive text-destructive-foreground" },
  { value: "needs_attention", label: "Attention", color: "bg-muted text-muted-foreground", activeColor: "bg-warning text-warning-foreground" },
  { value: "na", label: "N/A", color: "bg-muted text-muted-foreground", activeColor: "bg-secondary text-secondary-foreground" },
];

const SEVERITY_OPTIONS: { value: Severity; label: string; color: string; activeColor: string }[] = [
  { value: "low", label: "Low", color: "bg-muted text-muted-foreground", activeColor: "bg-info text-info-foreground" },
  { value: "medium", label: "Medium", color: "bg-muted text-muted-foreground", activeColor: "bg-warning text-warning-foreground" },
  { value: "high", label: "High", color: "bg-muted text-muted-foreground", activeColor: "bg-destructive/80 text-destructive-foreground" },
  { value: "critical", label: "Critical", color: "bg-muted text-muted-foreground", activeColor: "bg-destructive text-destructive-foreground" },
];

export default function ChecklistScreen() {
  const { id: inspectionId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const db = usePowerSync();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [notesInput, setNotesInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [showAiSheet, setShowAiSheet] = useState(false);

  // Load inspection + template
  const { data: inspections, isLoading: inspectionLoading } = useQuery(
    `SELECT i.*, t.checklist_items
     FROM inspections i
     LEFT JOIN inspection_templates t ON i.template_id = t.id
     WHERE i.id = ?`,
    [inspectionId ?? ""],
  );

  // Load findings for this inspection
  const { data: findings } = useQuery(
    "SELECT * FROM findings WHERE inspection_id = ?",
    [inspectionId ?? ""],
  );

  // Load photos for this inspection's findings
  const { data: photos } = useQuery(
    "SELECT * FROM photos WHERE finding_id IN (SELECT id FROM findings WHERE inspection_id = ?)",
    [inspectionId ?? ""],
  );

  // Load AI requests for this inspection
  const { data: aiRequests } = useQuery(
    "SELECT * FROM ai_requests WHERE inspection_id = ? AND request_type = 'suggestion'",
    [inspectionId ?? ""],
  );

  const inspection = inspections?.[0];
  const checklistItems = useMemo(
    () => parseChecklistItems(inspection?.checklist_items ?? null),
    [inspection?.checklist_items],
  );
  const totalItems = checklistItems.length;
  const currentItem = checklistItems[currentIndex];

  // Find existing finding for current checklist item
  const currentFinding = useMemo(
    () => findings?.find((f: any) => f.checklist_item_id === currentItem?.id),
    [findings, currentItem?.id],
  );

  // Photos for the current finding
  const currentPhotos = useMemo(
    () => (currentFinding ? photos?.filter((p: any) => p.finding_id === currentFinding.id) : []) ?? [],
    [photos, currentFinding?.id],
  );

  // AI state for current item
  const currentAiRequest = useMemo(
    () => aiRequests?.find((r: any) => r.finding_id === currentFinding?.id),
    [aiRequests, currentFinding?.id],
  );
  const aiSuggestion = useMemo(() => {
    if (!currentAiRequest || currentAiRequest.status !== "completed" || !currentAiRequest.result) return null;
    try {
      return JSON.parse(currentAiRequest.result as string);
    } catch {
      return null;
    }
  }, [currentAiRequest]);
  const aiPending = currentAiRequest?.status === "pending" || currentAiRequest?.status === "processing";

  // Count AI requests across all items for badge
  const aiRequestCount = aiRequests?.length ?? 0;

  // Auto-show AI sheet when suggestion arrives
  const prevSuggestionRef = useRef<unknown>(null);
  useEffect(() => {
    if (aiSuggestion && prevSuggestionRef.current === null) {
      setShowAiSheet(true);
    }
    prevSuggestionRef.current = aiSuggestion;
  }, [aiSuggestion]);

  // Show pending state
  useEffect(() => {
    if (aiPending && !aiSuggestion) {
      setShowAiSheet(true);
    }
  }, [aiPending, aiSuggestion]);

  // Sync notes input when navigating between items
  const syncNotesForItem = useCallback(
    (index: number) => {
      const item = checklistItems[index];
      if (!item) return;
      const finding = findings?.find((f: any) => f.checklist_item_id === item.id);
      setNotesInput(finding?.notes ?? "");
    },
    [checklistItems, findings],
  );

  // Upsert finding
  async function upsertFinding(
    checklistItemId: string,
    updates: { status?: string; severity?: string | null; notes?: string },
  ) {
    if (!inspectionId) return;
    setSaving(true);
    try {
      const existing = await db.getOptional<{ id: string }>(
        "SELECT id FROM findings WHERE inspection_id = ? AND checklist_item_id = ?",
        [inspectionId, checklistItemId],
      );

      if (existing) {
        const entries = Object.entries(updates).filter(([, v]) => v !== undefined);
        if (entries.length === 0) return;
        const sets = entries.map(([k]) => `${k} = ?`).join(", ");
        const vals = entries.map(([, v]) => v);
        await db.execute(
          `UPDATE findings SET ${sets}, updated_at = datetime('now') WHERE id = ?`,
          [...vals, existing.id],
        );
      } else {
        await db.execute(
          `INSERT INTO findings (id, inspection_id, checklist_item_id, status, severity, notes, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
          [
            uuid(),
            inspectionId,
            checklistItemId,
            updates.status ?? "na",
            updates.severity ?? null,
            updates.notes ?? null,
          ],
        );
      }
    } catch (error) {
      console.error("Failed to upsert finding:", error);
    } finally {
      setSaving(false);
    }
  }

  // Queue or update AI suggestion request
  async function queueOrUpdateAiRequest(
    findingId: string,
    overrides?: { status?: string; notes?: string | null },
  ) {
    if (!inspectionId || !currentItem) return;
    const photoDescriptions = (currentPhotos ?? []).map(
      (p: any) => p.caption || p.storage_path,
    );
    const inputData = JSON.stringify({
      item_label: currentItem.label,
      item_description: currentItem.description,
      item_category: currentItem.category,
      status: overrides?.status ?? currentFinding?.status ?? "",
      severity: currentFinding?.severity ?? null,
      notes:
        overrides?.notes !== undefined
          ? overrides.notes
          : (currentFinding?.notes ?? null),
      photo_descriptions: photoDescriptions,
    });

    // Check for existing request
    const existingReq = await db.getOptional<{ id: string; status: string }>(
      "SELECT id, status FROM ai_requests WHERE finding_id = ? AND request_type = 'suggestion'",
      [findingId],
    );

    if (existingReq) {
      // Re-queue: update input_data and reset status to pending
      await db.execute(
        `UPDATE ai_requests SET input_data = ?, status = 'pending', result = NULL, error = NULL, updated_at = datetime('now') WHERE id = ?`,
        [inputData, existingReq.id],
      );
    } else {
      await db.execute(
        `INSERT INTO ai_requests (id, inspection_id, finding_id, request_type, status, input_data, created_at, updated_at)
         VALUES (?, ?, ?, 'suggestion', 'pending', ?, datetime('now'), datetime('now'))`,
        [uuid(), inspectionId, findingId, inputData],
      );
    }
    setShowAiSheet(true);
  }

  // Handle status selection -- queue AI request after upsert
  async function handleStatusSelect(status: FindingStatus) {
    if (!currentItem) return;
    // If switching away from fail/needs_attention, clear severity
    const severityUpdate =
      status === "pass" || status === "na" ? { severity: null } : {};
    await upsertFinding(currentItem.id, { status, ...severityUpdate });

    // Queue AI suggestion request
    const findingRow = await db.getOptional<{ id: string }>(
      "SELECT id FROM findings WHERE inspection_id = ? AND checklist_item_id = ?",
      [inspectionId, currentItem.id],
    );
    if (findingRow) {
      await queueOrUpdateAiRequest(findingRow.id, { status });
    }
  }

  // Handle severity selection
  async function handleSeveritySelect(severity: Severity) {
    if (!currentItem) return;
    await upsertFinding(currentItem.id, { severity });
  }

  // Handle notes save on blur -- re-queue AI request with updated notes (AI-02)
  async function handleNotesSave() {
    if (!currentItem) return;
    await upsertFinding(currentItem.id, { notes: notesInput });

    // Re-queue AI request with updated notes so AI can flag potential issues
    if (currentFinding?.id) {
      await queueOrUpdateAiRequest(currentFinding.id, { notes: notesInput });
    }
  }

  // Handle accepting AI suggestion
  async function handleAcceptSuggestion(suggestion: {
    status: string;
    severity: string | null;
    notes: string;
  }) {
    if (!currentItem) return;
    await upsertFinding(currentItem.id, {
      status: suggestion.status,
      severity: suggestion.severity,
      notes: suggestion.notes,
    });
    setNotesInput(suggestion.notes);
    setShowAiSheet(false);
  }

  // Handle photo capture
  async function handleTakePhoto() {
    if (!currentItem || !inspectionId) return;

    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Camera Permission",
        "Camera access is needed to capture inspection photos. Please enable it in Settings.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: false,
    });

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    const photoId = uuid();
    const photosDir = FileSystem.documentDirectory + "photos/";
    const localPath = photosDir + photoId + ".jpg";

    try {
      // Ensure photos directory exists
      const dirInfo = await FileSystem.getInfoAsync(photosDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(photosDir, { intermediates: true });
      }

      // Copy from temp to persistent location
      await FileSystem.copyAsync({ from: asset.uri, to: localPath });

      // Ensure a finding exists for this item first
      let findingId: string;
      const existing = await db.getOptional<{ id: string }>(
        "SELECT id FROM findings WHERE inspection_id = ? AND checklist_item_id = ?",
        [inspectionId, currentItem.id],
      );

      if (existing) {
        findingId = existing.id;
      } else {
        findingId = uuid();
        await db.execute(
          `INSERT INTO findings (id, inspection_id, checklist_item_id, status, severity, notes, created_at, updated_at)
           VALUES (?, ?, ?, 'na', NULL, NULL, datetime('now'), datetime('now'))`,
          [findingId, inspectionId, currentItem.id],
        );
      }

      // Insert photo record
      const storagePath = `inspections/${inspectionId}/${photoId}.jpg`;
      await db.execute(
        "INSERT INTO photos (id, finding_id, storage_path, created_at) VALUES (?, ?, ?, datetime('now'))",
        [photoId, findingId, storagePath],
      );

      // Attempt non-blocking upload to Supabase Storage
      try {
        const base64 = await FileSystem.readAsStringAsync(localPath, {
          encoding: FileSystem.EncodingType.Base64,
        });
        await supabase.storage
          .from("inspection-photos")
          .upload(storagePath, decode(base64), { contentType: "image/jpeg" });
      } catch {
        // Silently fail if offline -- photo is saved locally
      }
    } catch (error) {
      console.error("Failed to capture photo:", error);
      Alert.alert("Error", "Failed to save photo. Please try again.");
    }
  }

  // Navigation
  function handlePrevious() {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      syncNotesForItem(newIndex);
      setShowAiSheet(false);
    }
  }

  function handleNext() {
    if (currentIndex < totalItems - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      syncNotesForItem(newIndex);
      setShowAiSheet(false);
    }
  }

  function handleFinish() {
    router.back();
  }

  const isLast = currentIndex >= totalItems - 1;

  if (inspectionLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ title: "Checklist" }} />
        <ActivityIndicator size="large" color="oklch(0.52 0.14 45)" />
      </View>
    );
  }

  if (!currentItem) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ title: "Checklist" }} />
        <Text className="text-base text-muted-foreground">
          No checklist items found.
        </Text>
      </View>
    );
  }

  const currentStatus = currentFinding?.status as FindingStatus | undefined;
  const currentSeverity = currentFinding?.severity as Severity | undefined;
  const showSeverity = currentStatus === "fail" || currentStatus === "needs_attention";

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: "Checklist" }} />

      {/* Top Progress */}
      <View className="bg-card px-4 pb-3 pt-4 shadow-sm">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-medium text-muted-foreground">
            Item {currentIndex + 1} of {totalItems}
          </Text>
          {aiRequestCount > 0 ? (
            <View className="flex-row items-center rounded-full bg-accent px-2 py-0.5">
              <Text className="text-xs font-medium text-accent-foreground">
                AI {aiPending ? "analyzing..." : aiSuggestion ? "ready" : ""}
              </Text>
            </View>
          ) : null}
        </View>
        <View className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
          <View
            className="h-2 rounded-full bg-primary"
            style={{ width: `${((currentIndex + 1) / totalItems) * 100}%` }}
          />
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-4" contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Item Header */}
        <View className="mb-4">
          {currentItem.category ? (
            <View className="mb-2 self-start rounded-full bg-accent px-3 py-1">
              <Text className="text-xs font-medium text-accent-foreground">
                {currentItem.category}
              </Text>
            </View>
          ) : null}
          <Text className="text-lg font-bold text-foreground">
            {currentItem.label}
          </Text>
          {currentItem.description ? (
            <Text className="mt-1 text-sm text-muted-foreground">
              {currentItem.description}
            </Text>
          ) : null}
        </View>

        {/* Status Selector */}
        <View className="mb-4">
          <Text className="mb-2 text-sm font-medium text-foreground">
            Status
          </Text>
          <View className="flex-row gap-2">
            {STATUS_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                className={`flex-1 items-center rounded-full px-2 py-2.5 ${
                  currentStatus === opt.value ? opt.activeColor : opt.color
                }`}
                onPress={() => handleStatusSelect(opt.value)}
              >
                <Text
                  className={`text-xs font-semibold ${
                    currentStatus === opt.value ? "" : "text-muted-foreground"
                  }`}
                >
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Severity Selector (only for fail/needs_attention) */}
        {showSeverity ? (
          <View className="mb-4">
            <Text className="mb-2 text-sm font-medium text-foreground">
              Severity
            </Text>
            <View className="flex-row gap-2">
              {SEVERITY_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.value}
                  className={`flex-1 items-center rounded-full px-2 py-2 ${
                    currentSeverity === opt.value ? opt.activeColor : opt.color
                  }`}
                  onPress={() => handleSeveritySelect(opt.value)}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      currentSeverity === opt.value ? "" : "text-muted-foreground"
                    }`}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* Notes */}
        <View className="mb-4">
          <Text className="mb-2 text-sm font-medium text-foreground">
            Notes
          </Text>
          <TextInput
            className="min-h-[80px] rounded-lg border border-border bg-card px-3 py-3 text-base text-foreground"
            placeholder="Add notes..."
            placeholderTextColor="oklch(0.52 0.015 55)"
            multiline
            textAlignVertical="top"
            value={notesInput}
            onChangeText={setNotesInput}
            onBlur={handleNotesSave}
          />
        </View>

        {/* Photos */}
        <View className="mb-4">
          <Text className="mb-2 text-sm font-medium text-foreground">
            Photos
          </Text>

          {currentPhotos.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
              <View className="flex-row gap-2">
                {currentPhotos.map((photo: any) => (
                  <Image
                    key={photo.id}
                    source={{
                      uri: FileSystem.documentDirectory + "photos/" + photo.id + ".jpg",
                    }}
                    className="h-20 w-20 rounded-lg"
                    resizeMode="cover"
                  />
                ))}
              </View>
            </ScrollView>
          ) : null}

          <Pressable
            className="items-center rounded-lg border border-dashed border-border bg-card px-4 py-3 active:bg-accent"
            onPress={handleTakePhoto}
          >
            <Text className="text-sm font-medium text-primary">
              Take Photo
            </Text>
          </Pressable>
        </View>

        {saving ? (
          <View className="items-center py-2">
            <ActivityIndicator size="small" color="oklch(0.52 0.14 45)" />
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Navigation */}
      <View className="absolute bottom-0 left-0 right-0 flex-row border-t border-border bg-card px-4 pb-8 pt-3">
        <Pressable
          className={`mr-2 flex-1 items-center rounded-lg px-4 py-3 ${
            currentIndex === 0 ? "bg-muted" : "bg-secondary active:bg-secondary/80"
          }`}
          onPress={handlePrevious}
          disabled={currentIndex === 0}
        >
          <Text
            className={`text-sm font-semibold ${
              currentIndex === 0 ? "text-muted-foreground" : "text-secondary-foreground"
            }`}
          >
            Previous
          </Text>
        </Pressable>

        <Pressable
          className="ml-2 flex-1 items-center rounded-lg bg-primary px-4 py-3 active:bg-primary/90"
          onPress={isLast ? handleFinish : handleNext}
        >
          <Text className="text-sm font-semibold text-primary-foreground">
            {isLast ? "Finish" : "Next"}
          </Text>
        </Pressable>
      </View>

      {/* AI Suggestion Sheet */}
      <AISuggestionSheet
        visible={showAiSheet}
        suggestion={aiSuggestion}
        isPending={aiPending}
        onAccept={handleAcceptSuggestion}
        onDismiss={() => setShowAiSheet(false)}
      />
    </View>
  );
}
