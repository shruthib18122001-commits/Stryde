import { Stack } from 'expo-router';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function OnboardingLayout() {
  const theme = useAppTheme();

  return (
    <Stack screenOptions={{ 
      headerShown: false,
      contentStyle: { backgroundColor: theme.background }
    }}>
      <Stack.Screen name="goal" />
      <Stack.Screen name="time" />
      <Stack.Screen name="habits" />
    </Stack>
  );
}
