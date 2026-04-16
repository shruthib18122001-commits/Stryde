import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { useSchedule } from '@/context/ScheduleContext';
import { useAppTheme } from '@/hooks/use-app-theme';
import { LinearGradient } from 'expo-linear-gradient';
import { ProfileTabButton } from '@/components/ui/ProfileTabButton';
import { BASELINE_HABIT_XP, getCurrentLevel, computeStreak } from '@/utils/progress';
import { useSchedule, Task } from '@/context/ScheduleContext';
import { useAppTheme } from '@/hooks/use-app-theme';
import { LinearGradient } from 'expo-linear-gradient';
import { ProfileTabButton } from '@/components/ui/ProfileTabButton';
import { getCurrentLevel, computeStreak } from '@/utils/progress';
import { formatTimeSlot } from '@/utils/time';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
}

// Helper to parse "9:00 AM – 10:30 AM" or "9:00 AM" into sortable minutes
function parseTimeToMinutes(timeSlotInput?: any): number {
  const timeStr = formatTimeSlot(timeSlotInput);
  if (timeStr === 'Anytime' || timeStr === 'Scheduled') return 9999; 
  
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return 9999;
  
  let hours = parseInt(match[1]);
  const minutes = parseInt(match[2]);
  const ampm = match[3].toUpperCase();
  
  if (ampm === 'PM' && hours < 12) hours += 12;
  if (ampm === 'AM' && hours === 12) hours = 0;
  
  return hours * 60 + minutes;
}

const HABIT_META: Record<string, { icon: keyof typeof Ionicons.glyphMap; label: string; duration: string; maxDots: number }> = {
  reading:    { icon: 'book-outline',          label: 'Read for 20 mins',       duration: '20 mins', maxDots: 3 },
  exercise:   { icon: 'barbell-outline',        label: 'Complete a workout',     duration: '45 mins', maxDots: 2 },
  meditation: { icon: 'leaf-outline',           label: 'Morning meditation',     duration: '5 mins',  maxDots: 1 },
  coding:     { icon: 'hardware-chip-outline',  label: 'Code something new',     duration: '60 mins', maxDots: 4 },
  creative:   { icon: 'color-palette-outline',  label: 'Creative practice',      duration: '30 mins', maxDots: 3 },
  social:     { icon: 'people-outline',         label: 'Connect with someone',   duration: '20 mins', maxDots: 1 },
};

export default function HomeScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();
  const {
    tasks: scheduleTasks,
    habitCompletion,
    toggleHabit,
    toggleTask: toggleScheduleTask,
  } = useSchedule();

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const habits = user?.habits ?? [];
  const completedCount = habits.filter((id) => habitCompletion[id]).length;
  const completedScheduleCount = scheduleTasks.filter(t => t.completed).length;
  
  // Categorize and Sort Tasks
  const sortedTasks = [...scheduleTasks].sort((a, b) => 
    parseTimeToMinutes(a.timeSlot) - parseTimeToMinutes(b.timeSlot)
  );

  const baselinesFromPlan = sortedTasks.filter(t => t.category === 'habit');
  
  // Fallback: If no AI-scheduled habits exist, show static habits from user profile
  const baselines = baselinesFromPlan.length > 0 
    ? baselinesFromPlan 
    : (user?.habits || []).map((hId: string) => {
        const meta = HABIT_META[hId];
        return {
          id: `static_${hId}`,
          text: meta?.label || hId,
          category: 'habit',
          type: 'non-negotiable',
          timeSlot: 'Anytime',
          completed: !!completed[hId],
          xp: 150
        } as Task;
      });

  const nonNegotiables = sortedTasks.filter(t => 
    (t.category === 'task' || t.category === undefined) && t.type === 'non-negotiable'
  );
  const bonusQuests = sortedTasks.filter(t => 
    (t.category === 'task' || t.category === undefined) && t.type === 'bonus'
  );

  const displayTasks = [...baselines, ...nonNegotiables, ...bonusQuests];
  const totalItems = displayTasks.length;
  const totalCompleted = displayTasks.filter(t => t.completed).length;
  const allComplete = totalItems > 0 && totalCompleted === totalItems;

  const totalPossibleXp = (habits.length * BASELINE_HABIT_XP) + scheduleTasks.reduce((acc, t) => acc + t.xp, 0);
  const currentXp = (completedCount * BASELINE_HABIT_XP) + scheduleTasks.filter(t => t.completed).reduce((acc, t) => acc + t.xp, 0);
  const totalPossibleXp = displayTasks.reduce((acc, t) => acc + (t.xp || 0), 0);
  const currentXp = displayTasks.filter(t => t.completed).reduce((acc, t) => acc + (t.xp || 0), 0);

  const bgImageSource = user?.gender === 'male'
    ? require('@/assets/images/header-bg-blue.png')
    : require('@/assets/images/header-bg.png');

  const currentLevel = getCurrentLevel(user?.xp ?? 0);
  const streak = user?.streak ?? computeStreak(user?.xp ?? currentXp);

  const avatarSource = user?.gender === 'male' 
    ? require('@/assets/images/avatar-male.png') 
    : require('@/assets/images/avatar-female.png');

  // Dots rendering for Quest cards
  const renderDots = (maxDots: number) => {
    return (
      <View style={{ flexDirection: 'row', gap: 4, marginLeft: 16 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <View 
            key={i} 
            style={[
              st.dot, 
              { backgroundColor: i < maxDots ? '#FDE047' : 'rgba(255,255,255,0.2)' }
            ]} 
          />
        ))}
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0F0D' }}>
      <ImageBackground source={bgImageSource} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(20,30,22,0.2)', 'rgba(15,25,18,0.65)', 'rgba(10,20,15,0.92)']}
        style={StyleSheet.absoluteFillObject}
      />
      {/* Sparkles & Glow */}
      <View style={[StyleSheet.absoluteFillObject, { overflow: 'hidden' }]} pointerEvents="none">
        <View style={{ position: 'absolute', top: 120, left: '50%', marginLeft: -100, width: 200, height: 200, borderRadius: 100, backgroundColor: '#FDE047', opacity: 0.15 }} />
        <Text style={{ position: 'absolute', top: 220, left: '15%', fontSize: 18, opacity: 0.6, color: '#FDE047' }}>✨</Text>
        <Text style={{ position: 'absolute', top: 110, right: '20%', fontSize: 16, opacity: 0.4, color: '#FDE047' }}>✨</Text>
        <Text style={{ position: 'absolute', top: 350, right: '8%', fontSize: 20, opacity: 0.8, color: '#FDE047' }}>✨</Text>
        <Text style={{ position: 'absolute', top: 460, left: '5%', fontSize: 14, opacity: 0.5, color: '#FDE047' }}>✨</Text>
        <View style={{ position: 'absolute', top: 180, right: '12%', width: 2, height: 2, borderRadius: 1, backgroundColor: '#FFF', opacity: 0.8 }} />
        <View style={{ position: 'absolute', top: 310, left: '25%', width: 3, height: 3, borderRadius: 1.5, backgroundColor: '#FEF08A', opacity: 0.9 }} />
      </View>
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} bounces={true}>

          {/* ── Greeting Top Left + Profile ── */}
          <View style={st.topLine}>
            <View style={{ flex: 1 }}>
              <Text style={st.greeting}>
                {getGreeting()}, {firstName}
              </Text>
              <Text style={st.date}>{getFormattedDate()}</Text>
            </View>
            <ProfileTabButton />
          </View>

          {/* ── Centered Hero Avatar ── */}
          <View style={st.heroCenterBlock}>
            <View style={st.avatarWrapper}>
              {/* Golden Ring */}
              <View style={st.avatarRing}>
                <Image source={avatarSource} style={st.avatarImg} />
              </View>
              {/* Level Badge Overlapping */}
              <View style={st.heroBadgeFloat}>
                <LinearGradient
                  colors={['#D97706', '#B45309']}
                  style={st.heroBadgeGradient}
                >
                  <Text style={st.heroBadgeText}>{`LV ${currentLevel.id}`}</Text>
                </LinearGradient>
              </View>
            </View>
            <Text style={st.heroName}>{firstName}</Text>
          </View>

          {/* ── Daily Energy HUD Glass Card ── */}
          <View style={st.hudWrapper}>
            <View style={st.glassCard}>
              <View style={st.energyRowTop}>
                {/* 2x2 Layout: Icon on left, Title/Stats and Badge/Streak on right */}
                <View style={st.energyLightningBox}>
                  <Text style={st.energyIcon}>⚡️</Text>
                </View>

                <View style={{ flex: 1, marginLeft: 16 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={st.energyTitle}>Daily Energy</Text>
                    <LinearGradient
                      colors={['#22C55E', '#16A34A']}
                      style={st.microBadge}
                    >
                      <Text style={st.microBadgeText}>{`LV ${currentLevel.id}`}</Text>
                    </LinearGradient>
                  </View>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <Text style={st.energyStats}>
                      {currentXp} / {totalPossibleXp} XP
                    </Text>
                    <Text style={st.streakText}>🔥 {streak}-Day Streak</Text>
                  </View>
                </View>
              </View>

              {/* Glowing Progress Track */}
              <View style={st.barTrackBg}>
                <LinearGradient
                  colors={['#FDE047', '#EAB308']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[st.barTrackFill, { 
                    width: `${totalItems ? (totalCompleted / totalItems) * 100 : 0}%` 
                  }]}
                />
              </View>

              <Text style={st.earnedText}>
                <Text style={{ color: '#FCD34D', fontWeight: '900' }}>+{currentXp} XP </Text>
                <Text style={{ color: '#FFF' }}>today</Text>
              </Text>
            </View>
          </View>

          {/* ── Active Quests ── */}
          <View style={st.questsWrapper}>
            
            {/* 1. Baselines (Habits) */}
            {baselines.length > 0 && (
              <View style={{ marginBottom: 24 }}>
                <Text style={st.sectionTitle}>Baseline Habits</Text>
                {baselines.map((task) => (
                  <TouchableOpacity
                    key={task.id}
                    activeOpacity={0.8}
                    onPress={() => toggleScheduleTask(task.id)}
                    style={[st.questRow, { opacity: task.completed ? 0.6 : 1, borderColor: task.completed ? 'transparent' : theme.primary + '40' }]}
                  >
                    <LinearGradient colors={['#3F523C', '#2A3628']} style={st.questIconBox}>
                      <Ionicons name="leaf-outline" size={22} color="#86EFAC" />
                    </LinearGradient>
                    <View style={st.questTextGroup}>
                      <Text style={[st.questLabel, { textDecorationLine: task.completed ? 'line-through' : 'none' }]}>
                        {task.text}
                      </Text>
                      <View style={st.questMetaRow}>
                        <Ionicons name="time-outline" size={12} color="rgba(255,255,255,0.5)" />
                        <Text style={st.questDuration}>{formatTimeSlot(task.timeSlot)}</Text>
                      </View>
                    </View>
                    <View style={st.actionGroup}>
                      <Text style={st.questRewardText}>+{task.xp} XP</Text>
                      <LinearGradient
                        colors={task.completed ? ['#374151', '#1F2937'] : ['#65A30D', '#4D7C0F']}
                        style={st.chevronPill}
                      >
                        <Ionicons name="checkmark-circle-outline" size={16} color={task.completed ? theme.primary : "#D9F99D"} />
                      </LinearGradient>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* ── Baseline Habits ── */}
            <Text style={st.sectionTitle}>Baseline Habits</Text>
            {habits.length === 0 ? (
              <View style={[st.glassCard, { alignItems: 'center', padding: 32, marginBottom: 20 }]}>
                <Ionicons name="compass-outline" size={48} color="rgba(255,255,255,0.3)" />
                <Text style={[st.sectionTitle, { marginTop: 16, fontSize: 18 }]}>No Habits</Text>
                <Text style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', marginTop: 8 }}>
                  You have not equipped any baseline habits yet.
                </Text>
              </View>
            ) : (
              habits.map((habitId) => {
                const meta = HABIT_META[habitId];
                if (!meta) return null;
                const done = !!habitCompletion[habitId];

                return (
            {/* 2. Non-Negotiable Tasks */}
            {nonNegotiables.length > 0 && (
              <View style={{ marginBottom: 24 }}>
                <Text style={st.sectionTitle}>Non-Negotiables</Text>
                {nonNegotiables.map((task) => (
                  <TouchableOpacity
                    key={task.id}
                    activeOpacity={0.8}
                    onPress={() => toggleHabit(habitId)}
                    style={[st.questRow, { opacity: done ? 0.6 : 1 }]}
                    onPress={() => toggleScheduleTask(task.id)}
                    style={[st.questRow, { opacity: task.completed ? 0.6 : 1, borderColor: task.completed ? 'transparent' : theme.primary + '40' }]}
                  >
                    <LinearGradient colors={['#4B3F2F', '#332A1E']} style={st.questIconBox}>
                      <Ionicons name="star" size={22} color="#FDE047" />
                    </LinearGradient>
                    <View style={st.questTextGroup}>
                      <Text style={[st.questLabel, { textDecorationLine: task.completed ? 'line-through' : 'none' }]}>
                        ⭐ {task.text}
                      </Text>
                      <View style={st.questMetaRow}>
                        <Ionicons name="time-outline" size={12} color="rgba(255,255,255,0.5)" />
                        <Text style={st.questDuration}>{formatTimeSlot(task.timeSlot)}</Text>
                        <Text style={[st.priorityTag, { color: theme.primary, marginLeft: 8 }]}>{task.priority}</Text>
                      </View>
                    </View>
                    <View style={st.actionGroup}>
                      <Text style={st.questRewardText}>+{BASELINE_HABIT_XP} XP</Text>
                      <Text style={st.questRewardText}>+{task.xp} XP</Text>
                      <LinearGradient
                        colors={task.completed ? ['#374151', '#1F2937'] : ['#65A30D', '#4D7C0F']}
                        style={st.chevronPill}
                      >
                        <Ionicons name="checkmark-circle-outline" size={16} color={task.completed ? theme.primary : "#D9F99D"} />
                      </LinearGradient>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* 3. Bonus Quests */}
            {bonusQuests.length > 0 && (
              <View style={{ marginBottom: 24 }}>
                <Text style={st.sectionTitle}>Bonus Quests</Text>
                {bonusQuests.map((task) => (
                  <TouchableOpacity
                    key={task.id}
                    activeOpacity={0.8}
                    onPress={() => toggleScheduleTask(task.id)}
                    style={[st.questRow, { opacity: task.completed ? 0.6 : 1 }]}
                  >
                    <LinearGradient colors={['#3B4252', '#2E3440']} style={st.questIconBox}>
                      <Ionicons name="gift-outline" size={22} color="#A3BE8C" />
                    </LinearGradient>
                    <View style={st.questTextGroup}>
                      <Text style={[st.questLabel, { textDecorationLine: task.completed ? 'line-through' : 'none' }]}>
                        {task.text}
                      </Text>
                      <View style={st.questMetaRow}>
                        <Ionicons name="time-outline" size={12} color="rgba(255,255,255,0.5)" />
                        <Text style={st.questDuration}>{formatTimeSlot(task.timeSlot)}</Text>
                      </View>
                    </View>
                    <View style={st.actionGroup}>
                      <Text style={st.questRewardText}>+{task.xp} XP</Text>
                      <LinearGradient
                        colors={task.completed ? ['#374151', '#1F2937'] : ['#5E81AC', '#4C566A']}
                        style={st.chevronPill}
                      >
                        <Ionicons name="star-outline" size={16} color={task.completed ? "rgba(255,255,255,0.4)" : "#88C0D0"} />
                      </LinearGradient>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {allComplete && (
              <View style={[st.glassCard, { marginTop: 8, alignItems: 'center', borderColor: '#FDE047', backgroundColor: 'rgba(100, 70, 0, 0.4)' }]}>
                <Text style={{ fontSize: 36, marginBottom: 12 }}>🏆</Text>
                <Text style={{ color: '#FDE047', fontSize: 20, fontWeight: '900', letterSpacing: 0.5, marginBottom: 6 }}>Quest Master!</Text>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: '600' }}>Hurray, you are set for the day!</Text>
              </View>
            )}

            <View style={{ height: 80 }} />
          </View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const st = StyleSheet.create({
  // Top Line Log
  topLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: -0.5,
  },
  date: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },

  // Centered Hero
  heroCenterBlock: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  avatarWrapper: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarRing: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 2,
    borderColor: '#FDE047',
    overflow: 'hidden',
    shadowColor: '#FDE047', shadowOpacity: 0.5, shadowRadius: 10, shadowOffset: { width: 0, height: 0 },
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  heroBadgeFloat: {
    position: 'absolute',
    bottom: -8,
  },
  heroBadgeGradient: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#FDE047',
    backgroundColor: '#000',
  },
  heroBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  heroName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    letterSpacing: 0.5,
  },

  // Glassmorphic Base
  glassCard: {
    backgroundColor: 'rgba(15, 22, 18, 0.55)', // Deep dark glassy look
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 16,
  },

  // Daily Energy HUD
  hudWrapper: {
    paddingHorizontal: 20,
  },
  energyRowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  energyLightningBox: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FDE047', shadowOpacity: 0.6, shadowRadius: 8, shadowOffset: {width: 0, height: 0},
  },
  energyIcon: {
    fontSize: 34,
    textShadowColor: 'rgba(253, 224, 71, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  energyTitle: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  energyStats: {
    color: '#E5E7EB',
    fontSize: 13,
    fontWeight: '700',
  },
  microBadge: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
  },
  microBadgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  streakText: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '600',
  },
  barTrackBg: {
    height: 10,
    backgroundColor: '#1B211C',
    borderRadius: 5,
    overflow: 'hidden',
  },
  barTrackFill: {
    height: '100%',
    borderRadius: 5,
  },
  earnedText: {
    textAlign: 'center',
    fontSize: 13,
    marginTop: 16,
  },

  // Quests
  questsWrapper: {
    paddingHorizontal: 20,
    marginTop: 32,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  questRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(15, 22, 18, 0.5)', // Match dark glassy look
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 18,
    marginBottom: 12,
  },
  questIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#4A5B45',
  },
  questTextGroup: {
    flex: 1,
  },
  questLabel: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  questMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  questDuration: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  priorityTag: {
    fontSize: 11,
    fontWeight: '900',
    marginRight: 6,
    letterSpacing: 0.5,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  questRewardText: {
    color: '#84CC16',
    fontSize: 13,
    fontWeight: '900',
    marginRight: 10,
  },
  chevronPill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#4ADE80',
    shadowColor: '#84CC16', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 5,
  },
});
