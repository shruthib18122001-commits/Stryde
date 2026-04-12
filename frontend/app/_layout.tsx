import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect } from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AICoachOverlay } from '@/components/AICoachOverlay';
import { MorningBriefModal } from '@/components/MorningBriefModal';
import { ScheduleProvider } from '@/context/ScheduleContext';
import { CoachProvider } from '@/context/CoachContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { PlanProvider, usePlan } from '@/context/PlanContext';
export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { user, isLoading } = useAuth();
  const { checkTodaysPlan, modalShownThisSession } = usePlan();
  const segments = useSegments();
  const router = useRouter();

  const isOnboarded = !!(user && user.habits && user.habits.length > 0);

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === 'login' || segments[0] === 'signup';
    const inOnboarding = segments[0] === 'onboarding';
    
    if (!user && !inAuthGroup && segments[0] !== undefined) {
      router.replace('/');
    } else if (user) {
      const needsOnboarding = !user.habits || user.habits.length === 0;
      
      if (needsOnboarding && !inOnboarding) {
        router.replace('/onboarding/goal' as any);
      } else if (!needsOnboarding && (inAuthGroup || inOnboarding || segments[0] === undefined)) {
        router.replace('/(tabs)');
      }
    }
  }, [user, isLoading, segments]);

  // Check if today's plan already exists — if not, the MorningBriefModal will auto-open
  useEffect(() => {
    if (isOnboarded && user?.id && !modalShownThisSession) {
      checkTodaysPlan(user.id);
    }
  }, [isOnboarded, user?.id]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <NotificationProvider>
        <ScheduleProvider>
          <CoachProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="login" options={{ presentation: 'modal' }} />
              <Stack.Screen name="signup" />
              <Stack.Screen name="onboarding" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
            </Stack>
            {isOnboarded && <AICoachOverlay />}
            {isOnboarded && !modalShownThisSession && <MorningBriefModal />}
          </CoachProvider>
        </ScheduleProvider>
      </NotificationProvider>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <PlanProvider>
        <RootLayoutNav />
      </PlanProvider>
    </AuthProvider>
  );
}
