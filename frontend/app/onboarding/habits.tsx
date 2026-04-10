import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { HabitCard } from "@/components/ui/HabitCard";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { TopHeader } from "@/components/ui/TopHeader";
import { Toast } from "@/components/ui/Toast";
import { useAppTheme } from "@/hooks/use-app-theme";
import { useAuth } from "@/context/AuthContext";

const HABIT_OPTIONS = [
  {
    id: "reading",
    title: "Reading",
    subtitle: "Daily learning habit",
    icon: "book-outline" as const,
    tag: "baseline" as const,
  },
  {
    id: "exercise",
    title: "Exercise",
    subtitle: "Physical wellness",
    icon: "barbell-outline" as const,
    tag: "baseline" as const,
  },
  {
    id: "meditation",
    title: "Meditation",
    subtitle: "Mental clarity",
    icon: "cloud-outline" as const,
    tag: "baseline" as const,
  },
  {
    id: "coding",
    title: "Coding",
    subtitle: "Skill building",
    icon: "code-slash-outline" as const,
    tag: "bonus" as const,
  },
  {
    id: "creative",
    title: "Creative Work",
    subtitle: "Artistic practice",
    icon: "color-palette-outline" as const,
    tag: "bonus" as const,
  },
  {
    id: "social",
    title: "Social Time",
    subtitle: "Connection & community",
    icon: "people-outline" as const,
    tag: "bonus" as const,
  },
];

const normalizeTimesParam = (value: unknown): string[] => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string");
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is string => typeof item === "string",
        );
      }

      if (typeof parsed === "string") {
        return [parsed];
      }

      return [value];
    } catch {
      return [value];
    }
  }

  return [];
};

export default function HabitsScreen() {
  const router = useRouter();
  const { goal, times } = useLocalSearchParams();
  const theme = useAppTheme();
  const { saveOnboarding, isLoading } = useAuth();

  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("error");

  console.log(
    "🔍 Received params - goal:",
    goal,
    "times:",
    times,
    "times type:",
    typeof times,
  );

  const showToast = (message: string, type: "success" | "error" = "error") => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const toggleSelect = (id: string) => {
    if (selectedHabits.includes(id)) {
      setSelectedHabits((prev) => prev.filter((h) => h !== id));
    } else {
      setSelectedHabits((prev) => [...prev, id]);
    }
  };

  const handleComplete = async () => {
    if (selectedHabits.length === 0) {
      showToast("Please select at least one habit.");
      return;
    }

    try {
      console.log("🔍 Processing times:", times);

      const parsedTimes = normalizeTimesParam(times);

      console.log("✅ Final parsedTimes:", parsedTimes);

      await saveOnboarding({
        goal: typeof goal === "string" ? goal : "",
        productive_times: parsedTimes,
        habits: selectedHabits,
      });

      showToast("Profile built successfully!", "success");
    } catch (e: any) {
      console.error("❌ Onboarding error:", e);
      showToast(e?.message || "Failed to finish onboarding.");
    }
  };

  console.log("HabitsScreen mounted");

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <TopHeader />
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        <View style={styles.topBar}>
          <ProgressBar currentStep={3} totalSteps={3} />
        </View>

        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.primary }]}>
            Choose your habits
          </Text>
          <Text style={[styles.subtitle, { color: theme.icon }]}>
            Select baseline habits (daily) and bonus goals.
          </Text>
        </View>

        <View style={styles.grid}>
          {HABIT_OPTIONS.map((option, index) => (
            <HabitCard
              key={option.id}
              iconName={option.icon}
              title={option.title}
              subtitle={option.subtitle}
              tag={option.tag}
              selected={selectedHabits.includes(option.id)}
              baseColor={theme.palette[index % theme.palette.length]}
              onSelect={() => toggleSelect(option.id)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title={isLoading ? "Building Profile..." : "Start Building Baseline"}
          showArrow={!isLoading}
          onPress={handleComplete}
          disabled={isLoading || selectedHabits.length === 0}
        />
      </View>

      <Toast
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onClose={() => setToastVisible(false)}
      />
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
    alignItems: "center",
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 16,
  },
});
