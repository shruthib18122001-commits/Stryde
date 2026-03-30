import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function CoachScreen() {
  const theme = useAppTheme();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FFFFFF' }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Coach</Text>
        <Text style={[styles.sub, { color: theme.icon }]}>Your AI performance partner</Text>
      </View>
      <View style={styles.center}>
        <View style={[styles.iconWrap, { backgroundColor: theme.primary + '18' }]}>
          <Ionicons name="chatbubble-outline" size={48} color={theme.primary} />
        </View>
        <Text style={[styles.comingTitle, { color: theme.text }]}>Coming Soon</Text>
        <Text style={[styles.comingBody, { color: theme.icon }]}>
          Your AI coach will analyse your patterns and give you personalised insights and nudges.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 24, paddingTop: 28, marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 4 },
  sub:   { fontSize: 14, fontWeight: '500' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 16 },
  iconWrap: { width: 88, height: 88, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  comingTitle: { fontSize: 20, fontWeight: '800' },
  comingBody: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
});
