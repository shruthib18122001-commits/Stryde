import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Dimensions, ImageBackground, TouchableOpacity, TextInput, TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { TopHeader } from '@/components/ui/TopHeader';
import { Toast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';

const { width } = Dimensions.get('window');

// Embedded custom glass-native input purely for this visual environment
type GlassInputProps = TextInputProps & {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const GlassInput = ({ label, icon, secureTextEntry, style, ...props }: GlassInputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const isPasswordField = Boolean(secureTextEntry);

  return (
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={[styles.inputWrapper, isFocused && styles.inputWrapperFocused]}>
        <Ionicons name={icon} size={20} color={isFocused ? '#FFFFFF' : 'rgba(255,255,255,0.4)'} style={{ marginRight: 12 }} />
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

export default function LoginScreen() {
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('error');

  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const handleLogin = async () => {
    if (!email || !password) {
      showToast('All fields are mandatory to log in.');
      return;
    }
    
    try {
      await login(email, password);
      showToast('Logged in successfully!', 'success');
      // RootLayout handles redirection
    } catch (e: any) {
      showToast(e.message || 'Incorrect email or password.');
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
            
            <View style={styles.header}>
              <Text style={styles.title}>Welcome back</Text>
              <Text style={styles.subtitle}>Log in to continue your journey</Text>
            </View>

            <View style={styles.form}>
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
                label="Password"
                icon="lock-closed-outline"
                placeholder="••••••••"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <View style={{ flex: 1 }} />

            <View style={styles.footer}>
              <TouchableOpacity onPress={handleLogin} activeOpacity={0.8} style={styles.buttonSpacing} disabled={isLoading}>
                <LinearGradient
                  colors={['#8C9EFF', '#6254D1']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.primaryButtonGradient}
                >
                  <View style={styles.buttonReflection} />
                  <Text style={styles.primaryButtonText}>{isLoading ? "Logging in..." : "Login"}</Text>
                  {!isLoading && <Ionicons name="arrow-forward" size={20} color="#FFFFFF" style={{ marginLeft: 6 }} />}
                </LinearGradient>
              </TouchableOpacity>
            </View>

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
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassCard: {
    flex: 1,
    width: width * 0.92,
    marginVertical: 20, // Match the massive landing screen proportions
    backgroundColor: 'rgba(255, 255, 255, 0.03)', 
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 36,
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    width: '100%',
    marginBottom: 40,
  },
  title: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
    color: 'rgba(255,255,255,0.85)',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 24,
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
  footer: {
    width: '100%',
    alignItems: 'center',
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
    fontSize: 20,
    fontWeight: '700',
  },
});
