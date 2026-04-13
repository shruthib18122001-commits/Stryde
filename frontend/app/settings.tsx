import { useAuth } from "@/context/AuthContext";
import { useAppTheme } from "@/hooks/use-app-theme";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  ImageBackground,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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
  const { user, logout, settings, loadSettings, saveSettings } = useAuth();

  const activeHabitsCount = user?.habits?.length ?? 0;

  const [twoFactor, setTwoFactor] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(true);
  const [streakReminders, setStreakReminders] = useState(true);
  const [xpRewardsAlerts, setXpRewardsAlerts] = useState(true);
  const [aiCoachMessages, setAiCoachMessages] = useState(true);

  useEffect(() => {
    if (!user) return;

    loadSettings().catch((err) => {
      console.error("Failed to load settings:", err);
    });
  }, [user]);

  useEffect(() => {
    if (!settings) return;

    setTwoFactor(settings.twoFactor);
    setPushNotifications(settings.pushNotifications);
    setStreakReminders(settings.streakReminders);
    setXpRewardsAlerts(settings.xpRewardsAlerts);
    setAiCoachMessages(settings.aiCoachMessages);
  }, [settings]);

  const persistSettings = async (next: {
    twoFactor?: boolean;
    pushNotifications?: boolean;
    streakReminders?: boolean;
    xpRewardsAlerts?: boolean;
    aiCoachMessages?: boolean;
  }) => {
    await saveSettings({
      twoFactor: next.twoFactor ?? twoFactor,
      pushNotifications: next.pushNotifications ?? pushNotifications,
      streakReminders: next.streakReminders ?? streakReminders,
      xpRewardsAlerts: next.xpRewardsAlerts ?? xpRewardsAlerts,
      aiCoachMessages: next.aiCoachMessages ?? aiCoachMessages,
      focusGoalHours: settings?.focusGoalHours ?? 4,
      sleepGoalHours: settings?.sleepGoalHours ?? 8,
    });
  };

  const bgImageSource =
    user?.gender === "male"
      ? require("@/assets/images/header-bg-blue.png")
      : require("@/assets/images/header-bg.png");

  const handleSignOut = () => {
    if (Platform.OS === "web") {
      if (window.confirm("Are you sure you want to sign out?")) {
        logout();
        router.replace("/login");
      }
    } else {
      Alert.alert(
        "Sign Out",
        "Are you sure you want to sign out?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Sign Out",
            style: "destructive",
            onPress: () => {
              logout();
              router.replace("/login");
            },
          },
        ],
        { cancelable: true },
      );
    }
  };

  const noop = () => {};

  const NavRow = ({
    icon,
    label,
    value,
    destructive,
    showChevron = true,
    onPress,
  }: NavRowProps) => (
    <TouchableOpacity
      style={st.row}
      activeOpacity={0.65}
      onPress={onPress ?? noop}
      disabled={!onPress}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={20}
          color="rgba(255,255,255,0.6)"
          style={st.rowIcon}
        />
      ) : (
        <View style={st.rowIconSpacer} />
      )}
      <Text style={[st.rowLabel, destructive && st.rowLabelDestructive]}>
        {label}
      </Text>
      {value != null && value !== "" && (
        <Text style={st.rowValue} numberOfLines={1}>
          {value}
        </Text>
      )}
      {showChevron && (
        <Ionicons
          name="chevron-forward"
          size={16}
          color="rgba(255,255,255,0.25)"
        />
      )}
    </TouchableOpacity>
  );

  const ToggleRow = ({ icon, label, value, onValueChange }: ToggleRowProps) => (
    <View style={st.row}>
      {icon ? (
        <Ionicons
          name={icon}
          size={20}
          color="rgba(255,255,255,0.6)"
          style={st.rowIcon}
        />
      ) : (
        <View style={st.rowIconSpacer} />
      )}
      <Text style={st.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{
          false: "rgba(255,255,255,0.15)",
          true: theme.primary + "99",
        }}
        thumbColor={value ? theme.primary : "rgba(255,255,255,0.85)"}
        ios_backgroundColor="rgba(255,255,255,0.15)"
      />
    </View>
  );

  const SectionCard = ({ children }: { children: React.ReactNode }) => (
    <View style={[st.glassCard, { marginHorizontal: 20 }]}>{children}</View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#0A0F0D" }}>
      <ImageBackground
        source={bgImageSource}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      />
      <LinearGradient
        colors={[
          "rgba(10,20,14,0.3)",
          "rgba(10,18,14,0.55)",
          "rgba(8,16,12,0.82)",
        ]}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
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
            <ToggleRow
              icon="shield-checkmark-outline"
              label="Two-Factor Authentication"
              value={twoFactor}
              onValueChange={async (v) => {
                setTwoFactor(v);
                try {
                  await persistSettings({ twoFactor: v });
                } catch (err) {
                  console.error("Failed to save settings:", err);
                  Alert.alert("Error", "Failed to save settings");
                  setTwoFactor(!v);
                }
              }}
            />
          </SectionCard>

          <Text style={st.sectionHeading}>NOTIFICATIONS</Text>
          <SectionCard>
            <ToggleRow
              icon="notifications-outline"
              label="Push Notifications"
              value={pushNotifications}
              onValueChange={async (v) => {
                setPushNotifications(v);
                try {
                  await persistSettings({ pushNotifications: v });
                } catch (err) {
                  console.error("Failed to save settings:", err);
                  Alert.alert("Error", "Failed to save settings");
                  setPushNotifications(!v);
                }
              }}
            />
            <View style={st.divider} />
            <ToggleRow
              icon="flame-outline"
              label="Streak Reminders"
              value={streakReminders}
              onValueChange={async (v) => {
                setStreakReminders(v);
                try {
                  await persistSettings({ streakReminders: v });
                } catch (err) {
                  console.error("Failed to save settings:", err);
                  Alert.alert("Error", "Failed to save settings");
                  setStreakReminders(!v);
                }
              }}
            />
            <View style={st.divider} />
            <ToggleRow
              icon="trophy-outline"
              label="XP & Rewards Alerts"
              value={xpRewardsAlerts}
              onValueChange={async (v) => {
                setXpRewardsAlerts(v);
                try {
                  await persistSettings({ xpRewardsAlerts: v });
                } catch (err) {
                  console.error("Failed to save settings:", err);
                  Alert.alert("Error", "Failed to save settings");
                  setXpRewardsAlerts(!v);
                }
              }}
            />
            <View style={st.divider} />
            <ToggleRow
              icon="chatbubbles-outline"
              label="AI Coach Messages"
              value={aiCoachMessages}
              onValueChange={async (v) => {
                setAiCoachMessages(v);
                try {
                  await persistSettings({ aiCoachMessages: v });
                } catch (err) {
                  console.error("Failed to save settings:", err);
                  Alert.alert("Error", "Failed to save settings");
                  setAiCoachMessages(!v);
                }
              }}
            />
          </SectionCard>

          <Text style={st.sectionHeading}>HABITS & GOALS</Text>
          <SectionCard>
            <NavRow
              icon="repeat-outline"
              label="Manage Habits"
              value={`${activeHabitsCount} active`}
              onPress={noop}
            />
          </SectionCard>

          <TouchableOpacity
            style={st.signOutBtn}
            activeOpacity={0.7}
            onPress={handleSignOut}
          >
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
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  screenTitle: {
    color: "#FFF",
    fontSize: 28,
    fontWeight: "800",
    paddingHorizontal: 20,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  sectionHeading: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "800",
    marginTop: 28,
    marginBottom: 14,
    paddingHorizontal: 20,
    letterSpacing: 0.5,
  },
  glassCard: {
    backgroundColor: "rgba(15,22,18,0.7)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 4,
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    minHeight: 52,
  },
  rowIcon: {
    marginRight: 14,
    width: 22,
  },
  rowIconSpacer: {
    width: 36,
  },
  rowLabel: {
    flex: 1,
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
  rowLabelDestructive: {
    color: "#FCA5A5",
    fontWeight: "700",
  },
  rowValue: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
    fontWeight: "600",
    marginRight: 8,
    maxWidth: "46%",
    textAlign: "right",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
    marginLeft: 34,
  },
  signOutBtn: {
    marginHorizontal: 20,
    marginTop: 28,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.4)",
    backgroundColor: "rgba(239,68,68,0.1)",
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
  },
  signOutText: {
    color: "#FCA5A5",
    fontSize: 16,
    fontWeight: "700",
  },
});
