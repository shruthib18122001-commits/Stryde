import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { CustomInput } from '@/components/ui/CustomInput';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { TopHeader } from '@/components/ui/TopHeader';
import { Toast } from '@/components/ui/Toast';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

type Gender = 'female' | 'male' | 'prefer_not_to_say';

const GENDER_OPTIONS: { id: Gender; label: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { id: 'female', label: 'Female', icon: 'female', color: '#F0A175' },
  { id: 'male', label: 'Male', icon: 'male', color: '#438EA3' },
  { id: 'prefer_not_to_say', label: 'Prefer not to say', icon: 'person', color: '#7574B3' },
];

export default function SignupStep1() {
  const router = useRouter();
  const theme = Colors.default; // Use the default neutral theme for the signup screen (no user session yet)
  const { signup, isLoading } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('error');

  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const handleContinue = async () => {
    if (!name) { showToast('Please enter your name.'); return; }
    if (!email) { showToast('Please enter your email address.'); return; }
    if (!password) { showToast('Please create a password.'); return; }
    if (!age) { showToast('Please enter your age.'); return; }
    if (!gender) { showToast('Please select your gender to personalise your experience.'); return; }

    try {
      await signup({ name, email, password, gender });
      showToast('Account created! Setting up your profile...', 'success');
    } catch (e: any) {
      showToast(e.message || 'An error occurred during signup.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <TopHeader />
      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} bounces={false} showsVerticalScrollIndicator={false}>
          <View style={styles.topBar}>
            <ProgressBar currentStep={1} totalSteps={4} />
          </View>

          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.primary }]}>Let's get to know you</Text>
            <Text style={[styles.subtitle, { color: theme.icon }]}>
              Your journey to consistency starts here
            </Text>
          </View>

          <View style={styles.form}>
            <CustomInput
              label="What's your name?"
              placeholder="Enter your name"
              autoCapitalize="words"
              value={name}
              onChangeText={setName}
            />
            <CustomInput
              label="Email address"
              placeholder="your@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <CustomInput
              label="Create a password"
              placeholder="••••••••"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
            <CustomInput
              label="Your age"
              placeholder="25"
              keyboardType="number-pad"
              value={age}
              onChangeText={setAge}
            />

            {/* Gender Selector */}
            <View style={styles.genderSection}>
              <Text style={[styles.genderLabel, { color: theme.text }]}>I identify as</Text>
              <View style={styles.genderRow}>
                {GENDER_OPTIONS.map((option) => {
                  const isSelected = gender === option.id;
                  return (
                    <TouchableOpacity
                      key={option.id}
                      activeOpacity={0.8}
                      style={[
                        styles.genderCard,
                        {
                          backgroundColor: isSelected ? option.color : theme.secondary,
                          borderColor: isSelected ? option.color : theme.border,
                          borderWidth: isSelected ? 2 : 1,
                          flex: option.id === 'prefer_not_to_say' ? 2 : 1,
                        }
                      ]}
                      onPress={() => setGender(option.id)}
                    >
                      <Ionicons
                        name={option.icon}
                        size={22}
                        color={isSelected ? '#FFFFFF' : option.color}
                        style={styles.genderIcon}
                      />
                      <Text style={[
                        styles.genderText,
                        { color: isSelected ? '#FFFFFF' : theme.text }
                      ]}>
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title={isLoading ? "Creating account..." : "Continue"}
            showArrow={!isLoading}
            onPress={handleContinue}
            disabled={isLoading}
          />
        </View>
      </KeyboardAvoidingView>
      
      <Toast 
        visible={toastVisible} 
        message={toastMessage} 
        type={toastType} 
        onClose={() => setToastVisible(false)} 
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  topBar: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 8,
    marginBottom: 16,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  form: {
    paddingHorizontal: 24,
  },
  genderSection: {
    marginBottom: 20,
  },
  genderLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 10,
  },
  genderCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 14,
    minHeight: 74,
  },
  genderIcon: {
    marginBottom: 6,
  },
  genderText: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    paddingTop: 16,
  },
});
