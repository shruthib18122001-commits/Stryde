import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, Modal } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withSequence, 
  withDelay,
  runOnJS
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

// Global event emitter system for alerts
type AlertType = 'success' | 'info';
export type AlertEvent = { title: string; message: string; type: AlertType };
type AlertListener = (event: AlertEvent) => void;
const listeners = new Set<AlertListener>();

export const triggerAlert = (title: string, message: string, type: AlertType = 'success') => {
  listeners.forEach(listener => listener({ title, message, type }));
};

// Backwards compatibility for ScheduleContext
export const triggerCelebration = (taskName: string) => {
  triggerAlert('Hurray you completed this task...', `proceed to next one: ${taskName}`, 'success');
};

export const CelebrationOverlay = () => {
  const [activeAlert, setActiveAlert] = useState<AlertEvent | null>(null);
  const [visible, setVisible] = useState(false);
  
  const translateY = useSharedValue(-200);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    const handleAlert = (event: AlertEvent) => {
      setActiveAlert(event);
      setVisible(true);
      
      if (event.type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
      
      // Animate In
      scale.value = withSpring(1);
      translateY.value = withSpring(80, { damping: 12, stiffness: 100 });
      
      // Animate Out after 4.5 seconds
      translateY.value = withDelay(4500, withSpring(-200, {}, () => {
        runOnJS(setVisible)(false);
        runOnJS(setActiveAlert)(null);
      }));
    };

    listeners.add(handleAlert);
    return () => {
      listeners.delete(handleAlert);
    };
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value }
    ],
  }));

  if (!activeAlert || !visible) return null;

  return (
    <Modal transparent visible={visible} animationType="none" pointerEvents="none">
      <Animated.View style={[styles.container, animatedStyle]}>
        <LinearGradient
          colors={activeAlert.type === 'success' ? ['#10B981', '#059669'] : ['#3B82F6', '#2563EB']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.toast}
        >
          <View style={styles.iconContainer}>
            <Ionicons name={activeAlert.type === 'success' ? "trophy" : "notifications"} size={24} color="#FFF" />
          </View>
          <View style={styles.textContainer}>
            <Text style={styles.title}>{activeAlert.title}</Text>
            <Text style={styles.subtitle} numberOfLines={2}>{activeAlert.message}</Text>
          </View>
        </LinearGradient>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    width: '100%',
    alignItems: 'center',
    zIndex: 1000,
    elevation: 10,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    width: width * 0.9,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 13,
    fontWeight: '500',
  },
});
