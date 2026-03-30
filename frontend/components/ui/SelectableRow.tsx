import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/use-app-theme';

interface SelectableRowProps {
  iconName: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  selected: boolean;
  baseColor?: string;
  onSelect: () => void;
}

export const SelectableRow: React.FC<SelectableRowProps> = ({ 
  iconName, 
  title, 
  subtitle, 
  selected, 
  baseColor,
  onSelect 
}) => {
  const theme = useAppTheme();
  const activeColor = baseColor || theme.primary; // Fallback to primary if no specific color is provided

  return (
    <TouchableOpacity 
      activeOpacity={0.8}
      style={[
        styles.container, 
        { 
          backgroundColor: theme.secondary,
          borderColor: selected ? activeColor : theme.border,
          borderWidth: selected ? 2 : 1,
        }
      ]}
      onPress={onSelect}
    >
      <View style={[styles.iconContainer, { backgroundColor: theme.background }]}>
        <Ionicons name={iconName} size={24} color={selected ? activeColor : theme.icon} />
      </View>
      
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {subtitle && (
          <Text style={[styles.subtitle, { color: theme.icon }]}>{subtitle}</Text>
        )}
      </View>

      <View style={[
        styles.radio, 
        { borderColor: selected ? activeColor : theme.border }
      ]}>
        {selected && (
          <View style={[styles.radioDot, { backgroundColor: activeColor }]} />
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 16,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
