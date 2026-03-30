import React from 'react';
import { StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, View } from 'react-native';
import { useAppTheme } from '@/hooks/use-app-theme';

interface SecondaryButtonProps extends TouchableOpacityProps {
  title: string;
}

export const SecondaryButton: React.FC<SecondaryButtonProps> = ({ title, style, ...props }) => {
  const theme = useAppTheme();

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: theme.background, borderColor: theme.primary }, style]}
      activeOpacity={0.8}
      {...props}
    >
      <View style={styles.contentContainer}>
        <Text style={[styles.text, { color: theme.primary }]}>{title}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16, // Nice rounded corners as seen in the mockup
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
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
});
