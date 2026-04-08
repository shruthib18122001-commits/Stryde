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
  ActivityIndicator,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';
import { useSchedule, Priority } from '@/context/ScheduleContext';
import { useCoach } from '@/context/CoachContext';
import { LinearGradient } from 'expo-linear-gradient';
import { ProfileTabButton } from '@/components/ui/ProfileTabButton';

const generateTimeSlots = () => {
  const slots = [];
  for (let h = 0; h < 24; h++) {
    for (let m of [0, 30]) {
      const ampm = h >= 12 ? 'PM' : 'AM';
      const hour = h % 12 === 0 ? 12 : h % 12;
      const minutes = m === 0 ? '00' : '30';
      slots.push(`${hour}:${minutes} ${ampm}`);
    }
  }
  return slots;
};
const ALL_TIMES = generateTimeSlots();

export default function SchedulerScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();
  const { tasks, addNonNegotiable, addBonus } = useSchedule();
  const { triggerOptimization } = useCoach();

  const [nnText, setNnText] = useState('');
  const [nnPriority, setNnPriority] = useState<Priority>('P1');
  const [nnStart, setNnStart] = useState<string | null>(null);
  const [nnEnd, setNnEnd] = useState<string | null>(null);
  
  const [bonusText, setBonusText] = useState('');
  const [bonusPriority, setBonusPriority] = useState<Priority>('P1');
  const [bonusStart, setBonusStart] = useState<string | null>(null);
  const [bonusEnd, setBonusEnd] = useState<string | null>(null);

  const [isOptimizing, setIsOptimizing] = useState(false);
  const [activePicker, setActivePicker] = useState<'nnStart' | 'nnEnd' | 'bonusStart' | 'bonusEnd' | null>(null);

  const getTimeString = (start: string | null, end: string | null) => {
    if (start && end) return `${start} - ${end}`;
    if (start) return `${start} - End Time`;
    return '';
  };

  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const bgImageSource = user?.gender === 'male'
    ? require('@/assets/images/header-bg-blue.png')
    : require('@/assets/images/header-bg.png');

  const handleAddNN = () => {
    if (!nnText.trim()) return;
    addNonNegotiable(nnText.trim(), nnPriority, getTimeString(nnStart, nnEnd));
    setNnText('');
    setNnStart(null);
    setNnEnd(null);
    Alert.alert('Success', 'Non-negotiable task added!');
  };

  const handleAddBonus = () => {
    if (!bonusText.trim()) return;
    addBonus(bonusText.trim(), bonusPriority, getTimeString(bonusStart, bonusEnd));
    setBonusText('');
    setBonusStart(null);
    setBonusEnd(null);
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
              <View style={{ flex: 1 }}>
                <Text style={styles.greeting}>Good morning, {firstName}</Text>
                <Text style={styles.title}>Schedule Your Focus</Text>
              </View>
              <ProfileTabButton />
            </View>

            {/* Section 1: Non-Negotiables */}
            <View style={[styles.sectionCard, { borderColor: theme.primary + '20' }]}>
              <Text style={styles.sectionLabel}>1. DECLARE NON-NEGOTIABLE TASKS (P1-P3 Priorities)</Text>
              
              <View style={styles.inputRow}>
                <TextInput
                  style={styles.input}
                  placeholder="Task to focus on..."
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={nnText}
                  onChangeText={setNnText}
                />
                {renderPrioritySelector(nnPriority, setNnPriority)}
              </View>

              <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
                <TouchableOpacity style={[styles.inputRow, { flex: 1, marginBottom: 0 }]} onPress={() => setActivePicker('nnStart')} activeOpacity={0.7}>
                  <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.4)" style={{ marginRight: 6 }} />
                  <Text style={[styles.input, { lineHeight: 54, color: nnStart ? '#FFF' : 'rgba(255,255,255,0.4)' }]}>
                    {nnStart ? nnStart : 'Start Time'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.inputRow, { flex: 1, marginBottom: 0 }]} onPress={() => setActivePicker('nnEnd')} activeOpacity={0.7}>
                  <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.4)" style={{ marginRight: 6 }} />
                  <Text style={[styles.input, { lineHeight: 54, color: nnEnd ? '#FFF' : 'rgba(255,255,255,0.4)' }]}>
                    {nnEnd ? nnEnd : 'End Time'}
                  </Text>
                </TouchableOpacity>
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
                  placeholder="Bonus task..."
                  placeholderTextColor="rgba(255,255,255,0.4)"
                  value={bonusText}
                  onChangeText={setBonusText}
                />
                {renderPrioritySelector(bonusPriority, setBonusPriority)}
              </View>

              <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
                <TouchableOpacity style={[styles.inputRow, { flex: 1, marginBottom: 0 }]} onPress={() => setActivePicker('bonusStart')} activeOpacity={0.7}>
                  <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.4)" style={{ marginRight: 6 }} />
                  <Text style={[styles.input, { lineHeight: 54, color: bonusStart ? '#FFF' : 'rgba(255,255,255,0.4)' }]}>
                    {bonusStart ? bonusStart : 'Start Time'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity style={[styles.inputRow, { flex: 1, marginBottom: 0 }]} onPress={() => setActivePicker('bonusEnd')} activeOpacity={0.7}>
                  <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.4)" style={{ marginRight: 6 }} />
                  <Text style={[styles.input, { lineHeight: 54, color: bonusEnd ? '#FFF' : 'rgba(255,255,255,0.4)' }]}>
                    {bonusEnd ? bonusEnd : 'End Time'}
                  </Text>
                </TouchableOpacity>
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

      {/* Custom Cross-Platform Time Dropdown Modal */}
      {activePicker ? (
        <Modal visible transparent animationType="slide">
           <View style={styles.modalOverlay}>
              <View style={styles.timePickerCard}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
                   <Text style={styles.timePickerTitle}>
                     {activePicker.includes('Start') ? 'Select Start Time' : 'Select End Time'}
                   </Text>
                   <TouchableOpacity onPress={() => setActivePicker(null)}>
                     <Text style={{ color: theme.primary, fontSize: 16, fontWeight: '700' }}>Cancel</Text>
                   </TouchableOpacity>
                </View>
                
                <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator={true}>
                  {ALL_TIMES.map((timeStr) => {
                    return (
                      <TouchableOpacity 
                        key={timeStr} 
                        style={styles.timeSlotBtn}
                        onPress={() => {
                          if (activePicker === 'nnStart') setNnStart(timeStr);
                          if (activePicker === 'nnEnd') setNnEnd(timeStr);
                          if (activePicker === 'bonusStart') setBonusStart(timeStr);
                          if (activePicker === 'bonusEnd') setBonusEnd(timeStr);
                          setActivePicker(null);
                        }}
                      >
                        <Text style={styles.timeSlotText}>{timeStr}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
           </View>
        </Modal>
      ) : null}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0F0D',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    padding: 16,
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
    paddingLeft: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  input: {
    flex: 1,
    flexShrink: 1,
    minWidth: 0,
    color: '#FFF',
    fontSize: 14,
    height: 54,
  },
  priorityContainer: {
    flexDirection: 'row',
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255,255,255,0.1)',
    height: 54,
    alignItems: 'center',
    paddingHorizontal: 4,
    flexShrink: 0,
  },
  priorityPill: {
    paddingHorizontal: 4,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
    marginHorizontal: 1,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  timePickerCard: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  timePickerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  timeSlotBtn: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 8,
    alignItems: 'center',
  },
  timeSlotText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
