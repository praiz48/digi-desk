import { DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import { configureNotifications } from '@/lib/notifications';
import { syncTaskReminders } from '@/lib/reminder-sync';
import { refreshStickyNoteWidgets } from '@/lib/widget-refresh';
import { useNoteStore } from '@/store/noteStore';
import { useTaskStore } from '@/store/taskStore';

SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  useEffect(() => {
    void configureNotifications();
  }, []);

  useEffect(() => {
    if (useTaskStore.persist.hasHydrated()) {
      void syncTaskReminders();
      return;
    }

    return useTaskStore.persist.onFinishHydration(() => {
      void syncTaskReminders();
    });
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
