import React from 'react';
import { View, Text, StyleSheet, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { TopHeader } from '@/components/ui/TopHeader';

export default function SchedulerScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();

  const bgImageSource = user?.gender === 'male'
    ? require('@/assets/images/header-bg-blue.png')
    : require('@/assets/images/header-bg.png');

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0F0D' }}>
      <ImageBackground source={bgImageSource} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(20,30,22,0.2)', 'rgba(15,25,18,0.65)', 'rgba(10,20,15,0.92)']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={{ flex: 1 }}>
        <TopHeader />
        <View style={styles.header}>
          <Text style={[styles.title, { color: '#FFF' }]}>Scheduler</Text>
          <Text style={[styles.sub, { color: 'rgba(255,255,255,0.6)' }]}>Plan your day</Text>
        </View>
        <View style={styles.center}>
          <View style={[styles.iconWrap, { backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }]}>
            <Ionicons name="calendar-outline" size={48} color={theme.primary} />
          </View>
          <Text style={[styles.comingTitle, { color: '#FFF' }]}>Coming Soon</Text>
          <Text style={[styles.comingBody, { color: 'rgba(255,255,255,0.6)' }]}>
            Schedule your habits across the week and build a structured daily routine.
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 24, paddingTop: 8, marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '800', marginBottom: 4 },
  sub:   { fontSize: 14, fontWeight: '500' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, gap: 16 },
  iconWrap: { width: 88, height: 88, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  comingTitle: { fontSize: 20, fontWeight: '800' },
  comingBody: { fontSize: 14, textAlign: 'center', lineHeight: 22 },
});
