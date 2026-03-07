import { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  Pressable,
  Text,
  View,
} from "react-native";

interface AISuggestionSheetProps {
  visible: boolean;
  suggestion: {
    suggested_status: string;
    suggested_severity: string | null;
    suggested_notes: string;
    explanation: string;
  } | null;
  isPending: boolean;
  onAccept: (suggestion: {
    status: string;
    severity: string | null;
    notes: string;
  }) => void;
  onDismiss: () => void;
}

const STATUS_COLORS: Record<string, string> = {
  pass: "bg-success",
  fail: "bg-destructive",
  needs_attention: "bg-warning",
  na: "bg-secondary",
};

const SEVERITY_COLORS: Record<string, string> = {
  low: "bg-info",
  medium: "bg-warning",
  high: "bg-destructive/80",
  critical: "bg-destructive",
};

export function AISuggestionSheet({
  visible,
  suggestion,
  isPending,
  onAccept,
  onDismiss,
}: AISuggestionSheetProps) {
  const translateY = useRef(new Animated.Value(400)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 400,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, translateY]);

  if (!visible && !isPending && !suggestion) return null;

  return (
    <>
      {/* Backdrop */}
      {visible ? (
        <Pressable
          className="absolute bottom-0 left-0 right-0 top-0 bg-black/30"
          onPress={onDismiss}
        />
      ) : null}

      {/* Sheet */}
      <Animated.View
        className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-card px-5 pb-10 pt-4 shadow-lg"
        style={{ transform: [{ translateY }] }}
      >
        {/* Handle bar */}
        <View className="mb-3 self-center h-1 w-10 rounded-full bg-muted" />

        {isPending && !suggestion ? (
          /* Pending state */
          <View className="items-center py-6">
            <ActivityIndicator
              size="large"
              color="oklch(0.52 0.14 45)"
              className="mb-3"
            />
            <Text className="text-base font-semibold text-foreground">
              Pending AI analysis...
            </Text>
            <Text className="mt-1 text-center text-sm text-muted-foreground">
              AI will analyze this item when you're back online
            </Text>
          </View>
        ) : suggestion ? (
          /* Suggestion state */
          <View>
            {/* Header */}
            <View className="mb-3 flex-row items-center">
              <Text className="text-lg font-bold text-primary">
                AI Suggestion
              </Text>
            </View>

            {/* Explanation */}
            <Text className="mb-3 text-sm leading-5 text-muted-foreground">
              {suggestion.explanation}
            </Text>

            {/* Badges row */}
            <View className="mb-3 flex-row items-center gap-2">
              <View
                className={`rounded-full px-3 py-1 ${STATUS_COLORS[suggestion.suggested_status] ?? "bg-secondary"}`}
              >
                <Text className="text-xs font-semibold text-primary-foreground">
                  {suggestion.suggested_status.replace("_", " ").toUpperCase()}
                </Text>
              </View>
              {suggestion.suggested_severity ? (
                <View
                  className={`rounded-full px-3 py-1 ${SEVERITY_COLORS[suggestion.suggested_severity] ?? "bg-secondary"}`}
                >
                  <Text className="text-xs font-semibold text-primary-foreground">
                    {suggestion.suggested_severity.toUpperCase()}
                  </Text>
                </View>
              ) : null}
            </View>

            {/* Suggested notes preview */}
            {suggestion.suggested_notes ? (
              <View className="mb-4 rounded-lg bg-muted/50 p-3">
                <Text className="mb-1 text-xs font-medium text-muted-foreground">
                  Suggested Notes
                </Text>
                <Text className="text-sm text-foreground" numberOfLines={3}>
                  {suggestion.suggested_notes}
                </Text>
              </View>
            ) : null}

            {/* Action buttons */}
            <View className="flex-row gap-3">
              <Pressable
                className="flex-1 items-center rounded-lg bg-secondary px-4 py-3 active:bg-secondary/80"
                onPress={onDismiss}
              >
                <Text className="text-sm font-semibold text-secondary-foreground">
                  Dismiss
                </Text>
              </Pressable>
              <Pressable
                className="flex-1 items-center rounded-lg bg-primary px-4 py-3 active:bg-primary/90"
                onPress={() =>
                  onAccept({
                    status: suggestion.suggested_status,
                    severity: suggestion.suggested_severity,
                    notes: suggestion.suggested_notes,
                  })
                }
              >
                <Text className="text-sm font-semibold text-primary-foreground">
                  Accept
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </Animated.View>
    </>
  );
}
