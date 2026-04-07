import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ImageBackground, 
  TextInput, 
  TouchableOpacity, 
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';
import { useSchedule, Priority } from '@/context/ScheduleContext';
import { useCoach } from '@/context/CoachContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function SchedulerScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();
  const { tasks, addNonNegotiable, addBonus } = useSchedule();
  const { triggerOptimization } = useCoach();

  const [nnText, setNnText] = useState('');
  const [nnPriority, setNnPriority] = useState<Priority>('P1');
  const [nnTime, setNnTime] = useState('');
  
  const [bonusText, setBonusText] = useState('');
  const [bonusPriority, setBonusPriority] = useState<Priority>('P1');
  const [bonusTime, setBonusTime] = useState('');

  const [isOptimizing, setIsOptimizing] = useState(false);

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const bgImageSource = user?.gender === 'male'
    ? require('@/assets/images/header-bg-blue.png')
    : require('@/assets/images/header-bg.png');

  const handleAddNN = () => {
    if (!nnText.trim()) return;
    addNonNegotiable(nnText.trim(), nnPriority, nnTime.trim());
    setNnText('');
    setNnTime('');
    Alert.alert('Success', 'Non-negotiable task added!');
  };

  const handleAddBonus = () => {
    if (!bonusText.trim()) return;
    addBonus(bonusText.trim(), bonusPriority, bonusTime.trim());
    setBonusText('');
    setBonusTime('');
    Alert.alert('Success', 'Bonus task added!');
  };

  const handleOptimize = async () => {
    if (tasks.length === 0) {
      Alert.alert('Empty Plan', 'Add some tasks first before optimizing!');
      return;
    }
    triggerOptimization(tasks);
  };

  const renderPrioritySelector = (current: Priority, set: (p: Priority) => void) => (
    <View style={styles.priorityContainer}>
      {(['P1', 'P2', 'P3'] as Priority[]).map((p) => (
        <TouchableOpacity 
          key={p} 
          onPress={() => set(p)}
          style={[
            styles.priorityPill,
            current === p && { backgroundColor: theme.primary + '30', borderColor: theme.primary }
          ]}
        >
          <Text style={[styles.priorityText, current === p && { color: theme.primary }]}>{p}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <ImageBackground source={bgImageSource} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(20,30,22,0.1)', 'rgba(10,15,12,0.95)']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Header Area */}
            <View style={styles.header}>
              <Text style={styles.greeting}>Good morning, {firstName}</Text>
              <Text style={styles.title}>Schedule Your Focus</Text>
            </View>

            {/* Section 1: Non-Negotiables */}
            <View style={[styles.sectionCard, { borderColor: theme.primary + '20' }]}>
              <Text style={styles.sectionLabel}>1. DECLARE NON-NEGOTIABLE TASKS (P1-P3 Priorities)</Text>
              
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  placeholder="What *must* you do today?"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={nnText}
                  onChangeText={setNnText}
                />
                {renderPrioritySelector(nnPriority, setNnPriority)}
              </View>

              <View style={styles.inputRow}>
                <Ionicons name="time-outline" size={18} color="rgba(255,255,255,0.4)" style={{ marginLeft: 16 }} />
                <TextInput
                  style={styles.input}
                  placeholder="When? (e.g. 9am - 11am)"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={nnTime}
                  onChangeText={setNnTime}
                />
              </View>

              <Text style={styles.xpTip}>
                {nnPriority} Non-Negotiable ~{nnPriority === 'P1' ? '300' : nnPriority === 'P2' ? '200' : '100'} XP base
              </Text>

              <TouchableOpacity 
                style={[styles.addButton, { backgroundColor: 'transparent', borderColor: theme.primary }]}
                onPress={handleAddNN}
              >
                <Text style={[styles.addButtonText, { color: theme.primary }]}>ADD NON-NEGOTIABLE</Text>
              </TouchableOpacity>

              <View style={styles.progressDots}>
                {[1, 2, 3, 4, 5, 6, 7].map(i => (
                  <View key={i} style={[styles.dot, i === 1 && { backgroundColor: theme.primary }]} />
                ))}
              </View>
            </View>

            {/* Section 2: Bonus Tasks */}
            <View style={[styles.sectionCard, { borderColor: theme.primary + '20' }]}>
              <Text style={styles.sectionLabel}>2. DECLARE BONUS TASKS (P1-P3 Priorities)</Text>
              
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  placeholder="What *could* you do today?"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={bonusText}
                  onChangeText={setBonusText}
                />
                {renderPrioritySelector(bonusPriority, setBonusPriority)}
              </View>

              <View style={styles.inputRow}>
                <Ionicons name="time-outline" size={18} color="rgba(255,255,255,0.4)" style={{ marginLeft: 16 }} />
                <TextInput
                  style={styles.input}
                  placeholder="When? (e.g. After work)"
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={bonusTime}
                  onChangeText={setBonusTime}
                />
              </View>

              <Text style={styles.xpTip}>
                {bonusPriority} Bonus ~{bonusPriority === 'P1' ? '150' : bonusPriority === 'P2' ? '100' : '50'} XP base
              </Text>

              <TouchableOpacity 
                style={[styles.addButton, { backgroundColor: 'transparent', borderColor: theme.primary }]}
                onPress={handleAddBonus}
              >
                <Text style={[styles.addButtonText, { color: theme.primary }]}>ADD BONUS</Text>
              </TouchableOpacity>

              <View style={styles.progressDots}>
                {[1, 2, 3, 4, 5, 6, 7].map(i => (
                  <View key={i} style={[styles.dot, i === 1 && { backgroundColor: theme.primary }]} />
                ))}
              </View>
            </View>

            {/* AI Optimization Prompt */}
            <TouchableOpacity 
              style={styles.aiPrompt}
              onPress={handleOptimize}
              disabled={isOptimizing}
            >
              {isOptimizing ? (
                <ActivityIndicator size="small" color="rgba(255,255,255,0.6)" />
              ) : (
                <View style={styles.aiPromptContent}>
                  <Ionicons name="bulb-outline" size={20} color="rgba(255,255,255,0.6)" />
                  <Text style={styles.aiPromptText}>Do you want AI to optimize the plan?</Text>
                </View>
              )}
            </TouchableOpacity>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0F0D',
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  greeting: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '600',
    opacity: 0.9,
  },
  title: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '800',
    marginTop: 4,
  },
  sectionCard: {
    backgroundColor: 'rgba(15, 22, 18, 0.7)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    marginBottom: 20,
  },
  sectionLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    paddingLeft: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  input: {
    flex: 1,
    color: '#FFF',
    fontSize: 15,
    height: 54,
  },
  priorityContainer: {
    flexDirection: 'row',
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255,255,255,0.1)',
    height: 54,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  priorityPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    marginHorizontal: 2,
  },
  priorityText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontWeight: '700',
  },
  xpTip: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 16,
  },
  addButton: {
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  aiPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    marginTop: 10,
  },
  aiPromptContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  aiPromptText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 15,
    fontWeight: '600',
  },
});
