import React, { useEffect } from 'react';
import { StyleSheet, Text, View, Modal, Animated, SafeAreaView } from 'react-native';

interface ToastProps {
  visible: boolean;
  message: string;
  type?: 'success' | 'error';
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ visible, message, type = 'error', onClose }) => {
  const slideAnimation = React.useRef(new Animated.Value(-150)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnimation, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 12, // Native bouncy feel
        speed: 14,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(slideAnimation, {
          toValue: -150,
          duration: 300,
          useNativeDriver: true,
        }).start(() => onClose());
      }, 3000); // Show for 3 seconds

      return () => clearTimeout(timer);
    }
  }, [visible, message]);

  if (!visible) return null;

  const isSuccess = type === 'success';

  return (
    <Modal transparent visible={visible} animationType="none" pointerEvents="none">
      <SafeAreaView style={styles.overlay} pointerEvents="none">
        <Animated.View style={[
          styles.popup, 
          { transform: [{ translateY: slideAnimation }] },
          isSuccess ? styles.popupSuccess : styles.popupError
        ]}>
          <Text style={[
            styles.text, 
            isSuccess ? styles.textSuccess : styles.textError
          ]}>
            {message}
          </Text>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-start', // Align to top
    alignItems: 'center',
    paddingTop: 16,
    paddingHorizontal: 16,
    zIndex: 9999,
  },
  popup: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 100, // Pill shape for modern notification look
    width: '100%',
    maxWidth: 350,
    borderWidth: 1,
    elevation: 10,
  },
  popupError: {
    backgroundColor: 'rgba(254, 242, 242, 0.95)', // Slightly transparent light red
    borderColor: 'rgba(239, 68, 68, 0.4)',
    shadowColor: '#EF4444', // Red glow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  popupSuccess: {
    backgroundColor: 'rgba(240, 253, 244, 0.95)', // Slightly transparent light green
    borderColor: 'rgba(34, 197, 94, 0.4)',
    shadowColor: '#22C55E', // Green glow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  textError: {
    color: '#B91C1C',
  },
  textSuccess: {
    color: '#15803D',
  },
});
