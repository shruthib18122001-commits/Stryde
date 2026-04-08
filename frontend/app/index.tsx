import React from 'react';
import { View, Text, StyleSheet, Dimensions, ImageBackground, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { height, width } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('@/assets/images/header-bg.png')}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      />
      {/* Darkened overlay to make the mountain landscape richer and ensure the glass pops */}
      <LinearGradient
        colors={['rgba(15,20,30,0.3)', 'rgba(5,10,20,0.7)']}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safeArea}>

        {/* The Giant Transparent Glass Card */}
        <View style={styles.glassCard}>

          <View style={styles.topSection}>
            <View style={styles.logoWrapper}>
              <View style={[styles.logoContainer, styles.logoShadow]}>
                <View style={styles.geometricLogo}>
                  <View style={[styles.step, { height: 16, backgroundColor: '#7B6CF6' }]} />
                  <View style={[styles.step, { height: 32, backgroundColor: '#9585FF' }]}>
                    <View style={styles.abstractMan}>
                      <View style={styles.manHead} />
                      <View style={styles.manBody} />
                    </View>
                  </View>
                  <View style={[styles.step, { height: 48, backgroundColor: '#B8A6FF' }]} />
                </View>

                {/* Thin top reflection inside logo box */}
                <View style={styles.logoReflection} />
              </View>
            </View>

            <Text style={styles.title}>Baseline</Text>
            <Text style={styles.subtitle}>
              Consistency is built daily.{'\n'}Your AI productivity partner.
            </Text>
          </View>

          {/* Increased Spacer to push the button group further down to the user's layout preference */}
          <View style={{ height: height * 0.15 }} />

          <View style={styles.bottomSection}>

            {/* Get Started Button */}
            <TouchableOpacity onPress={() => router.push('/signup/step1' as any)} activeOpacity={0.8} style={styles.buttonSpacing}>
              <LinearGradient
                colors={['#8C9EFF', '#6254D1']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryButtonGradient}
              >
                {/* Button inner glow/reflection */}
                <View style={styles.buttonReflection} />

                <Text style={styles.primaryButtonText}>Get Started</Text>
                <Ionicons name="arrow-forward" size={20} color="#FFFFFF" style={{ marginLeft: 6 }} />
              </LinearGradient>
            </TouchableOpacity>

            {/* I have an account */}
            <TouchableOpacity onPress={() => router.push('/login')} activeOpacity={0.7} style={styles.secondaryButton}>
              <Text style={styles.secondaryButtonText}>I have an account</Text>
            </TouchableOpacity>

            <Text style={styles.footerText}>
              Premium productivity without the clutter
            </Text>

          </View>
        </View>

      </SafeAreaView>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassCard: {
    flex: 1,
    width: width * 0.92,
    marginVertical: 20, // Stretches it robustly across the screen
    backgroundColor: 'rgba(255, 255, 255, 0.03)', 
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 36,
    paddingHorizontal: 20,
    justifyContent: 'center', // Centers the content block symmetrically instead of leaving bottom void
  },
  topSection: {
    alignItems: 'center',
    width: '100%',
  },
  logoWrapper: {
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8C9EFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 8,
  },
  logoContainer: {
    width: 104,
    height: 104,
    borderRadius: 32,
    backgroundColor: '#1C1E26',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logoShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 18,
    elevation: 12,
  },
  logoReflection: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  geometricLogo: {
    width: 52,
    height: 60,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  step: {
    width: 14,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  abstractMan: {
    position: 'absolute',
    top: -26,
    left: -4, 
    alignItems: 'center',
    transform: [{ rotate: '15deg' }], 
  },
  manHead: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    marginBottom: 2,
  },
  manBody: {
    width: 8,
    height: 16,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 52,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 20,
    textAlign: 'center',
    lineHeight: 28,
    color: 'rgba(255,255,255,0.88)',
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
  },
  buttonSpacing: {
    width: '100%',
    marginBottom: 18,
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
    borderColor: 'rgba(0,0,0,0.2)', // Outer defining edge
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
  secondaryButton: {
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 24,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 18,
    fontWeight: '600',
  },
  footerText: {
    textAlign: 'center',
    fontSize: 14,
    marginTop: 32,
    color: 'rgba(255,255,255,0.4)',
  },
});
