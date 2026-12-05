import { DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { configureNotifications } from '@/lib/notifications';
import { refreshStickyNoteWidgets } from '@/lib/widget-refresh';
import { useNoteStore } from '@/store/noteStore';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  useEffect(() => {
    void configureNotifications();
  }, []);

  useEffect(() => {
    if (useNoteStore.persist.hasHydrated()) {
      void refreshStickyNoteWidgets();
      return;
    }

    return useNoteStore.persist.onFinishHydration(() => {
      void refreshStickyNoteWidgets();
    });
  }, []);

  return (
    <ThemeProvider value={DefaultTheme}>
      <AnimatedSplashOverlay />
      <AppTabs />
    </ThemeProvider>
  );
}
