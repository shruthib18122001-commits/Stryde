import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

const LEVELS = [
  { id: 1, name: 'Foundation',     xpRequired: 0,    xpToNext: 500  },
  { id: 2, name: 'Focus Warrior',  xpRequired: 500,  xpToNext: 1000 },
  { id: 3, name: 'Focus Master',   xpRequired: 1500, xpToNext: 1500 },
  { id: 4, name: 'Elite Performer', xpRequired: 3000, xpToNext: 2000 },
];

function getLevelInfo(xp: number) {
  let lvl = LEVELS[0];
  for (const l of LEVELS) { if (xp >= l.xpRequired) lvl = l; else break; }
  const progress = lvl.xpToNext ? (xp - lvl.xpRequired) / lvl.xpToNext : 1;
  const remaining = lvl.xpToNext ? (lvl.xpRequired + lvl.xpToNext) - xp : 0;
  return { ...lvl, progress: Math.min(progress, 1), remaining, totalForLevel: lvl.xpToNext ?? 0, xpInLevel: xp - lvl.xpRequired };
}

const HABIT_META: Record<string, { icon: keyof typeof Ionicons.glyphMap; label: string; duration: string }> = {
  reading:    { icon: 'book-outline',          label: 'Read for 30 minutes',    duration: '30 mins' },
  exercise:   { icon: 'barbell-outline',        label: 'Complete a workout',     duration: '45 mins' },
  meditation: { icon: 'leaf-outline',           label: 'Morning meditation',     duration: '5 mins'  },
  coding:     { icon: 'code-slash-outline',     label: 'Code something new',     duration: '60 mins' },
  creative:   { icon: 'color-palette-outline',  label: 'Creative practice',      duration: '30 mins' },
  social:     { icon: 'people-outline',         label: 'Connect with someone',   duration: '20 mins' },
};

const AMBER = '#9B6B00';
const AMBER_BG = '#E8B84C';
const AMBER_DARK = '#C68B2C';

const shadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
  android: { elevation: 3 },
  web: { boxShadow: '0 2px 12px rgba(0,0,0,0.08)' } as any,
});

export default function HomeScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const habits = user?.habits ?? [];
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const toggle = (id: string) => setCompleted(prev => ({ ...prev, [id]: !prev[id] }));

  // Placeholder data — will be wired to backend later
  const streak = 0;
  const userXP = 0;
  const level = getLevelInfo(userXP);
  const completedCount = Object.values(completed).filter(Boolean).length;

  const nextLevel = LEVELS.find(l => l.xpRequired > userXP);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>

        {/* ── Hero Header with nature background ── */}
        <ImageBackground
          source={
            user?.gender === 'male'
              ? require('@/assets/images/header-bg-blue.png')
              : require('@/assets/images/header-bg.png')
          }
          resizeMode="cover"
          style={st.heroBg}
          imageStyle={st.heroBgImage}
        >
          <Text style={[st.greeting, { color: theme.text }]}>
            {getGreeting()}, {firstName}
          </Text>
          <Text style={[st.date, { color: theme.icon }]}>{getFormattedDate()}</Text>
          <Text style={[st.levelTitle, { color: theme.icon }]}>— {level.name}</Text>

          {/* ── Badge pills — centered, full-width ── */}
          <View style={st.badgeRow}>
            <View style={[st.pill, { backgroundColor: AMBER_BG, flex: 1 }]}>
              <Text style={{ fontSize: 16 }}>🔥</Text>
              <Text style={[st.pillText, { color: '#FFF' }]}>{streak} day streak</Text>
            </View>
            <View style={[st.pill, { backgroundColor: theme.primary + '35', flex: 1 }]}>
              <Ionicons name="shield-outline" size={16} color={theme.primary} />
              <View>
                <Text style={[st.pillSmall, { color: theme.primary }]}>LEVEL {level.id}</Text>
                <Text style={[st.pillText, { color: theme.primary }]}>{level.name}</Text>
              </View>
            </View>
          </View>
        </ImageBackground>

        {/* ── XP Progress ── */}
        <View style={st.xpSection}>
          <View style={st.xpRow}>
            <Text style={[st.xpLeft, { color: theme.text }]}>
              Level {level.id}
              <Text style={{ color: theme.icon, fontWeight: '500' }}>  {level.xpInLevel} / {level.totalForLevel} XP</Text>
            </Text>
            <Text style={[st.xpRight, { color: theme.text }]}>{level.remaining} to next</Text>
          </View>
          <View style={[st.xpTrack, { backgroundColor: theme.primary + '18' }]}>
            <LinearGradient
              colors={[theme.primary + 'BB', theme.primary]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={[st.xpFill, {
                width: `${Math.max(2, level.progress * 100)}%` as any,
              }]}
            />
          </View>
        </View>

        {/* ── Today's Mission header ── */}
        <View style={st.sectionRow}>
          <Text style={[st.sectionTitle, { color: theme.text }]}>Today's Mission</Text>
          {habits.length > 0 && (
            <Text style={[st.sectionCount, { color: theme.icon }]}>
              {completedCount} of {habits.length}
            </Text>
          )}
        </View>

        {/* ── XP Nudge card ── */}
        {nextLevel && (
          <View style={[st.nudgeCard, { backgroundColor: '#FFFFFF', borderColor: theme.border, ...shadow }]}>
            <View style={[st.nudgeIcon, { backgroundColor: AMBER_DARK }]}>
              <Ionicons name="person-outline" size={22} color="#FFF" />
            </View>
            <View style={st.nudgeBody}>
              <Text style={[st.nudgeTitle, { color: theme.text }]}>
                {level.remaining} XP until {nextLevel.name}
              </Text>
              <Text style={[st.nudgeSub, { color: theme.icon }]}>Keep up the momentum!</Text>
              <View style={st.nudgeMeta}>
                <View style={st.nudgeMetaItem}>
                  <View style={[st.nudgeDot, { backgroundColor: theme.primary }]} />
                  <Text style={[st.nudgeMetaText, { color: theme.primary }]}>Protects streak</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity style={[st.viewBtn, { borderColor: theme.border }]}>
              <Text style={[st.viewBtnText, { color: theme.text }]}>View</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── Habit mission rows ── */}
        {habits.length === 0 ? (
          <View style={[st.emptyCard, { borderColor: theme.border }]}>
            <Text style={{ fontSize: 36, marginBottom: 8 }}>🌱</Text>
            <Text style={[st.emptyTitle, { color: theme.text }]}>No missions yet</Text>
            <Text style={[st.emptySub, { color: theme.icon }]}>
              Habits you selected during onboarding will appear here as daily missions.
            </Text>
          </View>
        ) : (
          habits.map((habitId) => {
            const meta = HABIT_META[habitId];
            if (!meta) return null;
            const done = !!completed[habitId];

            return (
              <TouchableOpacity
                key={habitId}
                activeOpacity={0.7}
                onPress={() => toggle(habitId)}
                style={[st.missionRow, {
                  backgroundColor: done ? theme.primary + '0D' : '#FFFFFF',
                  borderColor: done ? theme.primary + '40' : theme.border,
                  ...shadow,
                }]}
              >
                <View style={st.missionLeft}>
                  {done ? (
                    <View style={[st.missionCheck, { backgroundColor: theme.primary }]}>
                      <Ionicons name="checkmark" size={14} color="#FFF" />
                    </View>
                  ) : (
                    <View style={[st.missionCircle, { borderColor: theme.border }]} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={[st.missionLabel, {
                      color: done ? theme.primary : theme.text,
                      textDecorationLine: done ? 'line-through' : 'none',
                    }]}>
                      {meta.label}
                    </Text>
                    <View style={st.missionMeta}>
                      <Ionicons name="time-outline" size={12} color={theme.icon} />
                      <Text style={[st.missionMetaText, { color: theme.icon }]}>{meta.duration}</Text>
                      <Ionicons name="radio-button-on-outline" size={12} color={theme.icon} style={{ marginLeft: 8 }} />
                      <Text style={[st.missionMetaText, { color: theme.icon }]}>Tap to complete</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}

        {/* ── AI Coach card ── */}
        <View style={[st.coachCard, { backgroundColor: AMBER }]}>
          <View style={st.coachTop}>
            <View style={[st.coachIcon, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
              <Ionicons name="trending-up" size={22} color="#FFF" />
            </View>
            <View style={st.coachBody}>
              <Text style={st.coachTitle}>AI PERFORMANCE COACH</Text>
              <Text style={st.coachText}>
                Complete your first habit to unlock personalised insights. Research shows 21 days creates lasting change.
              </Text>
            </View>
            <TouchableOpacity>
              <Ionicons name="ellipsis-horizontal" size={20} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 48 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  heroBg: {
    marginHorizontal: -20, paddingHorizontal: 24,
    paddingTop: 28, paddingBottom: 24, marginBottom: 20,
    overflow: 'hidden',
  },
  heroBgImage: {
    borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    opacity: 0.6,
  },
  greeting: { fontSize: 26, fontWeight: '800', marginBottom: 6, textAlign: 'center' },
  date: { fontSize: 14, fontWeight: '500', marginBottom: 3, textAlign: 'center' },
  levelTitle: { fontSize: 14, fontWeight: '500', fontStyle: 'italic', textAlign: 'center', marginBottom: 18 },

  // Badge pills
  badgeRow: { flexDirection: 'row', gap: 10 },
  pill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingHorizontal: 16, paddingVertical: 14, borderRadius: 18,
  },
  pillText: { fontSize: 15, fontWeight: '800' },
  pillSmall: { fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },

  // XP Progress
  xpSection: { marginBottom: 28 },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 },
  xpLeft: { fontSize: 14, fontWeight: '700' },
  xpRight: { fontSize: 15, fontWeight: '800' },
  xpTrack: { height: 10, borderRadius: 5, overflow: 'hidden' },
  xpFill: { height: '100%', borderRadius: 5 },

  // Section
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 20, fontWeight: '800' },
  sectionCount: { fontSize: 14, fontWeight: '600' },

  // Nudge card
  nudgeCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 16, borderRadius: 16, borderWidth: 1,
    marginBottom: 14,
  },
  nudgeIcon: {
    width: 44, height: 44, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center',
  },
  nudgeBody: { flex: 1, gap: 3 },
  nudgeTitle: { fontSize: 14, fontWeight: '700' },
  nudgeSub: { fontSize: 12, fontWeight: '500' },
  nudgeMeta: { flexDirection: 'row', marginTop: 4, gap: 6 },
  nudgeMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  nudgeDot: { width: 6, height: 6, borderRadius: 3 },
  nudgeMetaText: { fontSize: 12, fontWeight: '600' },
  viewBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 10, borderWidth: 1 },
  viewBtnText: { fontSize: 13, fontWeight: '600' },

  // Mission rows
  missionRow: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, borderRadius: 14, borderWidth: 1,
    marginBottom: 10,
  },
  missionLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  missionCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2 },
  missionCheck: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  missionLabel: { fontSize: 15, fontWeight: '600', marginBottom: 4 },
  missionMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  missionMetaText: { fontSize: 12, fontWeight: '500' },

  // Empty state
  emptyCard: {
    alignItems: 'center', padding: 36, borderRadius: 18,
    borderWidth: 1, borderStyle: 'dashed', marginBottom: 14, gap: 6,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptySub: { fontSize: 13, textAlign: 'center', lineHeight: 20 },

  // AI Coach
  coachCard: {
    borderRadius: 18, padding: 18, marginTop: 10,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 10 },
      android: { elevation: 5 },
      web: { boxShadow: '0 3px 16px rgba(0,0,0,0.12)' } as any,
    }),
  },
  coachTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  coachIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  coachBody: { flex: 1 },
  coachTitle: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.7)', letterSpacing: 1, marginBottom: 6 },
  coachText: { fontSize: 13, color: '#FFF', lineHeight: 19, fontWeight: '500' },
});
