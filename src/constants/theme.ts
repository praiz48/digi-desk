/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  surface: '#f9f9ff',
  surfaceDim: '#d6dae7',
  surfaceBright: '#f9f9ff',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerLow: '#f0f3ff',
  surfaceContainer: '#e9eefb',
  surfaceContainerHigh: '#e4e8f6',
  surfaceContainerHighest: '#dee2f0',
  onSurface: '#171c25',
  onSurfaceVariant: '#444653',
  inverseSurface: '#2b303b',
  inverseOnSurface: '#ecf0fe',
  outline: '#747685',
  outlineVariant: '#c4c5d5',
  surfaceTint: '#3055c5',
  primary: '#2d53c3',
  onPrimary: '#ffffff',
  primaryContainer: '#4a6ddd',
  onPrimaryContainer: '#fffbff',
  inversePrimary: '#b6c4ff',
  secondary: '#6d5d26',
  onSecondary: '#ffffff',
  secondaryContainer: '#f5de9a',
  onSecondaryContainer: '#72612a',
  tertiary: '#47624c',
  onTertiary: '#ffffff',
  tertiaryContainer: '#5f7b63',
  onTertiaryContainer: '#f6fff3',
  error: '#ba1a1a',
  onError: '#ffffff',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',
  primaryFixed: '#dce1ff',
  primaryFixedDim: '#b6c4ff',
  onPrimaryFixed: '#00164f',
  onPrimaryFixedVariant: '#093bad',
  secondaryFixed: '#f8e19d',
  secondaryFixedDim: '#dbc583',
  onSecondaryFixed: '#231b00',
  onSecondaryFixedVariant: '#544510',
  tertiaryFixed: '#cbeace',
  tertiaryFixedDim: '#b0ceb2',
  onTertiaryFixed: '#06200f',
  onTertiaryFixedVariant: '#324d38',
  background: '#f9f9ff',
  onBackground: '#171c25',
  surfaceVariant: '#dee2f0',
} as const;

export type ThemeColor = keyof typeof Colors;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

