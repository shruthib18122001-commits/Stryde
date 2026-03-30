import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { SecondaryButton } from '@/components/ui/SecondaryButton';
import { useAppTheme } from '@/hooks/use-app-theme';

const { height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();
  const theme = useAppTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <View style={[styles.logoContainer, { backgroundColor: theme.primary }]}>
          <View style={styles.geometricLogo}>
            {/* Step 1 */}
            <View style={[styles.step, { height: 14, opacity: 0.6 }]} />
            
            {/* Step 2 (mid-climb) */}
            <View style={[styles.step, { height: 28, opacity: 0.8 }]}>
              {/* Geometrical Man Climbing */}
              <View style={styles.abstractMan}>
                <View style={styles.manHead} />
                <View style={styles.manBody} />
              </View>
            </View>
            
            {/* Step 3 (The Goal) */}
            <View style={[styles.step, { height: 42, opacity: 1 }]} />
          </View>
        </View>
        <Text style={[styles.title, { color: theme.primary }]}>Baseline</Text>
        <Text style={[styles.subtitle, { color: theme.icon }]}>
          Consistency is built daily.{'\n'}Your AI productivity partner.
        </Text>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          title="Get Started"
          showArrow
          onPress={() => router.push('/signup/step1' as any)}
          style={styles.buttonSpacing}
        />
        <SecondaryButton
          title="I have an account"
          onPress={() => router.push('/login')}
          style={styles.buttonSpacing}
        />
        <Text style={[styles.footerText, { color: theme.icon }]}>
          Premium productivity without the clutter
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    marginTop: height * 0.1, // Push it down a bit
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 24, // Squircle look
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  geometricLogo: {
    width: 44,
    height: 48,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  step: {
    width: 12,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  abstractMan: {
    position: 'absolute',
    top: -22,
    left: -4, // Reaching from step 1 to step 2 visually
    alignItems: 'center',
    transform: [{ rotate: '15deg' }], // Leaning forward to climb!
  },
  manHead: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    marginBottom: 2,
  },
  manBody: {
    width: 6,
    height: 14,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  buttonSpacing: {
    marginBottom: 16,
  },
  footerText: {
    textAlign: 'center',
    fontSize: 13,
    marginTop: 8,
  },
});
