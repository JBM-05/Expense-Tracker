import { describe, expect, it, jest } from '@jest/globals';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import type { ReactNode } from 'react';

jest.mock('react-native-safe-area-context', () => {
  const ReactNative = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    SafeAreaView: ReactNative.View,
    SafeAreaProvider: ({ children }: { children: ReactNode }) => children,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

describe('top route navigation', () => {
  it('opens all three routes and exposes the selected tab accessibly', async () => {
    const router = renderRouter('./src/app', {
      initialUrl: '/',
    });

    expect(screen.getByRole('header', { name: 'Lifecycle Log' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Lifecycle Log' }).props.accessibilityState).toEqual({
      selected: true,
    });

    await fireEvent.press(screen.getByRole('tab', { name: 'Lab Guide' }));
    expect(await screen.findByRole('header', { name: 'Lab Guide' })).toBeTruthy();
    expect(router.getPathname()).toBe('/explore');
    expect(screen.getByRole('tab', { name: 'Lab Guide' }).props.accessibilityState).toEqual({
      selected: true,
    });

    await fireEvent.press(screen.getByRole('tab', { name: 'About' }));
    expect(await screen.findByRole('header', { name: 'About Lifecycle Lab' })).toBeTruthy();
    expect(router.getPathname()).toBe('/about');
    expect(screen.getByRole('tab', { name: 'About' }).props.accessibilityState).toEqual({
      selected: true,
    });

    await fireEvent.press(screen.getByRole('tab', { name: 'Lifecycle Log' }));
    expect(await screen.findByRole('header', { name: 'Lifecycle Log' })).toBeTruthy();
    expect(router.getPathname()).toBe('/');
  });
});
