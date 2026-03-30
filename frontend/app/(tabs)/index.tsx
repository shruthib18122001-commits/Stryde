import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';

const { width } = Dimensions.get('window');

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

const HABIT_META: Record<string, { icon: keyof typeof Ionicons.glyphMap; label: string; duration: string }> = {
  reading:  { icon: 'book-outline',          label: 'Read for 30 minutes',    duration: '30 mins' },
  exercise: { icon: 'barbell-outline',        label: 'Complete a workout',     duration: '45 mins' },
  meditation:{ icon: 'cloud-outline',         label: 'Morning meditation',     duration: '10 mins' },
  coding:   { icon: 'code-slash-outline',     label: 'Code something new',     duration: '60 mins' },
  creative: { icon: 'color-palette-outline',  label: 'Creative practice',      duration: '30 mins' },
  social:   { icon: 'people-outline',         label: 'Connect with someone',   duration: '20 mins' },
};

export default function HomeScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();

  const firstName = user?.name?.split(' ')[0] || 'there';
  const greeting = getGreeting();
  const dateStr = getFormattedDate();
  const habits = user?.habits || [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={[styles.greeting, { color: theme.primary }]}>
              {greeting}, {firstName}!
            </Text>
            <Text style={[styles.date, { color: theme.icon }]}>{dateStr}</Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity style={[styles.iconBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
              <Ionicons name="notifications-outline" size={22} color={theme.icon} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.iconBtn, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
              <Ionicons name="person-outline" size={22} color={theme.icon} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Stats Row ── */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: theme.primary }]}>
            <Ionicons name="flame" size={18} color="#FFF" />
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.primary, opacity: 0.85 }]}>
            <Ionicons name="shield-checkmark-outline" size={18} color="#FFF" />
            <Text style={styles.statValue}>Level 1</Text>
            <Text style={styles.statLabel}>Beginner</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: theme.primary, opacity: 0.7 }]}>
            <Ionicons name="star-outline" size={18} color="#FFF" />
            <Text style={styles.statValue}>0 XP</Text>
            <Text style={styles.statLabel}>Experience</Text>
          </View>
        </View>

        {/* ── XP Progress ── */}
        <View style={[styles.card, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
          <View style={styles.xpRow}>
            <Text style={[styles.xpTitle, { color: theme.text }]}>Level 1 Progress</Text>
            <Text style={[styles.xpSubtitle, { color: theme.icon }]}>0 / 1000 XP</Text>
          </View>
          <View style={[styles.xpTrack, { backgroundColor: theme.border }]}>
            <View style={[styles.xpFill, { backgroundColor: theme.primary, width: '0%' }]} />
          </View>
          <Text style={[styles.xpHint, { color: theme.icon }]}>Complete today's missions to earn XP 🚀</Text>
        </View>

        {/* ── Today's Missions ── */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Today's Missions</Text>
          <Text style={[styles.sectionCount, { color: theme.icon }]}>
            {habits.length > 0 ? `0 of ${habits.length}` : '—'}
          </Text>
        </View>

        {habits.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.secondary, borderColor: theme.border }]}>
            <Ionicons name="checkmark-circle-outline" size={40} color={theme.border} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No habits selected</Text>
            <Text style={[styles.emptySubtitle, { color: theme.icon }]}>
              Your missions will appear here based on the habits you chose during onboarding.
            </Text>
          </View>
        ) : (
          habits.map((habitId, index) => {
            const meta = HABIT_META[habitId];
            if (!meta) return null;
            const accentColor = theme.palette[index % theme.palette.length];
            return (
              <TouchableOpacity
                key={habitId}
                activeOpacity={0.85}
                style={[styles.missionCard, { backgroundColor: theme.secondary, borderColor: theme.border }]}
              >
                <View style={[styles.missionIconBox, { backgroundColor: accentColor + '22' }]}>
                  <Ionicons name={meta.icon} size={22} color={accentColor} />
                </View>
                <View style={styles.missionInfo}>
                  <Text style={[styles.missionTitle, { color: theme.text }]}>{meta.label}</Text>
                  <View style={styles.missionMeta}>
                    <Ionicons name="time-outline" size={13} color={theme.icon} />
                    <Text style={[styles.missionMetaText, { color: theme.icon }]}>{meta.duration}</Text>
                    <View style={[styles.tagPill, { backgroundColor: accentColor + '22' }]}>
                      <Text style={[styles.tagText, { color: accentColor }]}>Tap to complete</Text>
                    </View>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color={theme.border} />
              </TouchableOpacity>
            );
          })
        )}

        {/* ── AI Coach Card ── */}
        <View style={[styles.coachCard, { backgroundColor: theme.primary }]}>
          <View style={[styles.coachIconBox, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <Ionicons name="trending-up" size={24} color="#FFF" />
          </View>
          <View style={styles.coachText}>
            <Text style={styles.coachTitle}>AI PERFORMANCE COACH</Text>
            <Text style={styles.coachBody}>
              Complete your first habit to unlock personalised insights and coaching tips.
            </Text>
          </View>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingTop: 16,
    marginBottom: 24,
  },
  headerLeft: { flex: 1 },
  greeting: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  date: { fontSize: 13, fontWeight: '500' },
  headerIcons: { flexDirection: 'row', gap: 10, marginTop: 4 },
  iconBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1,
  },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1, borderRadius: 16, padding: 14,
    alignItems: 'center', gap: 4,
  },
  statValue: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  statLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 11, fontWeight: '500', textAlign: 'center' },

  card: {
    borderWidth: 1, borderRadius: 16,
    padding: 16, marginBottom: 16,
  },
  xpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  xpTitle: { fontSize: 15, fontWeight: '700' },
  xpSubtitle: { fontSize: 13, fontWeight: '500' },
  xpTrack: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 10 },
  xpFill: { height: '100%', borderRadius: 4 },
  xpHint: { fontSize: 12, fontWeight: '500' },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800' },
  sectionCount: { fontSize: 13, fontWeight: '600' },

  emptyCard: {
    borderWidth: 1, borderRadius: 16,
    padding: 32, alignItems: 'center',
    gap: 10, marginBottom: 16,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptySubtitle: { fontSize: 13, textAlign: 'center', lineHeight: 20 },

  missionCard: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 16,
    padding: 16, marginBottom: 12, gap: 14,
  },
  missionIconBox: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  missionInfo: { flex: 1, gap: 6 },
  missionTitle: { fontSize: 15, fontWeight: '700' },
  missionMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  missionMetaText: { fontSize: 12, fontWeight: '500' },
  tagPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, marginLeft: 4 },
  tagText: { fontSize: 11, fontWeight: '600' },

  coachCard: {
    flexDirection: 'row', borderRadius: 20,
    padding: 20, gap: 14, alignItems: 'center',
    marginTop: 8, marginBottom: 8,
  },
  coachIconBox: {
    width: 48, height: 48, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  coachText: { flex: 1 },
  coachTitle: {
    color: 'rgba(255,255,255,0.75)', fontSize: 11,
    fontWeight: '800', letterSpacing: 1, marginBottom: 4,
  },
  coachBody: { color: '#FFF', fontSize: 13, lineHeight: 19, fontWeight: '500' },
});
