import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export default function AboutScreen() {
  const theme = useTheme();

  return (
    <SafeAreaView
      edges={['left', 'right', 'bottom']}
      style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}>
        <ThemedText type="subtitle" accessibilityRole="header">
          About Lifecycle Lab
        </ThemedText>
        <ThemedText>
          Lifecycle Lab helps you observe how a mobile app responds as you switch apps, return to
          the foreground, and resize the window. The Lifecycle Log records these observations, and
          the Lab Guide explains how to interpret them on iOS and Android.
        </ThemedText>
        <ThemedText>
          Your log stays on this device until you choose to share it. Lifecycle events describe
          what the app observed; they do not prove why the operating system paused or closed it.
        </ThemedText>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: 800,
    alignSelf: 'center',
    padding: 24,
    paddingBottom: 40,
    gap: 16,
  },
});
