import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity, Dimensions, ImageBackground, TextInput, TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { TopHeader } from '@/components/ui/TopHeader';
import { Toast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';

const { width } = Dimensions.get('window');

type Gender = 'female' | 'male';

const GENDER_OPTIONS: { id: Gender; label: string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
  { id: 'female', label: 'Female', icon: 'female', color: '#F0A175' },
  { id: 'male', label: 'Male', icon: 'male', color: '#438EA3' },
];

// Embedded custom glass-native input purely for this visual environment
type GlassInputProps = TextInputProps & {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
};

const GlassInput = ({ label, icon, secureTextEntry, style, ...props }: GlassInputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPasswordField = Boolean(secureTextEntry);

  return (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputWrapper, isFocused && styles.inputWrapperFocused]}>
        {icon && <Ionicons name={icon} size={20} color={isFocused ? '#FFFFFF' : 'rgba(255,255,255,0.4)'} style={{ marginRight: 12 }} />}
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor="rgba(255,255,255,0.3)"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={isPasswordField && !isPasswordVisible}
          {...props}
        />
        {isPasswordField && (
          <TouchableOpacity
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            onPress={() => setIsPasswordVisible((current) => !current)}
            hitSlop={10}
          >
            <Ionicons
              name={isPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={isFocused ? '#FFFFFF' : 'rgba(255,255,255,0.6)'}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default function SignupStep1() {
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
    if (!gender) { showToast('Please select your gender.'); return; }

    try {
      await signup({ name, email, password, age, gender });
      showToast('Account created! Setting up your profile...', 'success');
    } catch (e: any) {
      showToast(e.message || 'An error occurred during signup.');
    }
  };

  return (
    <View style={styles.container}>
      <ImageBackground 
        source={require('@/assets/images/header-bg.png')} 
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['rgba(15,20,30,0.3)', 'rgba(5,10,20,0.85)']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safeArea}>
        <TopHeader />
        
        <KeyboardAvoidingView 
          style={styles.keyboardView} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.glassCard}>
            <ScrollView contentContainerStyle={styles.scrollContent} bounces={false} showsVerticalScrollIndicator={false}>
              
              <View style={styles.topBar}>
                {/* Override the default ProgressBar color inline or rely on its own transparent background if coded decently. We'll leave it simple. */}
                <ProgressBar currentStep={1} totalSteps={4} />
              </View>

              <View style={styles.header}>
                <Text style={styles.title}>Let us get to know you</Text>
                <Text style={styles.subtitle}>Your journey to consistency starts here</Text>
              </View>

              <View style={styles.form}>
                <GlassInput
                  label="What is your name?"
                  icon="person-outline"
                  placeholder="Enter your name"
                  autoCapitalize="words"
                  value={name}
                  onChangeText={setName}
                />
                <GlassInput
                  label="Email address"
                  icon="mail-outline"
                  placeholder="your@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
                <GlassInput
                  label="Create a password"
                  icon="lock-closed-outline"
                  placeholder="••••••••"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
                <GlassInput
                  label="Your age"
                  icon="calendar-outline"
                  placeholder="25"
                  keyboardType="number-pad"
                  value={age}
                  onChangeText={setAge}
                />

                {/* Glass Gender Selector */}
                <View style={styles.genderSection}>
                  <Text style={styles.inputLabel}>I identify as</Text>
                  <View style={styles.genderRow}>
                    {GENDER_OPTIONS.map((option) => {
                      const isSelected = gender === option.id;
                      return (
                        <TouchableOpacity
                          key={option.id}
                          activeOpacity={0.8}
                          style={[
                            styles.genderCard,
                            isSelected ? styles.genderCardSelected : styles.genderCardUnselected
                          ]}
                          onPress={() => setGender(option.id)}
                        >
                          {isSelected && (
                            <LinearGradient 
                              colors={['rgba(255,255,255,0.1)', 'rgba(140, 158, 255, 0.2)']} 
                              style={StyleSheet.absoluteFillObject} 
                            />
                          )}
                          <Ionicons
                            name={option.icon}
                            size={28}
                            color={isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.4)'}
                            style={styles.genderIcon}
                          />
                          <Text style={[
                            styles.genderText,
                            { color: isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.5)' }
                          ]}>
                            {option.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>

              <View style={styles.footer}>
                <TouchableOpacity onPress={handleContinue} activeOpacity={0.8} style={styles.buttonSpacing} disabled={isLoading}>
                  <LinearGradient
                    colors={['#8C9EFF', '#6254D1']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.primaryButtonGradient}
                  >
                    <View style={styles.buttonReflection} />
                    <Text style={styles.primaryButtonText}>{isLoading ? "Creating account..." : "Continue"}</Text>
                    {!isLoading && <Ionicons name="arrow-forward" size={20} color="#FFFFFF" style={{ marginLeft: 6 }} />}
                  </LinearGradient>
                </TouchableOpacity>
              </View>

            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      
      <Toast 
        visible={toastVisible} 
        message={toastMessage} 
        type={toastType} 
        onClose={() => setToastVisible(false)} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1E1E' },
  safeArea: { flex: 1 },
  keyboardView: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassCard: {
    flex: 1,
    width: width * 0.92,
    marginVertical: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.03)', 
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 36,
    overflow: 'hidden',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
    paddingBottom: 40,
    justifyContent: 'center',
  },
  topBar: {
    alignItems: 'center',
    marginBottom: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.85)',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 20,
    width: '100%',
  },
  inputLabel: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    paddingLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 58,
  },
  inputWrapperFocused: {
    borderColor: 'rgba(140, 158, 255, 0.6)',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
  },
  genderSection: {
    marginBottom: 20,
    marginTop: 10,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 12,
  },
  genderCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  genderCardUnselected: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  genderCardSelected: {
    backgroundColor: 'transparent',
    borderColor: 'rgba(140, 158, 255, 0.6)',
  },
  genderIcon: {
    marginBottom: 8,
  },
  genderText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  buttonSpacing: {
    width: '100%',
    shadowColor: '#8C9EFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryButtonGradient: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 24,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  buttonReflection: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.6)',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
});
