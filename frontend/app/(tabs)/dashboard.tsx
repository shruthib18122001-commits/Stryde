import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';
import { useSchedule } from '@/context/ScheduleContext';
import {
  calculateDayProgressPercent,
  getLocalDateKey,
  getMonthCompletionPercents,
  getRecentCompletionTrail,
} from '@/utils/daily-progress';
import { ProfileTabButton } from '@/components/ui/ProfileTabButton';

const { width: SCREEN_W } = Dimensions.get('window');
const H_PAD = 20;
/** Matches `glassCard` paddingHorizontal */
const GLASS_CARD_INSET = 18;
const CAL_GAP = 6;
const COLS = 7;
/** Inner width for weekday row + grid (screen minus tab card margins and card padding) */
const CAL_INNER_W = SCREEN_W - 2 * H_PAD - 2 * GLASS_CARD_INSET;
const CELL = (CAL_INNER_W - CAL_GAP * (COLS - 1)) / COLS;

/** Mock analytics — replace with API later */
const MOCK_CURRENT_STREAK = 7;
const MOCK_BEST_STREAK = 24;
const MOCK_WEEKLY_TARGET = 1000;

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function completionColor(percent: number): string {
  const p = Math.max(0, Math.min(100, percent)) / 100;
  let r: number;
  let g: number;
  let b: number;
  if (p < 0.5) {
    const t = p * 2;
    r = Math.round(220 + (250 - 220) * t);
    g = Math.round(38 + (180 - 38) * t);
    b = Math.round(38 + (20 - 38) * t);
  } else {
    const t = (p - 0.5) * 2;
    r = Math.round(250 + (34 - 250) * t);
    g = Math.round(180 + (197 - 180) * t);
    b = Math.round(20 + (94 - 20) * t);
  }
  return `rgba(${r},${g},${b},0.72)`;
}

type CalendarCell =
  | { kind: 'adjacent'; direction: 'prev' | 'next'; day: number }
  | { kind: 'current'; day: number; percent: number };

/** Full rectangle: leading/trailing days from adjacent months, muted; current month only has completion. */
function buildMonthCells(year: number, month: number, percents: number[]): CalendarCell[] {
  const first = new Date(year, month - 1, 1);
  const startOffset = first.getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const prevMonthLastDay = new Date(year, month - 1, 0).getDate();

  const cells: CalendarCell[] = [];

  for (let i = 0; i < startOffset; i++) {
    const day = prevMonthLastDay - startOffset + i + 1;
    cells.push({ kind: 'adjacent', direction: 'prev', day });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      kind: 'current',
      day: d,
      percent: percents[d - 1] ?? 0,
    });
  }

  const remainder = cells.length % COLS;
  const trailing = remainder === 0 ? 0 : COLS - remainder;
  let nextMonthDay = 1;
  for (let i = 0; i < trailing; i++) {
    cells.push({ kind: 'adjacent', direction: 'next', day: nextMonthDay });
    nextMonthDay += 1;
  }

  const isNextOverflow = (c: CalendarCell) =>
    c.kind === 'adjacent' && c.direction === 'next';

  while (cells.length >= COLS) {
    const lastRow = cells.slice(-COLS);
    if (lastRow.every(isNextOverflow)) {
      cells.splice(-COLS, COLS);
    } else {
      break;
    }
  }

  return cells;
}

function calSlotSpacing(index: number, numCells: number) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  const numRows = Math.ceil(numCells / COLS);
  return {
    ...(col < COLS - 1 ? { marginRight: CAL_GAP } : {}),
    ...(row < numRows - 1 ? { marginBottom: CAL_GAP } : {}),
  };
}

export default function DashboardScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();
  const { tasks, habitCompletion, dailyCompletionHistory } = useSchedule();

  const currentStreak = user?.streak ?? MOCK_CURRENT_STREAK;
  const bestStreak = Math.max(user?.streak ?? 0, MOCK_BEST_STREAK);
  const weeklyXp = user?.xp ?? 0;
  const activeHabits = user?.habits ?? [];
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const todayKey = getLocalDateKey(today);
  const todayPercent = calculateDayProgressPercent(activeHabits, habitCompletion, tasks);

  const bgImageSource = user?.gender === 'male'
    ? require('@/assets/images/header-bg-blue.png')
    : require('@/assets/images/header-bg.png');

  const monthHistory = useMemo(
    () => ({
      ...dailyCompletionHistory,
      [todayKey]: todayPercent,
    }),
    [dailyCompletionHistory, todayKey, todayPercent],
  );

  const monthName = useMemo(
    () =>
      new Date(currentYear, currentMonth - 1, 1).toLocaleString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
    [currentMonth, currentYear],
  );

  const calendarCells = useMemo(
    () =>
      buildMonthCells(
        currentYear,
        currentMonth,
        getMonthCompletionPercents(currentYear, currentMonth, monthHistory),
      ),
    [currentMonth, currentYear, monthHistory],
  );

  const recentTrail = useMemo(
    () => getRecentCompletionTrail(monthHistory, 14),
    [monthHistory],
  );

  const weeklyProgress = Math.min(100, (weeklyXp / MOCK_WEEKLY_TARGET) * 100);

  return (
    <View style={styles.root}>
      <ImageBackground source={bgImageSource} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(20,30,22,0.35)', 'rgba(10,15,12,0.92)']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Dashboard</Text>
              <Text style={[styles.subtitle, { color: theme.primary }]}>
                Habits, streaks & momentum
              </Text>
            </View>
            <ProfileTabButton />
          </View>

          {/* Streaks */}
          <View style={styles.glassCard}>
            <View style={styles.streakRow}>
              <View style={styles.streakMain}>
                <Text style={styles.streakLabel}>Current streak</Text>
                <View style={styles.streakNumberRow}>
                  <Text style={styles.streakNumber}>{currentStreak}</Text>
                  <Text style={styles.flame}>🔥</Text>
                </View>
              </View>
              <View style={styles.streakDivider} />
              <View style={styles.streakSide}>
                <Text style={styles.streakLabelMuted}>Best ever</Text>
                <Text style={styles.bestValue}>
                  {bestStreak} <Text style={styles.flameSmall}>🔥</Text>
                </Text>
              </View>
            </View>
          </View>

          {/* Weekly XP */}
          <Text style={styles.sectionTitle}>Weekly XP</Text>
          <View style={styles.glassCard}>
            <View style={styles.xpHeaderRow}>
              <Text style={styles.xpCaption}>This week</Text>
              <Text style={styles.xpValues}>
                <Text style={styles.xpAccent}>{weeklyXp}</Text>
                <Text style={styles.xpMuted}> / {MOCK_WEEKLY_TARGET} XP</Text>
              </Text>
            </View>
            <View style={styles.xpTrack}>
              <LinearGradient
                colors={['#FDE047', '#EAB308']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.xpFill, { width: `${weeklyProgress}%` }]}
              />
            </View>
          </View>

          {/* Monthly calendar */}
          <Text style={styles.sectionTitle}>Habit completion</Text>
          <Text style={styles.monthSub}>{monthName}</Text>
          <View style={styles.glassCard}>
            <View style={styles.weekdayRow}>
              {WEEKDAY_LABELS.map((d, i) => (
                <View
                  key={`${d}-${i}`}
                  style={[
                    styles.weekdayCell,
                    i < COLS - 1 ? { marginRight: CAL_GAP } : null,
                  ]}
                >
                  <Text style={styles.weekdayText}>{d}</Text>
                </View>
              ))}
            </View>
            <View style={styles.calGrid}>
              {calendarCells.map((cell, idx) =>
                cell.kind === 'adjacent' ? (
                  <View
                    key={`cal-${idx}`}
                    style={[
                      styles.calCell,
                      styles.calCellAdjacent,
                      calSlotSpacing(idx, calendarCells.length),
                    ]}
                  >
                    <Text style={styles.calDayNumMuted}>{cell.day}</Text>
                  </View>
                ) : (
                  <View
                    key={`cal-${idx}`}
                    style={[
                      styles.calCell,
                      calSlotSpacing(idx, calendarCells.length),
                      { backgroundColor: completionColor(cell.percent) },
                    ]}
                  >
                    <Text style={styles.calDayNum}>{cell.day}</Text>
                    <Text style={styles.calPct}>{Math.round(cell.percent)}%</Text>
                  </View>
                ),
              )}
            </View>
            <View style={styles.legendRow}>
              <Text style={styles.legendLabel}>Low</Text>
              <LinearGradient
                colors={['rgba(220,50,50,0.85)', 'rgba(250,200,30,0.85)', 'rgba(34,197,94,0.85)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.legendBar}
              />
              <Text style={styles.legendLabel}>High</Text>
            </View>
          </View>

          {/* 14-day streak trail */}
          <Text style={styles.sectionTitle}>Last 14 days</Text>
          <View style={styles.glassCard}>
            <Text style={styles.trailCaption}>Streak trail</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trailScroll}
            >
              {recentTrail.map((entry) => {
                const hasProgress = entry.percent > 0;

                return (
                  <View key={entry.dateKey} style={styles.trailItem}>
                  <View
                    style={[
                      styles.trailDot,
                      hasProgress && { backgroundColor: theme.primary, borderColor: theme.primary },
                    ]}
                  >
                    {hasProgress ? (
                      <Text style={styles.trailFlame}>🔥</Text>
                    ) : (
                      <Ionicons name="remove" size={14} color="rgba(255,255,255,0.25)" />
                    )}
                  </View>
                  <Text style={styles.trailDayLabel}>{entry.dayLabel}</Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0A0F0D',
  },
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: H_PAD,
    paddingTop: 10,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 4,
    opacity: 0.95,
  },
  glassCard: {
    marginHorizontal: H_PAD,
    backgroundColor: 'rgba(15, 22, 18, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 24,
    padding: 18,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
  },
  sectionTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 24,
    marginBottom: 10,
    paddingHorizontal: H_PAD,
    letterSpacing: 0.4,
  },
  monthSub: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: H_PAD,
    marginTop: -6,
    marginBottom: 8,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakMain: {
    flex: 1,
  },
  streakLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  streakNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakNumber: {
    color: '#FFF',
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1,
  },
  flame: {
    fontSize: 32,
    marginLeft: 8,
  },
  streakDivider: {
    width: 1,
    height: 56,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginHorizontal: 16,
  },
  streakSide: {
    minWidth: 88,
  },
  streakLabelMuted: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
  },
  bestValue: {
    color: '#FDE047',
    fontSize: 22,
    fontWeight: '800',
  },
  flameSmall: {
    fontSize: 16,
  },
  xpHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  xpCaption: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    fontWeight: '600',
  },
  xpValues: {
    fontSize: 14,
    fontWeight: '700',
  },
  xpAccent: {
    color: '#FDE047',
    fontWeight: '800',
  },
  xpMuted: {
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
  },
  xpTrack: {
    height: 10,
    backgroundColor: '#1B211C',
    borderRadius: 5,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 5,
  },
  weekdayRow: {
    flexDirection: 'row',
    width: CAL_INNER_W,
    marginBottom: 8,
  },
  weekdayCell: {
    width: CELL,
    alignItems: 'center',
  },
  weekdayText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    fontWeight: '800',
  },
  calGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: CAL_INNER_W,
  },
  calCell: {
    width: CELL,
    minHeight: CELL,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
  },
  calCellAdjacent: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderColor: 'rgba(255,255,255,0.05)',
  },
  calDayNumMuted: {
    color: 'rgba(255,255,255,0.32)',
    fontSize: 13,
    fontWeight: '700',
  },
  calDayNum: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '800',
  },
  calPct: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 10,
  },
  legendLabel: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 11,
    fontWeight: '700',
  },
  legendBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  trailCaption: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 14,
  },
  trailScroll: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingRight: 8,
  },
  trailItem: {
    alignItems: 'center',
    width: 32,
  },
  trailDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  trailFlame: {
    fontSize: 14,
  },
  trailDayLabel: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 9,
    fontWeight: '700',
    marginTop: 4,
  },
});
