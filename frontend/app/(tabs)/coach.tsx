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
  ImageBackground,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/hooks/use-app-theme';

// Define the API URL
// In development, we use local network IP or localhost depending on the environment
// For web/simulator:
const API_URL = 'http://localhost:3000/api/coach/chat';

type Message = {
  id: string;
  role: 'ai' | 'user';
  text: string;
};

export default function CoachScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 'init_1', 
      role: 'ai', 
      text: "I'm your AI Performance Coach. I can help adjust your priorities, explain task rankings, and provide strategic guidance." 
    }
  ]);
  const [quickReplies, setQuickReplies] = useState<string[]>(['I\'m tired', 'Reschedule', 'Why this first?']);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // Scroll to bottom when messages change
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMsg: Message = { id: 'u_' + Date.now(), role: 'user', text: text.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setQuickReplies([]); // Clear quick replies while typing
    setIsTyping(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text.trim(),
          history: messages,
          userId: user?.id || 'unknown'
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.message) {
        setMessages(prev => [...prev, data.message]);
        if (data.quickReplies) {
          setQuickReplies(data.quickReplies);
        }
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        id: 'err_' + Date.now(), 
        role: 'ai', 
        text: "I'm having trouble connecting right now. Let's try again in a moment." 
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isAi = item.role === 'ai';
    
    if (isAi) {
      return (
        <View style={styles.aiMessageRow}>
          <View style={[styles.aiAvatar, { backgroundColor: theme.primary }]}>
            <Ionicons name="hardware-chip-outline" size={18} color="#FFF" />
          </View>
          <View style={[styles.messageBubble, styles.aiBubble]}>
            <Text style={styles.aiMessageText}>{item.text}</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.userMessageRow}>
        <View style={[styles.messageBubble, styles.userBubble, { backgroundColor: theme.primary }]}>
          <Text style={styles.userMessageText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  const renderQuickReplies = () => {
    if (quickReplies.length === 0) return null;
    return (
      <View style={styles.quickRepliesContainer}>
        {quickReplies.map((reply, idx) => (
          <TouchableOpacity 
            key={'qr_' + idx} 
            style={[styles.quickReplyPill, { 
              backgroundColor: theme.primary + '15',
              borderColor: theme.primary + '30' 
            }]}
            onPress={() => handleSend(reply)}
            activeOpacity={0.7}
          >
            <Text style={[styles.quickReplyText, { color: theme.primary }]}>{reply}</Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const bgImageSource = user?.gender === 'male'
    ? require('@/assets/images/header-bg-blue.png')
    : require('@/assets/images/header-bg.png');

  return (
    <View style={styles.container}>
      <ImageBackground source={bgImageSource} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(20,30,22,0.2)', 'rgba(15,25,18,0.65)', 'rgba(10,20,15,0.92)']}
        style={StyleSheet.absoluteFillObject}
      />
      {/* Custom Gradient Header */}
      <LinearGradient
        colors={[theme.primary, theme.primary + 'DE']} // Dynamic primary color
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[styles.header, { paddingTop: Math.max(insets.top, 20) }]}
      >
        <SafeAreaView edges={['top']} style={{ flex: 1, position: 'absolute' }} />
        
        <View style={styles.headerTopRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
            {Platform.OS === 'ios' && <Text style={styles.backText}>Back</Text>}
          </TouchableOpacity>
          <View style={styles.previewTag}>
            <Text style={styles.previewText}>Preview</Text>
          </View>
        </View>

        <View style={styles.headerContent}>
          <View style={styles.headerIconContainer}>
            <Ionicons name="sparkles" size={24} color="#FFF" />
          </View>
          <Text style={styles.headerTitle}>AI Performance Coach</Text>
        </View>
        <Text style={styles.headerSubtitle}>Adaptive coaching based on your habits</Text>
      </LinearGradient>

      {/* Chat Area */}
      <KeyboardAvoidingView 
        style={styles.chatArea} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0} // Adjust based on bottom tab height
      >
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
                    <Ionicons name="hardware-chip-outline" size={18} color="#FFF" />
                  </View>
                  <View style={[styles.messageBubble, styles.aiBubble, { width: 60, alignItems: 'center' }]}>
                    <ActivityIndicator size="small" color="#666" />
                  </View>
                </View>
              )}
              {renderQuickReplies()}
            </View>
          )}
        />

        {/* Bottom Input Area */}
        <View style={[styles.inputContainer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              placeholder="Ask me anything..."
              placeholderTextColor="#999"
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={300}
            />
          </View>
          <TouchableOpacity 
            style={[styles.sendButton, { 
              backgroundColor: theme.primary,
              opacity: inputText.trim() ? 1 : 0.5 
            }]} 
            onPress={() => handleSend(inputText)}
            activeOpacity={0.7}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={18} color="#FFF" style={{ marginLeft: 3 }} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  
  // Custom Header Styles
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    zIndex: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    minHeight: 44,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: -8,
    padding: 8,
  },
  backText: {
    color: '#FFF',
    fontSize: 17,
    fontWeight: '600',
    marginLeft: 4,
  },
  previewTag: {
    backgroundColor: 'rgba(0,0,0,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  previewText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 4,
  },
  headerIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '800',
    flex: 1,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
  },

  // Chat Area
  chatArea: {
    flex: 1,
  },
  messageList: {
    padding: 20,
    paddingBottom: 10,
  },
  
  // Message Bubbles
  aiMessageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    maxWidth: '90%',
  },
  aiAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 4,
  },
  messageBubble: {
    padding: 16,
    borderRadius: 18,
    flexShrink: 1, // Crucial for text wrapping inside a flex row
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3 },
      android: { elevation: 2 },
      web: { boxShadow: '0 1px 3px rgba(0,0,0,0.05)' } as any,
    }),
  },
  aiBubble: {
    backgroundColor: 'rgba(20, 28, 22, 0.85)',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  aiMessageText: {
    fontSize: 15,
    color: '#FFF',
    lineHeight: 22,
  },
  
  userMessageRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 16,
  },
  userBubble: {
    borderTopRightRadius: 4,
    maxWidth: '80%',
  },
  userMessageText: {
    fontSize: 15,
    color: '#FFFFFF',
    lineHeight: 22,
  },

  // Quick Replies
  quickRepliesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
    paddingLeft: 44, // Align with AI text
    marginBottom: 20,
  },
  quickReplyPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  quickReplyText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Input Area
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: 'rgba(15,22,18,0.9)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    minHeight: 44,
    maxHeight: 120,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginRight: 10,
  },
  textInput: {
    fontSize: 15,
    color: '#FFF',
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2, // aligns mostly with bottom of input
  },
});
