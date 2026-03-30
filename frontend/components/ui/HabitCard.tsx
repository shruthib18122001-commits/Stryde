import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/use-app-theme';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48 - 16) / 2; // 24 padding each side (48), 16 gap

interface HabitCardProps {
  iconName: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  tag: 'baseline' | 'bonus';
  selected: boolean;
  baseColor?: string;
  onSelect: () => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ 
  iconName, 
  title, 
  subtitle, 
  tag, 
  selected, 
  baseColor,
  onSelect 
}) => {
  const theme = useAppTheme();
  const activeColor = baseColor || theme.primary;

  // Specific colors mapped from the reference image for the pills
  const baselineBg = '#1E3A8A'; // Deep blue
  const baselineText = '#FFFFFF';
  
  const bonusBg = '#FBBF24'; // Warning yellow
  const bonusText = '#1E3A8A'; // Deep blue text

  const tagBg = tag === 'baseline' ? baselineBg : bonusBg;
  const tagColor = tag === 'baseline' ? baselineText : bonusText;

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
        <Ionicons name={iconName} size={20} color={selected ? activeColor : theme.icon} />
      </View>
      
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>{title}</Text>
      <Text style={[styles.subtitle, { color: theme.icon }]} numberOfLines={1}>{subtitle}</Text>

      <View style={[styles.tagContainer, { backgroundColor: tagBg }]}>
        <Text style={[styles.tagText, { color: tagColor }]}>{tag}</Text>
      </View>
      
      {/* Selection indication dot in the corner */}
      {selected && (
        <View style={[styles.selectedIndicator, { backgroundColor: activeColor }]}>
          <Ionicons name="checkmark" size={12} color="#FFF" />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: cardWidth,
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 16,
  },
  tagContainer: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'lowercase',
  },
  selectedIndicator: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
});
