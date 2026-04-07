import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withSequence, 
  withDelay,
  runOnJS
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';

import { useNotifications } from '@/context/NotificationContext';

const { width } = Dimensions.get('window');

// Keep dummy triggers around just in case some rogue files rely on them
export const triggerAlert = () => {};
export const triggerCelebration = () => {};

export const CelebrationOverlay = () => {
  const { activeAlert, clearAlert } = useNotifications();
  const [visible, setVisible] = useState(false);
  
  const translateY = useSharedValue(-200);
  const scale = useSharedValue(0.8);

  // Manual dismiss helper
  const handleAction = (action?: () => void) => {
    if (action) action();
    // Start dismiss animation immediately when action is performed
    scale.value = withSpring(0.8);
    translateY.value = withSpring(-200, { damping: 12, stiffness: 100 }, (finished) => {
      if (finished) {
        runOnJS(setVisible)(false);
        runOnJS(clearAlert)();
      }
    });
  };

  useEffect(() => {
    if (activeAlert) {
      setVisible(true);
      
      if (activeAlert.type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
      
      if (activeAlert.isInteractive) {
        // Interactive alerts stay on screen
        scale.value = withSpring(1);
        translateY.value = withSpring(80, { damping: 12, stiffness: 100 });
      } else {
        // Standard non-interactive alerts animate In and Out sequentially
        scale.value = withSequence(
          withSpring(1),
          withDelay(4500, withSpring(0.8))
        );

        translateY.value = withSequence(
          withSpring(80, { damping: 12, stiffness: 100 }),
          withDelay(4500, withSpring(-200, {}, (finished) => {
            if (finished) {
              runOnJS(setVisible)(false);
              runOnJS(clearAlert)();
            }
          }))
        );
      }
    } else {
      setVisible(false);
      translateY.value = -200;
    }
  }, [activeAlert]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value }
    ],
  }));

  if (!activeAlert || !visible) return null;

  return (
    <Animated.View 
      style={[styles.container, animatedStyle]} 
      pointerEvents={activeAlert.isInteractive ? "auto" : "none"}
    >
      <BlurView intensity={80} tint="light" style={styles.blurContainer}>
        {/* Main Content Area */}
        <View style={styles.contentRow}>
          {/* Avatar Area */}
          <View style={styles.avatarContainer}>
             <Image 
               source={require('@/assets/images/robot_avatar.png')}
               style={styles.avatarImage}
               contentFit="contain"
             />
          </View>

          {/* Text Area */}
          <View style={styles.textContainer}>
            <Text style={styles.title}>{activeAlert.title}</Text>
            <Text style={styles.subtitle} numberOfLines={2}>{activeAlert.message}</Text>
          </View>
        </View>

        {/* Interactive Buttons */}
        {activeAlert.isInteractive && (
          <View style={styles.actionRow}>
            {activeAlert.primaryAction && (
              <TouchableOpacity 
                style={styles.primaryBtn} 
                onPress={() => handleAction(activeAlert.primaryAction?.onPress)}
                activeOpacity={0.8}
              >
                <Ionicons name="checkmark" size={16} color="#FFF" style={{marginRight: 6}} />
                <Text style={styles.primaryBtnText}>{activeAlert.primaryAction.label}</Text>
              </TouchableOpacity>
            )}

            {activeAlert.secondaryAction && (
              <TouchableOpacity 
                style={styles.secondaryBtn} 
                onPress={() => handleAction(activeAlert.secondaryAction?.onPress)}
                activeOpacity={0.8}
              >
                <Ionicons name="time-outline" size={16} color="#333" style={{marginRight: 6}} />
                <Text style={styles.secondaryBtnText}>{activeAlert.secondaryAction.label}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </BlurView>
    </Animated.View>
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
  blurContainer: {
    width: width * 0.9,
    padding: 20,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 60,
    height: 60,
    marginRight: 16,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#1E293B',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6,
  },
  subtitle: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 12,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    borderRadius: 16,
  },
  primaryBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.06)',
    paddingVertical: 12,
    borderRadius: 16,
  },
  secondaryBtnText: {
    color: '#333',
    fontSize: 15,
    fontWeight: '700',
  },
});
