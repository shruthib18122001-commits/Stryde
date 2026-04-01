import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SelectableRow } from '@/components/ui/SelectableRow';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { TopHeader } from '@/components/ui/TopHeader';
import { useAppTheme } from '@/hooks/use-app-theme';

const TIME_OPTIONS = [
  { id: 'morning', title: 'Morning', subtitle: '6AM - 12PM', icon: 'partly-sunny-outline' as const },
  { id: 'afternoon', title: 'Afternoon', subtitle: '12PM - 6PM', icon: 'sunny' as const },
  { id: 'evening', title: 'Evening', subtitle: '6PM - 10PM', icon: 'moon-outline' as const },
  { id: 'night', title: 'Night', subtitle: '10PM - 2AM', icon: 'moon' as const },
];

export default function TimeScreen() {
  const router = useRouter();
  const { goal } = useLocalSearchParams(); // Retrieve goal from step 1
  const theme = useAppTheme();

  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);

  const toggleSelect = (id: string) => {
    if (selectedTimes.includes(id)) {
      setSelectedTimes(selectedTimes.filter(t => t !== id));
    } else {
      setSelectedTimes([...selectedTimes, id]);
    }
  };

  const handleContinue = () => {
    if (selectedTimes.length === 0) return;
    router.push({ 
      pathname: '/onboarding/habits', 
      params: { goal: goal as string, times: JSON.stringify(selectedTimes) } 
    });
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <TopHeader />
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.topBar}>
          <ProgressBar currentStep={2} totalSteps={3} />
        </View>

        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.primary }]}>When are you most productive?</Text>
          <Text style={[styles.subtitle, { color: theme.icon }]}>Select all times that work for you.</Text>
        </View>

        <View style={styles.list}>
          {TIME_OPTIONS.map((option, index) => (
            <SelectableRow
              key={option.id}
              iconName={option.icon}
              title={option.title}
              subtitle={option.subtitle}
              selected={selectedTimes.includes(option.id)}
              baseColor={theme.palette[index % theme.palette.length]}
              onSelect={() => toggleSelect(option.id)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Continue"
          showArrow
          onPress={handleContinue}
          disabled={selectedTimes.length === 0}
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
    marginBottom: 16,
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
