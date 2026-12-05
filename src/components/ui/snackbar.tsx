import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, FadeOutDown, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/theme/use-theme";

import { Icon } from "./icon";
import { TAB_BAR_HEIGHT } from "./tab-label";
import { Text } from "./text";

export type SnackbarOptions = {
  message: string;
  /** "success" shows a check icon (Figma B5); "info" shows none, e.g. for an error. */
  tone?: "success" | "info";
  /** Text of the action button, usually "Undo". */
  actionLabel?: string;
  onAction?: () => void;
  /** Runs when the snackbar times out or is replaced without the action being used. */
  onDismiss?: () => void;
};

type SnackbarContextValue = { show: (options: SnackbarOptions) => void };

const SnackbarContext = createContext<SnackbarContextValue | null>(null);

/** How long the snackbar stays (Figma: 5 s). Doubled when a screen reader is on. */
const DURATION_MS = 5_000;
/** Space kept for the tab bar: the snackbar sits 16 above it (Figma B5). */
const TAB_BAR_CLEARANCE = TAB_BAR_HEIGHT + 16;

/**
 * Figma Snackbar: a short confirmation with an optional Undo, announced to
 * screen readers. Callbacks live here, outside Redux, because they are functions.
 */
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<(SnackbarOptions & { key: number }) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<SnackbarOptions | null>(null);

  const finish = useCallback((usedAction: boolean) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const options = pending.current;
    pending.current = null;
    setCurrent(null);
    if (usedAction) options?.onAction?.();
    else options?.onDismiss?.();
  }, []);

  const show = useCallback(
    (options: SnackbarOptions) => {
      if (pending.current) finish(false);
      pending.current = options;
      setCurrent({ ...options, key: Date.now() });
      AccessibilityInfo.announceForAccessibility(options.actionLabel ? `${options.message}. ${options.actionLabel} available.` : options.message);
      AccessibilityInfo.isScreenReaderEnabled().then(
        (screenReader) => {
          if (pending.current !== options) return;
          timer.current = setTimeout(() => finish(false), screenReader ? DURATION_MS * 2 : DURATION_MS);
        },
        () => undefined,
      );
    },
    [finish],
  );

  useEffect(() => () => finish(false), [finish]);

  return (
    <SnackbarContext.Provider value={{ show }}>
      {children}
      {current ? <SnackbarView key={current.key} options={current} onAction={() => finish(true)} /> : null}
    </SnackbarContext.Provider>
  );
}

function SnackbarView({ options, onAction }: { options: SnackbarOptions; onAction: () => void }) {
  const { colors, radius, spacing, minTouchTarget } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.overlay, { paddingBottom: insets.bottom + TAB_BAR_CLEARANCE, paddingHorizontal: spacing.xl }]}>
      <Animated.View
        entering={reduceMotion ? undefined : FadeInDown.duration(180)}
        exiting={reduceMotion ? undefined : FadeOutDown.duration(150)}
        accessibilityLiveRegion="polite"
        style={[styles.bar, { backgroundColor: colors.text, borderRadius: radius.md, paddingLeft: spacing.lg, gap: spacing.md }]}
      >
        {options.tone !== "info" ? <Icon name="checkCircle" color={colors.surface} size={20} /> : null}
        <Text variant="callout" style={[styles.message, { color: colors.surface }]}>
          {options.message}
        </Text>
        {options.actionLabel ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={options.actionLabel}
            onPress={onAction}
            style={[styles.action, { minHeight: minTouchTarget, paddingHorizontal: spacing.md }]}
          >
            <Text variant="headline" style={{ color: colors.primarySubtle }}>
              {options.actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </Animated.View>
    </View>
  );
}

export function useSnackbar(): SnackbarContextValue {
  const value = useContext(SnackbarContext);
  if (!value) throw new Error("useSnackbar must be used inside <SnackbarProvider>");
  return value;
}

const styles = StyleSheet.create({
  overlay: { justifyContent: "flex-end" },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingRight: 8,
    minHeight: 56,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  message: { flex: 1 },
  action: { alignItems: "center", justifyContent: "center" },
});
