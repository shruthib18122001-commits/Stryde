import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';

export default function ProfileScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FFFFFF' }]}>
      <View style={styles.center}>
        <View style={[styles.avatar, { backgroundColor: theme.primary + '20', borderColor: theme.primary }]}>
          <Ionicons name="person" size={40} color={theme.primary} />
        </View>
        <Text style={[styles.name, { color: theme.text }]}>{user?.name ?? 'Your Name'}</Text>
        <Text style={[styles.sub, { color: theme.icon }]}>Growing Every Day</Text>

        <View style={[styles.statsRow, { borderColor: theme.border }]}>
          <View style={styles.stat}>
            <Text style={[styles.statVal, { color: theme.text }]}>{user?.habits?.length ?? 0}</Text>
            <Text style={[styles.statLabel, { color: theme.icon }]}>Total Habits</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statVal, { color: theme.text }]}>0</Text>
            <Text style={[styles.statLabel, { color: theme.icon }]}>Days Logged</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <View style={styles.stat}>
            <Text style={[styles.statVal, { color: theme.text }]}>0</Text>
            <Text style={[styles.statLabel, { color: theme.icon }]}>Streak</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  avatar: {
    width: 90, height: 90, borderRadius: 45,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, marginBottom: 4,
  },
  name: { fontSize: 22, fontWeight: '800' },
  sub: { fontSize: 14, fontWeight: '500', marginBottom: 16 },
  statsRow: {
    flexDirection: 'row',
    borderWidth: 1, borderRadius: 18,
    padding: 20, marginTop: 8, width: '100%',
  },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statVal: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', textAlign: 'center' },
  divider: { width: 1, height: '100%' },
});
