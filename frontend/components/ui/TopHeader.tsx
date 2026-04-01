import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useNavigation } from 'expo-router';
import { useAppTheme } from '@/hooks/use-app-theme';

interface TopHeaderProps {
  title?: string;
  showBack?: boolean;
}

export function TopHeader({ title, showBack = true }: TopHeaderProps) {
  const router = useRouter();
  const navigation = useNavigation();
  const theme = useAppTheme();

  // Determine if we can go back.
  const canGoBack = navigation.canGoBack();

  const handleBack = () => {
    if (canGoBack) {
      router.back();
    } else {
      // If we can't go back, we might be at a root tab screen. 
      // User request was "at every screen", so we'll just not do anything 
      // or optionally redirect to a welcome/landing if appropriate.
      // For now, let's just make it a no-op if canGoBack is false.
    }
  };

  if (!showBack && !title) return null;

  return (
    <View style={styles.container}>
      {showBack && (
        <TouchableOpacity 
          onPress={handleBack} 
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={theme.text} />
          {Platform.OS === 'ios' && (
            <Text style={[styles.backText, { color: theme.text }]}>Back</Text>
          )}
        </TouchableOpacity>
      )}
      {title && (
        <View style={styles.titleContainer}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
            {title}
          </Text>
        </View>
      )}
      {/* Spacer to balance the layout if title is centered */}
      {showBack && <View style={styles.spacer} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    marginLeft: -8, // Offset padding for better alignment
  },
  backText: {
    fontSize: 17,
    marginLeft: 4,
  },
  titleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  spacer: {
    width: 60, // Approximate width of the back button to center title
  },
});
