import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform, 
  FlatList,
  ActivityIndicator,
  Modal,
  Dimensions,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useCoach } from '@/context/CoachContext';
import { useSchedule, Task } from '@/context/ScheduleContext';
import { usePlan } from '@/context/PlanContext';
import { formatTimeSlot } from '@/utils/time';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000';
const API_URL = `${API_BASE_URL}/api/coach/chat`;

type Message = {
  id: string;
  role: 'ai' | 'user';
  text: string;
  metadata?: {
    suggestedTasks?: Task[];
  };
};

export function AICoachOverlay() {
  const theme = useAppTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { isChatOpen, setIsChatOpen, optimizationContext, clearOptimizationContext } = useCoach();
  const { setTasks, tasks: scheduleTasks } = useSchedule();
  const { moodScore, todaysPlan } = usePlan();
  
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 'init_1', 
      role: 'ai', 
      text: "I'm your AI Performance Coach. I'm here 24/7 to help you dominate your schedule!" 
    }
  ]);
  const [quickReplies, setQuickReplies] = useState<string[]>(['Help me refocus', 'Daily brief', 'Priority check']);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const flatListRef = useRef<FlatList>(null);

  // Animation values
  const fabScale = useSharedValue(1);
  
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  useEffect(() => {
    if (isChatOpen) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 300);
    }
  }, [isChatOpen, messages, isTyping]);

  useEffect(() => {
    if (optimizationContext) {
      const taskList = optimizationContext.map((t: Task) => `- ${t.text} (${t.priority}${t.timeSlot ? ` @ ${t.timeSlot}` : ''})`).join('\n');
      handleSend(`Optimize my plan:\n${taskList}`, true);
      clearOptimizationContext();
    }
  }, [optimizationContext]);

  const handleSend = async (text: string, isSystem = false) => {
    if (!text.trim() || isTyping) return;

    if (!isSystem) {
      const userMsg: Message = { id: 'u_' + Date.now(), role: 'user', text: text.trim() };
      setMessages(prev => [...prev, userMsg]);
    }
    setInputText('');
    setQuickReplies([]);
    setIsTyping(true);

    // Use the most current task list: AI plan takes precedence then schedule tasks
    const planForContext = todaysPlan.length > 0 ? todaysPlan : scheduleTasks;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text.trim(),
          history: messages,
          userId: user?.id || 'unknown',
          todaysPlan: planForContext,
          moodScore: moodScore ?? 2,
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.message) {
        setMessages(prev => [...prev, data.message]);
        if (data.quickReplies) setQuickReplies(data.quickReplies);
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        id: 'err_' + Date.now(), 
        role: 'ai', 
        text: "I'm having trouble connecting. Try again in a second." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleOpen = () => {
    if (!isChatOpen) {
      fabScale.value = withSpring(0.9, {}, () => {
        fabScale.value = withSpring(1);
      });
    }
    setIsChatOpen(!isChatOpen);
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isAi = item.role === 'ai';
    const suggested = item.metadata?.suggestedTasks;

    return (
      <View style={isAi ? styles.aiMessageRow : styles.userMessageRow}>
        {isAi && (
          <View style={[styles.aiAvatar, { backgroundColor: theme.primary }]}>
            <Ionicons name="sparkles" size={14} color="#FFF" />
          </View>
        )}
        <View style={isAi ? styles.aiBubbleContainer : styles.userBubbleContainer}>
          <View style={[
            styles.messageBubble, 
            isAi ? styles.aiBubble : [styles.userBubble, { backgroundColor: theme.primary }]
          ]}>
            <Text style={isAi ? styles.aiMessageText : styles.userMessageText}>{item.text}</Text>
          </View>

          {suggested && (
            <View style={styles.planCard}>
              <Text style={styles.planCardTitle}>AI Suggested Plan</Text>
              {suggested.map((t, idx) => (
                <View key={idx} style={styles.planItem}>
                  <Text style={styles.planItemText}>• {t.text}</Text>
                  <Text style={styles.planItemTime}>{formatTimeSlot(t.timeSlot)}</Text>
                </View>
              ))}
              <TouchableOpacity 
                style={[styles.applyPlanButton, { backgroundColor: theme.primary }]}
                onPress={() => {
                  setTasks(suggested);
                  setIsChatOpen(false);
                }}
              >
                <Text style={styles.applyPlanText}>APPLY AI PLAN</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (!user) return null;

  return (
    <>
      {/* Floating Button */}
      <Animated.View style={[
        styles.fabContainer, 
        { bottom: insets.bottom + 80, right: 20 },
        fabStyle
      ]}>
        <TouchableOpacity 
          style={[styles.fab, { backgroundColor: theme.primary }]} 
          onPress={toggleOpen}
          activeOpacity={0.8}
        >
          <Ionicons name="chatbubble-ellipses" size={28} color="#FFF" />
          <View style={styles.badge} />
        </TouchableOpacity>
      </Animated.View>

      {/* Chat Modal */}
      <Modal
        visible={isChatOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={toggleOpen}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.backdrop} onPress={toggleOpen} />
          
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            <LinearGradient
              colors={['#1E2320', '#141815']}
              style={styles.chatContainer}
            >
              {/* Header */}
              <View style={[styles.header, { borderBottomColor: theme.primary + '30' }]}>
                <View style={styles.headerInfo}>
                  <View style={[styles.headerIcon, { backgroundColor: theme.primary }]}>
                    <Ionicons name="sparkles" size={18} color="#FFF" />
                  </View>
                  <View>
                    <Text style={styles.headerTitle}>AI Performance Coach</Text>
                    <Text style={styles.headerStatus}>Online • Ready to help</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={toggleOpen} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color="rgba(255,255,255,0.6)" />
                </TouchableOpacity>
              </View>

              {/* Messages */}
              <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={item => item.id}
                renderItem={renderMessage}
                contentContainerStyle={styles.messageList}
                showsVerticalScrollIndicator={false}
                ListFooterComponent={() => (
                  <View>
                    {isTyping && (
                      <View style={styles.aiMessageRow}>
                        <View style={[styles.aiAvatar, { backgroundColor: theme.primary }]}>
                          <Ionicons name="sparkles" size={14} color="#FFF" />
                        </View>
                        <View style={[styles.messageBubble, styles.aiBubble, { width: 50, alignItems: 'center' }]}>
                          <ActivityIndicator size="small" color={theme.primary} />
                        </View>
                      </View>
                    )}
                    {quickReplies.length > 0 && !isTyping && (
                      <View style={styles.quickRepliesContainer}>
                        {quickReplies.map((reply, idx) => (
                          <TouchableOpacity 
                            key={idx} 
                            style={[styles.quickReplyPill, { borderColor: theme.primary + '40' }]}
                            onPress={() => handleSend(reply)}
                          >
                            <Text style={[styles.quickReplyText, { color: theme.primary }]}>{reply}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              />

              {/* Input */}
              <View style={[styles.inputArea, { paddingBottom: Math.max(insets.bottom, 20) }]}>
                <View style={styles.inputWrapper}>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Message your coach..."
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    value={inputText}
                    onChangeText={setInputText}
                    multiline
                  />
                  <TouchableOpacity 
                    style={[styles.sendButton, { 
                      backgroundColor: theme.primary,
                      opacity: inputText.trim() ? 1 : 0.5 
                    }]}
                    onPress={() => handleSend(inputText)}
                    disabled={!inputText.trim() || isTyping}
                  >
                    <Ionicons name="arrow-up" size={20} color="#FFF" />
                  </TouchableOpacity>
                </View>
              </View>
            </LinearGradient>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fabContainer: {
    position: 'absolute',
    zIndex: 999,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#FF3B30',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContent: {
    height: SCREEN_HEIGHT * 0.9,
    width: SCREEN_WIDTH,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
  },
  chatContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerStatus: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
  },
  closeButton: {
    padding: 4,
  },
  messageList: {
    padding: 20,
    paddingBottom: 40,
  },
  aiMessageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    width: '100%',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 2,
  },
  aiBubbleContainer: {
    flexShrink: 1, // CRITICAL: Allow container to shrink
    maxWidth: '85%', // Prevent bubble from touching the right edge
  },
  userBubbleContainer: {
    flex: 1,
    alignItems: 'flex-end',
    marginLeft: 40, // Provide space for AI avatar on the left if needed visually balanced
  },
  messageBubble: {
    padding: 16,
    borderRadius: 20,
  },
  aiBubble: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  aiMessageText: {
    color: '#FFF',
    fontSize: 16,
    lineHeight: 22,
  },
  userMessageRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 20,
    width: '100%',
  },
  userBubble: {
    borderTopRightRadius: 4,
  },
  userMessageText: {
    color: '#FFF',
    fontSize: 16,
    lineHeight: 22,
  },
  quickRepliesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    paddingLeft: 38,
  },
  quickReplyPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  quickReplyText: {
    fontSize: 13,
    fontWeight: '600',
  },
  inputArea: {
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.04)',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  textInput: {
    flex: 1,
    color: '#FFF',
    fontSize: 15,
    maxHeight: 100,
    paddingTop: 8,
    paddingBottom: 8,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  applyPlanButton: {
    marginTop: 12,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyPlanText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  planCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  planCardTitle: {
    color: '#FCD34D',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  planItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  planItemText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    flex: 1,
  },
  planItemTime: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 10,
  },
});
