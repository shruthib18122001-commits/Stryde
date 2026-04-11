import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ImageBackground,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { getCurrentLevel, getLevelProgress, computeStreak } from '@/utils/progress';

const ACHIEVEMENTS = [
  { id: '1', title: 'First Mission',  sub: 'Complete your first baseline habit', icon: '🎯', locked: false },
  { id: '2', title: 'Week Warrior',   sub: 'Maintain a 7-day streak',            icon: '🔥', locked: false },
  { id: '3', title: 'Early Bird',     sub: 'Complete 5 morning routines',         icon: '🌅', locked: false },
  { id: '4', title: 'Focus Master',   sub: 'Reach level 3',                       icon: '🔒', locked: true  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { user, logout } = useAuth();

  const levelXP = user?.xp ?? 0;
  const currentLevel = getCurrentLevel(levelXP);
  const streak = user?.streak ?? computeStreak(levelXP);
  const progressPercent = getLevelProgress(levelXP);

  const bgImageSource = user?.gender === 'male'
    ? require('@/assets/images/header-bg-blue.png')
    : require('@/assets/images/header-bg.png');

  const avatarSource = user?.gender === 'male'
    ? require('@/assets/images/avatar-male.png')
    : require('@/assets/images/avatar-female.png');

  const handleSignOut = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        logout(); router.replace('/login');
      }
    } else {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: () => { logout(); router.replace('/login'); } },
      ], { cancelable: true });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0F0D' }}>
      {/* Full-screen mountain background */}
      <ImageBackground source={bgImageSource} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(10,20,14,0.3)', 'rgba(10,18,14,0.55)', 'rgba(8,16,12,0.82)']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} bounces={false}>

          {/* ── Header: Back + Settings ── */}
          <View style={st.topBar}>
            <TouchableOpacity onPress={() => router.back()} style={st.backBtn}>
              <Ionicons name="arrow-back" size={22} color="#FFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push('/settings')}
              style={st.backBtn}
              accessibilityLabel="Open settings"
            >
              <Ionicons name="settings-outline" size={22} color="#FFF" />
            </TouchableOpacity>
          </View>

          <View style={st.heroRow}>
            <View style={st.avatarRing}>
              <Image source={avatarSource} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
            </View>
            <View style={st.heroText}>
              <Text style={st.heroName}>{user?.name || 'User Name'}</Text>
              <Text style={st.heroEmail}>
                {user?.email || `${user?.name?.split(' ')[0]?.toLowerCase() || 'user'}@baseline.app`}
              </Text>
            </View>
          </View>

          {/* ── Pills ── */}
          <View style={st.pillsRow}>
            <View style={st.pill}>
              <Text style={st.pillEmoji}>🔥</Text>
              <Text style={st.pillText}>{streak} day streak</Text>
            </View>
            <View style={[st.pill, { flex: 1 }]}> 
              <Ionicons name="shield-outline" size={14} color="#A3E635" style={{ marginRight: 6 }} />
              <View>
                <Text style={st.pillMicro}>{`LEVEL ${currentLevel.id}`}</Text>
                <Text style={st.pillText}>{currentLevel.name}</Text>
              </View>
            </View>
          </View>

          {/* ── XP Progress Card ── */}
          <View style={[st.glassCard, { marginHorizontal: 20, marginTop: 20 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, fontWeight: '600' }}>{`Level ${currentLevel.id} Progress`}</Text>
              <Text style={{ color: '#FDE047', fontSize: 14, fontWeight: '800' }}>{levelXP} / {currentLevel.xpToNext == null ? levelXP : currentLevel.xpRequired + currentLevel.xpToNext} XP</Text>
            </View>
            <View style={st.xpTrack}>
              <LinearGradient
                colors={['#FDE047', '#EAB308']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={[st.xpFill, { width: `${progressPercent}%` }]}
              />
            </View>
          </View>

          {/* ── Achievements ── */}
          <Text style={st.sectionTitle}>Achievements</Text>
          <View style={{ paddingHorizontal: 20, gap: 12 }}>
            {ACHIEVEMENTS.map((item) => (
              <View key={item.id} style={st.achieveCard}>
                <View style={[st.achieveIconBox, { opacity: item.locked ? 0.4 : 1 }]}>
                  <Text style={{ fontSize: 22 }}>{item.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[st.achieveTitle, { color: item.locked ? 'rgba(255,255,255,0.35)' : '#FFF' }]}>
                    {item.title}
                  </Text>
                  <Text style={st.achieveSub}>{item.sub}</Text>
                </View>
                {item.locked ? (
                  <Ionicons name="lock-closed" size={16} color="rgba(255,255,255,0.2)" />
                ) : (
                  <View style={st.checkBadge}>
                    <Ionicons name="checkmark-sharp" size={13} color="#FFF" />
                  </View>
                )}
              </View>
            ))}
          </View>

          {/* ── Settings ── */}
          <Text style={st.sectionTitle}>Settings</Text>
          <View style={[st.glassCard, { marginHorizontal: 20 }]}>
            {[
              { icon: 'settings-outline' as const, label: 'App Settings', href: '/settings' as const },
              { icon: 'disc-outline' as const, label: 'Manage Habits', href: '/settings' as const },
              { icon: 'ribbon-outline' as const, label: 'Privacy & Data', href: '/settings' as const },
            ].map((row, i, arr) => (
              <View key={row.label}>
                <TouchableOpacity
                  style={st.settingsRow}
                  activeOpacity={0.6}
                  onPress={() => router.push(row.href)}
                >
                  <Ionicons name={row.icon} size={20} color="rgba(255,255,255,0.6)" style={{ marginRight: 14 }} />
                  <Text style={st.settingsLabel}>{row.label}</Text>
                  <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.25)" />
                </TouchableOpacity>
                {i < arr.length - 1 && <View style={st.divider} />}
              </View>
            ))}
          </View>

          {/* ── Sign Out ── */}
          <TouchableOpacity style={st.signOutBtn} activeOpacity={0.7} onPress={handleSignOut}>
            <Text style={st.signOutText}>Sign Out</Text>
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const st = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 4,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 20,
  },
  avatarRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: '#FDE047',
    overflow: 'hidden',
    marginRight: 16,
    shadowColor: '#FDE047',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  heroText: { flex: 1 },
  heroName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFF',
    marginBottom: 4,
  },
  heroEmail: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.65)',
  },

  pillsRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20,30,22,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  pillEmoji: { fontSize: 15, marginRight: 6 },
  pillText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  pillMicro: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 1,
  },

  glassCard: {
    backgroundColor: 'rgba(15,22,18,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },

  xpTrack: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 5,
    overflow: 'hidden',
  },
  xpFill: {
    height: '100%',
    borderRadius: 5,
  },

  sectionTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 28,
    marginBottom: 14,
    paddingHorizontal: 20,
  },

  achieveCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30,22,12,0.8)',
    borderWidth: 1,
    borderColor: 'rgba(200,160,60,0.18)',
    borderRadius: 18,
    padding: 14,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  achieveIconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: 'rgba(200,140,30,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(200,140,30,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  achieveTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  achieveSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '500',
  },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },

  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  settingsLabel: {
    flex: 1,
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginLeft: 34,
  },

  signOutBtn: {
    marginHorizontal: 20,
    marginTop: 24,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.4)',
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: 'center',
  },
  signOutText: {
    color: '#FCA5A5',
    fontSize: 16,
    fontWeight: '700',
  },
});
