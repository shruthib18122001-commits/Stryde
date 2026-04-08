import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Platform,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';

type NavRowProps = {
  icon?: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  destructive?: boolean;
  showChevron?: boolean;
  onPress?: () => void;
};

type ToggleRowProps = {
  icon?: keyof typeof Ionicons.glyphMap;
  label: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
};

export default function SettingsScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { user, logout } = useAuth();

  const activeHabitsCount = user?.habits?.length ?? 0;

  const [twoFactor, setTwoFactor] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [streakReminders, setStreakReminders] = useState(true);
  const [xpRewardsAlerts, setXpRewardsAlerts] = useState(true);
  const [aiCoachMessages, setAiCoachMessages] = useState(true);

  const bgImageSource = user?.gender === 'male'
    ? require('@/assets/images/header-bg-blue.png')
    : require('@/assets/images/header-bg.png');

  const handleSignOut = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        logout();
        router.replace('/login');
      }
    } else {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            logout();
            router.replace('/login');
          },
        },
      ], { cancelable: true });
    }
  };

  const noop = () => {};

  const NavRow = ({ icon, label, value, destructive, showChevron = true, onPress }: NavRowProps) => (
    <TouchableOpacity
      style={st.row}
      activeOpacity={0.65}
      onPress={onPress ?? noop}
      disabled={!onPress}
    >
      {icon ? (
        <Ionicons name={icon} size={20} color="rgba(255,255,255,0.6)" style={st.rowIcon} />
      ) : (
        <View style={st.rowIconSpacer} />
      )}
      <Text style={[st.rowLabel, destructive && st.rowLabelDestructive]}>{label}</Text>
      {value != null && value !== '' && (
        <Text style={st.rowValue} numberOfLines={1}>
          {value}
        </Text>
      )}
      {showChevron && (
        <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.25)" />
      )}
    </TouchableOpacity>
  );

  const ToggleRow = ({ icon, label, value, onValueChange }: ToggleRowProps) => (
    <View style={st.row}>
      {icon ? (
        <Ionicons name={icon} size={20} color="rgba(255,255,255,0.6)" style={st.rowIcon} />
      ) : (
        <View style={st.rowIconSpacer} />
      )}
      <Text style={st.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: 'rgba(255,255,255,0.15)', true: theme.primary + '99' }}
        thumbColor={value ? theme.primary : 'rgba(255,255,255,0.85)'}
        ios_backgroundColor="rgba(255,255,255,0.15)"
      />
    </View>
  );

  const SectionCard = ({ children }: { children: React.ReactNode }) => (
    <View style={[st.glassCard, { marginHorizontal: 20 }]}>{children}</View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: '#0A0F0D' }}>
      <ImageBackground source={bgImageSource} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(10,20,14,0.3)', 'rgba(10,18,14,0.55)', 'rgba(8,16,12,0.82)']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
          <View style={st.topBar}>
            <TouchableOpacity onPress={() => router.back()} style={st.backBtn}>
              <Ionicons name="arrow-back" size={22} color="#FFF" />
            </TouchableOpacity>
          </View>

          <Text style={st.screenTitle}>Settings</Text>

          <Text style={st.sectionHeading}>ACCOUNT</Text>
          <SectionCard>
            <NavRow icon="person-outline" label="Edit Profile" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="key-outline" label="Change Password" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="mail-outline" label="Change Email" onPress={noop} />
            <View style={st.divider} />
            <ToggleRow icon="shield-checkmark-outline" label="Two-Factor Authentication" value={twoFactor} onValueChange={setTwoFactor} />
            <View style={st.divider} />
            <NavRow icon="logo-google" label="Connected Accounts" value="Google ✓" showChevron={false} onPress={noop} />
          </SectionCard>

          <Text style={st.sectionHeading}>NOTIFICATIONS</Text>
          <SectionCard>
            <ToggleRow icon="notifications-outline" label="Push Notifications" value={pushNotifications} onValueChange={setPushNotifications} />
            <View style={st.divider} />
            <ToggleRow icon="flame-outline" label="Streak Reminders" value={streakReminders} onValueChange={setStreakReminders} />
            <View style={st.divider} />
            <ToggleRow icon="trophy-outline" label="XP & Rewards Alerts" value={xpRewardsAlerts} onValueChange={setXpRewardsAlerts} />
            <View style={st.divider} />
            <ToggleRow icon="chatbubbles-outline" label="AI Coach Messages" value={aiCoachMessages} onValueChange={setAiCoachMessages} />
            <View style={st.divider} />
            <NavRow icon="moon-outline" label="Quiet Hours" value="10 PM - 7 AM" onPress={noop} />
          </SectionCard>

          <Text style={st.sectionHeading}>HABITS & GOALS</Text>
          <SectionCard>
            <NavRow icon="repeat-outline" label="Manage Habits" value={`${activeHabitsCount} active`} onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="list-outline" label="Daily Task Limit" value="10 tasks" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="sunny-outline" label="Preferred Focus Times" value="Morning, Evening" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="flag-outline" label="Streak Goal" value="30 days" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="analytics-outline" label="Weekly XP Target" value="1,000 XP" onPress={noop} />
          </SectionCard>

          <Text style={st.sectionHeading}>APPEARANCE</Text>
          <SectionCard>
            <NavRow icon="color-palette-outline" label="Theme" value="Navy (Default)" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="apps-outline" label="App Icon" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="text-outline" label="Text Size" value="Medium" onPress={noop} />
          </SectionCard>

          <Text style={st.sectionHeading}>PRIVACY & DATA</Text>
          <SectionCard>
            <NavRow icon="document-text-outline" label="Privacy Policy" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="reader-outline" label="Terms of Service" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="download-outline" label="Download My Data" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="trash-outline" label="Delete Account" destructive onPress={noop} />
          </SectionCard>

          <Text style={st.sectionHeading}>SUPPORT</Text>
          <SectionCard>
            <NavRow icon="help-circle-outline" label="Help Centre" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="send-outline" label="Send Feedback" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="star-outline" label="Rate Baseline" onPress={noop} />
            <View style={st.divider} />
            <NavRow icon="information-circle-outline" label="App Version" value="v1.0.0" showChevron={false} />
          </SectionCard>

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
  screenTitle: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '800',
    paddingHorizontal: 20,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  sectionHeading: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 28,
    marginBottom: 14,
    paddingHorizontal: 20,
    letterSpacing: 0.5,
  },
  glassCard: {
    backgroundColor: 'rgba(15,22,18,0.7)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    minHeight: 52,
  },
  rowIcon: {
    marginRight: 14,
    width: 22,
  },
  rowIconSpacer: {
    width: 22 + 14,
  },
  rowLabel: {
    flex: 1,
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  rowLabelDestructive: {
    color: '#FCA5A5',
    fontWeight: '700',
  },
  rowValue: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
    fontWeight: '600',
    marginRight: 8,
    maxWidth: '46%',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginLeft: 34,
  },
  signOutBtn: {
    marginHorizontal: 20,
    marginTop: 28,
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
