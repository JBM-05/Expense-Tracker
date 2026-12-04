import { useState } from "react";
import { View } from "react-native";

import { Banner } from "@/components/ui/banner";
import { SectionLabel } from "@/components/ui/rows";
import { Screen } from "@/components/ui/screen";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Text } from "@/components/ui/text";
import { api, USE_MOCK_API } from "@/lib/api/base-api";
import { getScenario, setScenario, type DataScenario, type NetworkScenario, type ReceiptScenario } from "@/lib/dev/scenario";
import { useAppDispatch } from "@/store/hooks";
import { connectivityChanged } from "@/store/lifecycle-actions";
import { setAppearanceOverride, useAppearanceOverride } from "@/theme/appearance";
import { useTheme } from "@/theme/use-theme";

const DATA_OPTIONS = [
  { value: "normal", label: "Normal" },
  { value: "warning", label: "80%" },
  { value: "over", label: "Over" },
  { value: "empty", label: "Empty" },
] as const satisfies readonly { value: DataScenario; label: string }[];

const NETWORK_OPTIONS = [
  { value: "online", label: "Online" },
  { value: "error", label: "Error" },
  { value: "offline", label: "Offline" },
] as const satisfies readonly { value: NetworkScenario; label: string }[];

const RECEIPT_OPTIONS = [
  { value: "attached", label: "Photo taken" },
  { value: "denied", label: "Camera denied" },
] as const satisfies readonly { value: ReceiptScenario; label: string }[];

const THEME_OPTIONS = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
] as const;

/**
 * Development-only switches for the states drawn in Figma (F1 80% used, F2 over
 * budget, C6 empty, F4 network error, offline, B4 camera denied, F5/F6 dark mode),
 * so each can be checked on a device without editing data. Never shown in release builds.
 */
export function DevScreen() {
  const dispatch = useAppDispatch();
  const { spacing } = useTheme();
  const [scenario, setLocal] = useState(getScenario);
  const appearance = useAppearanceOverride();

  const change = (next: Partial<typeof scenario>) => {
    setScenario(next);
    setLocal(getScenario());
    if (next.network) dispatch(connectivityChanged(next.network !== "offline"));
    // Refetch everything so every screen shows the new state at once.
    dispatch(api.util.invalidateTags(["Me", "Expense", "Budget", "Report"]));
  };

  return (
    <Screen contentStyle={{ paddingHorizontal: spacing.xl }}>
      {USE_MOCK_API ? null : (
        <Banner tone="warning" title="Mock API is off" message="Data and network scenarios only apply when EXPO_PUBLIC_API_MOCK=1." />
      )}
      <View style={{ gap: spacing.sm }}>
        <SectionLabel>Budget data</SectionLabel>
        <SegmentedControl label="Budget data" options={DATA_OPTIONS} value={scenario.data} onChange={(data) => change({ data })} />
        <Text variant="footnote" color="textMuted">
          Changing the data starts again from the seed, so expenses you added are dropped.
        </Text>
      </View>
      <View style={{ gap: spacing.sm }}>
        <SectionLabel>Network</SectionLabel>
        <SegmentedControl label="Network" options={NETWORK_OPTIONS} value={scenario.network} onChange={(network) => change({ network })} />
      </View>
      <View style={{ gap: spacing.sm }}>
        <SectionLabel>Receipt photo</SectionLabel>
        <SegmentedControl label="Receipt photo" options={RECEIPT_OPTIONS} value={scenario.receipt} onChange={(receipt) => change({ receipt })} />
      </View>
      <View style={{ gap: spacing.sm }}>
        <SectionLabel>Appearance</SectionLabel>
        <SegmentedControl
          label="Appearance"
          options={THEME_OPTIONS}
          value={appearance ?? "system"}
          onChange={(value) => setAppearanceOverride(value === "system" ? null : value)}
        />
      </View>
    </Screen>
  );
}

