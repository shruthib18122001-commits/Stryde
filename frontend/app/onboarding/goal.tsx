import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SelectableRow } from '@/components/ui/SelectableRow';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { TopHeader } from '@/components/ui/TopHeader';
import { useAppTheme } from '@/hooks/use-app-theme';

const GOAL_OPTIONS = [
  { id: 'consistency', title: 'Build consistency', subtitle: 'Start small, show up daily', icon: 'trending-up' as const },
  { id: 'focus', title: 'Laser focus', subtitle: 'Deep work without distractions', icon: 'flash' as const },
  { id: 'organization', title: 'Organize my schedule', subtitle: 'Structure your chaotic days', icon: 'calendar' as const },
  { id: 'habits', title: 'Break bad habits', subtitle: 'Replace old routines with new ones', icon: 'sync' as const },
];

export default function GoalScreen() {
  const router = useRouter();
  const theme = useAppTheme();

  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  const handleContinue = () => {
    if (!selectedGoal) return;
    // We can pass this along in params or globally store it, 
    // but for simplicity we'll push it globally into a temp state or pass via params
    router.push({ pathname: '/onboarding/time', params: { goal: selectedGoal } });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <TopHeader />
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.topBar}>
          <ProgressBar currentStep={1} totalSteps={3} />
        </View>

        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.primary }]}>What brings you to Baseline?</Text>
          <Text style={[styles.subtitle, { color: theme.icon }]}>We'll personalize your experience based on your primary goal.</Text>
        </View>

        <View style={styles.list}>
          {GOAL_OPTIONS.map((option, index) => (
            <SelectableRow
              key={option.id}
              iconName={option.icon}
              title={option.title}
              subtitle={option.subtitle}
              selected={selectedGoal === option.id}
              baseColor={theme.palette[index % theme.palette.length]}
              onSelect={() => setSelectedGoal(option.id)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Continue"
          showArrow
          onPress={handleContinue}
          disabled={!selectedGoal}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  topBar: {
    paddingTop: 16,
    marginBottom: 16, // Reduced margin since TopHeader adds height
    alignItems: 'center',
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  list: {
    flex: 1,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 16,
  },
});
