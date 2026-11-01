import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  type TabTriggerSlotProps,
} from 'expo-router/ui';
import { Pressable, StyleSheet, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Colors, Spacing } from '@/constants/theme';

export default function AppTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs style={styles.container}>
      <TabList style={[styles.tabList, { paddingTop: insets.top + Spacing.two }]}>
        <TabTrigger name="index" href="/" asChild>
          <TabButton>Lifecycle Log</TabButton>
        </TabTrigger>
        <TabTrigger name="explore" href="/explore" asChild>
          <TabButton>Lab Guide</TabButton>
        </TabTrigger>
        <TabTrigger name="about" href="/about" asChild>
          <TabButton>About</TabButton>
        </TabTrigger>
      </TabList>
      <TabSlot style={styles.slot} />
    </Tabs>
  );
}

function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [
        styles.tabButton,
        {
          backgroundColor: isFocused ? colors.backgroundSelected : colors.background,
          borderColor: isFocused ? colors.text : 'transparent',
        },
        pressed && styles.pressed,
      ]}>
      <ThemedText type="smallBold" themeColor={isFocused ? 'text' : 'textSecondary'}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabList: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    paddingBottom: Spacing.two,
    gap: Spacing.one,
  },
  tabButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.two,
    borderBottomWidth: 2,
    borderRadius: Spacing.two,
  },
  pressed: { opacity: 0.72 },
  slot: { flex: 1, minHeight: 0, overflow: 'hidden' },
});
