import React from 'react';
import { StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, View } from 'react-native';
import { useAppTheme } from '@/hooks/use-app-theme';
import { Ionicons } from '@expo/vector-icons'; // Assuming Expo provides vector icons

interface PrimaryButtonProps extends TouchableOpacityProps {
  title: string;
  showArrow?: boolean;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({ title, showArrow = false, style, ...props }) => {
  const theme = useAppTheme();

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: theme.primary }, style]}
      activeOpacity={0.8}
      {...props}
    >
      <View style={styles.contentContainer}>
        <Text style={[styles.text, { color: theme.primaryText }]}>{title}</Text>
        {showArrow && (
          <Ionicons name="arrow-forward" size={20} color={theme.primaryText} style={styles.icon} />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16, // Nice rounded corners as seen in the mockup
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '700', // Bold as in the mockup
    letterSpacing: 0.2,
  },
  icon: {
    marginLeft: 8,
  },
});
