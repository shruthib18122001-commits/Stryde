import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect } from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { AICoachOverlay } from '@/components/AICoachOverlay';
import { ScheduleProvider } from '@/context/ScheduleContext';
import { CoachProvider } from '@/context/CoachContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { CelebrationOverlay } from '@/components/CelebrationOverlay';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { user, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)' || segments[0] === 'login' || segments[0] === 'signup';
    const inOnboarding = segments[0] === 'onboarding';
    
    if (!user && !inAuthGroup && segments[0] !== undefined) {
      // Redirect to welcome screen if not authenticated
      router.replace('/');
    } else if (user) {
      // Onboarding is only needed ONCE after signup (when habits haven't been chosen yet).
      // Returning login users who already have habits go straight to the dashboard.
      const needsOnboarding = !user.habits || user.habits.length === 0;
      
      if (needsOnboarding && !inOnboarding) {
        // User is authenticated but hasn't onboarded, send them to onboarding flow
        router.replace('/onboarding/goal' as any);
      } else if (!needsOnboarding && (inAuthGroup || inOnboarding || segments[0] === undefined)) {
        // Fully authenticated and onboarded, send to tabs
        router.replace('/(tabs)');
      }
    }
  }, [user, isLoading, segments]);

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
            {user && user.habits && user.habits.length > 0 && <AICoachOverlay />}
            <CelebrationOverlay />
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
      <RootLayoutNav />
    </AuthProvider>
  );
}
