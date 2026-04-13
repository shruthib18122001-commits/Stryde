import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/context/AuthContext';
import { usePlan } from '@/context/PlanContext';
import { useSchedule, Task } from '@/context/ScheduleContext';
import { useCoach } from '@/context/CoachContext';

const { width: SW, height: SH } = Dimensions.get('window');

type Step = 'mood' | 'generating' | 'plan';

type MoodOption = {
  score: number;
  emoji: string;
  label: string;
  sublabel: string;
  glowColor: string;
  gradientColors: [string, string];
};

const MOOD_OPTIONS: MoodOption[] = [
  {
    score: 1,
    emoji: '😴',
    label: 'Exhausted',
    sublabel: 'Low energy day',
    glowColor: '#8B5CF6',
    gradientColors: ['rgba(139,92,246,0.25)', 'rgba(91,33,182,0.15)'],
  },
  {
    score: 2,
    emoji: '😊',
    label: 'Feeling Good',
    sublabel: 'Balanced & steady',
    glowColor: '#F59E0B',
    gradientColors: ['rgba(245,158,11,0.25)', 'rgba(180,83,9,0.15)'],
  },
  {
    score: 3,
    emoji: '⚡',
    label: "Let's Go!",
    sublabel: 'Peak performance',
    glowColor: '#22C55E',
    gradientColors: ['rgba(34,197,94,0.25)', 'rgba(21,128,61,0.15)'],
  },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function MorningBriefModal() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const {
    generatePlan,
    morningMessage,
    planReasoning,
    todaysPlan,
    isGenerating,
    setModalDismissed,
    planExistsToday,
    isCheckingPlan,
    isModalDismissed,
  } = usePlan();
  const { setTasks, mergeTasks, tasks: scheduleTasks } = useSchedule();
  const { setIsChatOpen } = useCoach();

  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState<Step>('mood');
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [localPlan, setLocalPlan] = useState<{ morningMessage: string; reasoning: string; tasks: Task[] } | null>(null);
  const [reasoningExpanded, setReasoningExpanded] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const dotAnims = [
    useRef(new Animated.Value(0.3)).current,
    useRef(new Animated.Value(0.3)).current,
    useRef(new Animated.Value(0.3)).current,
  ];
  const sparkleAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    // Animate loading dots
    const looping = Animated.loop(
      Animated.stagger(180, dotAnims.map(a =>
        Animated.sequence([
          Animated.timing(a, { toValue: 1, duration: 350, useNativeDriver: true }),
          Animated.timing(a, { toValue: 0.3, duration: 350, useNativeDriver: true }),
        ])
      ))
    );
    const sparkleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sparkleAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(sparkleAnim, { toValue: 0.5, duration: 800, useNativeDriver: true }),
      ])
    );
    looping.start();
    sparkleLoop.start();
    return () => { looping.stop(); sparkleLoop.stop(); };
  }, []);

  // Called from _layout.tsx to open the modal
  useEffect(() => {
    // A short delay so the app UI renders first
    const timer = setTimeout(() => {
      if (
        user && 
        user.habits && 
        user.habits.length > 0 && 
        !isCheckingPlan && 
        !planExistsToday && 
        !isModalDismissed
      ) {
        animateIn();
        setVisible(true);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [user, planExistsToday, isModalDismissed, isCheckingPlan]);

  function animateIn() {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }

  function animateOut(cb: () => void) {
    Animated.timing(fadeAnim, { toValue: 0, duration: 250, useNativeDriver: true }).start(cb);
  }

  async function handleMoodSelect(score: number) {
    setSelectedMood(score);
    setStep('generating');

    try {
      const result = await generatePlan(user!.id, score, scheduleTasks);
      setLocalPlan(result);
      setStep('plan');
    } catch {
      setLocalPlan({
        morningMessage: `Let's make today great, ${user?.name?.split(' ')[0]}!`,
        reasoning: 'Here is a solid plan based on your profile.',
        tasks: todaysPlan,
      });
      setStep('plan');
    }
  }

  function handleAccept() {
    if (localPlan?.tasks) {
      mergeTasks(localPlan.tasks);
    }
    dismissModal();
  }

  function handleAdjust() {
    dismissModal(() => {
      setIsChatOpen(true);
    });
  }

  function dismissModal(cb?: () => void) {
    setModalDismissed(true);
    animateOut(() => {
      setVisible(false);
      cb?.();
    });
  }

  if (!user) return null;
  const firstName = user.name?.split(' ')[0] ?? 'there';

  // ── Type badge ───────────────────────────────────────────────────────────
  const renderTypeBadge = (type: string, priority: string) => (
    <View style={[
      styles.typeBadge,
      { backgroundColor: type === 'non-negotiable' ? 'rgba(34,197,94,0.15)' : 'rgba(99,102,241,0.15)' }
    ]}>
      <Text style={[
        styles.typeBadgeText,
        { color: type === 'non-negotiable' ? '#4ADE80' : '#A5B4FC' }
      ]}>
        {type === 'non-negotiable' ? '🎯 Must Do' : '⭐ Bonus'}
      </Text>
    </View>
  );

  // ── Mood step ────────────────────────────────────────────────────────────
  const renderMoodStep = () => (
    <Animated.View style={[styles.stepContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.stepHeader}>
        <Animated.Text style={[styles.sparkleIcon, { opacity: sparkleAnim }]}>✨</Animated.Text>
        <Text style={styles.greeting}>{getGreeting()}, {firstName}!</Text>
        <Text style={styles.moodQuestion}>How are you feeling today?</Text>
        <Text style={styles.moodSubtext}>Your AI coach will craft your perfect plan around your energy level.</Text>
      </View>

      <View style={styles.moodRow}>
        {MOOD_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.score}
            style={styles.moodCardWrap}
            onPress={() => handleMoodSelect(opt.score)}
            activeOpacity={0.75}
          >
            <LinearGradient
              colors={opt.gradientColors}
              style={[styles.moodCard, { shadowColor: opt.glowColor }]}
            >
              <View style={[styles.moodGlow, { backgroundColor: opt.glowColor + '20' }]} />
              <Text style={styles.moodEmoji}>{opt.emoji}</Text>
              <Text style={styles.moodLabel}>{opt.label}</Text>
              <Text style={styles.moodSublabel}>{opt.sublabel}</Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity onPress={() => dismissModal()} style={styles.skipBtn}>
        <Text style={styles.skipText}>Skip for now</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  // ── Generating step ──────────────────────────────────────────────────────
  const renderGeneratingStep = () => (
    <View style={styles.generatingContainer}>
      <Animated.Text style={[styles.generatingIcon, { opacity: sparkleAnim }]}>🤖</Animated.Text>
      <Text style={styles.generatingTitle}>Crafting Your Day</Text>
      <Text style={styles.generatingSubtitle}>Your AI coach is analyzing your profile{'\n'}and building a personalized plan...</Text>
      <View style={styles.dotRow}>
        {dotAnims.map((anim, i) => (
          <Animated.View key={i} style={[styles.dot, { opacity: anim }]} />
        ))}
      </View>
      <Text style={styles.generatingHint}>Considering your habits, peak times & mood ✨</Text>
    </View>
  );

  // ── Plan preview step ────────────────────────────────────────────────────
  const renderPlanStep = () => {
    const plan = localPlan;
    if (!plan) return null;
    const moodOpt = MOOD_OPTIONS.find(m => m.score === selectedMood);

    return (
      <View style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.planHeader}>
          <LinearGradient
            colors={['rgba(34,197,94,0.15)', 'rgba(21,128,61,0.08)']}
            style={styles.planHeaderGradient}
          >
            <Text style={styles.planHeaderEmoji}>
              {moodOpt?.emoji ?? '🌟'} Today's AI Plan
            </Text>
            {plan.morningMessage ? (
              <Text style={styles.planMorningMsg}>"{plan.morningMessage}"</Text>
            ) : null}
          </LinearGradient>
        </View>

        {/* Scrollable content */}
        <ScrollView style={styles.planScroll} showsVerticalScrollIndicator={false}>
          {/* Reasoning (collapsible) */}
          {plan.reasoning ? (
            <TouchableOpacity
              style={styles.reasoningBox}
              onPress={() => setReasoningExpanded(e => !e)}
              activeOpacity={0.8}
            >
              <View style={styles.reasoningRow}>
                <Ionicons name="bulb-outline" size={16} color="#FDE047" />
                <Text style={styles.reasoningTitle}>Why this plan?</Text>
                <Ionicons
                  name={reasoningExpanded ? 'chevron-up' : 'chevron-down'}
                  size={14}
                  color="rgba(255,255,255,0.5)"
                  style={{ marginLeft: 'auto' }}
                />
              </View>
              {reasoningExpanded && (
                <Text style={styles.reasoningText}>{plan.reasoning}</Text>
              )}
            </TouchableOpacity>
          ) : null}

          {/* Task list */}
          <Text style={styles.planTasksTitle}>
            {plan.tasks.length} Tasks for Today
          </Text>

          {plan.tasks.map((task, idx) => (
            <View key={task.id || idx} style={styles.taskCard}>
              <LinearGradient
                colors={
                  task.type === 'non-negotiable'
                    ? ['rgba(34,197,94,0.08)', 'rgba(15,22,18,0.6)']
                    : ['rgba(99,102,241,0.08)', 'rgba(15,22,18,0.6)']
                }
                style={styles.taskCardInner}
              >
                <View style={styles.taskTop}>
                  <View style={styles.taskLeft}>
                    <Text style={styles.taskText}>{task.text}</Text>
                    {task.timeSlot ? (
                      <View style={styles.taskTimeRow}>
                        <Ionicons name="time-outline" size={12} color="rgba(255,255,255,0.5)" />
                        <Text style={styles.taskTime}>{task.timeSlot}</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.taskRight}>
                    <Text style={styles.taskXp}>+{task.xp} XP</Text>
                    <Text style={styles.taskPriority}>{task.priority}</Text>
                  </View>
                </View>
                {renderTypeBadge(task.type, task.priority)}
              </LinearGradient>
            </View>
          ))}

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* CTA buttons (fixed at bottom) */}
        <View style={[styles.planCtas, { paddingBottom: insets.bottom + 16 }]}>
          <TouchableOpacity style={styles.acceptBtn} onPress={handleAccept} activeOpacity={0.85}>
            <LinearGradient
              colors={['#22C55E', '#16A34A']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.acceptBtnGradient}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFF" />
              <Text style={styles.acceptBtnText}>Apply This Plan ✨</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity style={styles.adjustBtn} onPress={handleAdjust} activeOpacity={0.8}>
            <Ionicons name="chatbubble-ellipses-outline" size={18} color="#86EFAC" />
            <Text style={styles.adjustBtnText}>Let me adjust with AI Chat</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <View style={styles.overlay}>
        {/* Blurred background via LinearGradient */}
        <LinearGradient
          colors={['rgba(5,10,8,0.97)', 'rgba(10,18,12,0.98)']}
          style={StyleSheet.absoluteFillObject}
        />

        {/* Ambient glow orbs */}
        <View style={[styles.glowOrb, { top: -60, left: SW * 0.3, backgroundColor: '#22C55E', opacity: 0.06 }]} />
        <View style={[styles.glowOrb, { top: SH * 0.4, right: -80, backgroundColor: '#FDE047', opacity: 0.05 }]} />

        {/* Close button */}
        {step === 'plan' && (
          <TouchableOpacity
            style={[styles.closeBtn, { top: insets.top + 12 }]}
            onPress={() => dismissModal()}
          >
            <Ionicons name="close" size={22} color="rgba(255,255,255,0.6)" />
          </TouchableOpacity>
        )}

        {/* Content */}
        <View style={[styles.content, { paddingTop: insets.top + 20 }]}>
          {step === 'mood' && renderMoodStep()}
          {step === 'generating' && renderGeneratingStep()}
          {step === 'plan' && renderPlanStep()}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  glowOrb: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  closeBtn: {
    position: 'absolute',
    right: 20,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },

  // ── Mood step ──────────────────────────────────────────────────────────
  stepContainer: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  stepHeader: {
    alignItems: 'center',
    marginBottom: 40,
  },
  sparkleIcon: {
    fontSize: 40,
    marginBottom: 16,
  },
  greeting: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: 10,
  },
  moodQuestion: {
    fontSize: 20,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: 10,
  },
  moodSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    lineHeight: 20,
  },
  moodRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  moodCardWrap: {
    flex: 1,
  },
  moodCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 8,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
    overflow: 'hidden',
  },
  moodGlow: {
    position: 'absolute',
    width: '120%',
    height: '120%',
    borderRadius: 20,
    top: -10,
    left: -10,
  },
  moodEmoji: {
    fontSize: 36,
    marginBottom: 10,
  },
  moodLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  moodSublabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
  skipBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  skipText: {
    color: 'rgba(255,255,255,0.35)',
    fontSize: 14,
    fontWeight: '600',
  },

  // ── Generating step ──────────────────────────────────────────────────
  generatingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  generatingIcon: {
    fontSize: 64,
    marginBottom: 24,
  },
  generatingTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: -0.4,
    marginBottom: 12,
  },
  generatingSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  dotRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 28,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4ADE80',
  },
  generatingHint: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.35)',
    textAlign: 'center',
  },

  // ── Plan step ───────────────────────────────────────────────────────
  planHeader: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.2)',
  },
  planHeaderGradient: {
    padding: 20,
  },
  planHeaderEmoji: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  planMorningMsg: {
    fontSize: 14,
    color: '#FCD34D',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  planScroll: {
    flex: 1,
    paddingHorizontal: 20,
  },
  reasoningBox: {
    backgroundColor: 'rgba(253,224,71,0.06)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(253,224,71,0.15)',
    padding: 14,
    marginBottom: 16,
  },
  reasoningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reasoningTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FDE047',
  },
  reasoningText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    lineHeight: 20,
    marginTop: 10,
  },
  planTasksTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  taskCard: {
    marginBottom: 10,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  taskCardInner: {
    padding: 14,
  },
  taskTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  taskLeft: {
    flex: 1,
    marginRight: 12,
  },
  taskText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  taskTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  taskTime: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
  },
  taskRight: {
    alignItems: 'flex-end',
  },
  taskXp: {
    fontSize: 13,
    fontWeight: '900',
    color: '#84CC16',
    marginBottom: 2,
  },
  taskPriority: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.4)',
  },
  typeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.3,
  },

  // ── CTAs ─────────────────────────────────────────────────────────────
  planCtas: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: 'rgba(5,10,8,0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    gap: 10,
  },
  acceptBtn: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#22C55E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  acceptBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#4ADE80',
    borderRadius: 18,
  },
  acceptBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFF',
    letterSpacing: 0.3,
  },
  adjustBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(134,239,172,0.3)',
    borderRadius: 18,
    backgroundColor: 'rgba(34,197,94,0.07)',
  },
  adjustBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#86EFAC',
  },
});
