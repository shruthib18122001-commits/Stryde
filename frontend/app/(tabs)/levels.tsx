import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Animated,
  Easing,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';
import { TopHeader } from '@/components/ui/TopHeader';

const { width: SW } = Dimensions.get('window');

const LEVELS = [
  { id: 1, name: 'Foundation',        xpRequired: 0,    xpToNext: 500  },
  { id: 2, name: 'Focus Warrior',     xpRequired: 500,  xpToNext: 1000 },
  { id: 3, name: 'Focus Master',      xpRequired: 1500, xpToNext: 1500 },
  { id: 4, name: 'Elite Performer',   xpRequired: 3000, xpToNext: 2000 },
  { id: 5, name: 'Consistency Legend', xpRequired: 5000, xpToNext: null },
];

function getCurrentLevelIndex(xp: number) {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].xpRequired) idx = i; else break;
  }
  return idx;
}

// ── Zigzag SVG connector ──────────────────────────────────────────────
const CONN_H = 80;
const CONTENT_W = SW - 40; // paddingHorizontal 20*2

function ZigzagCurve({ index, color }: { index: number; color: string }) {
  // Even index → curve bows RIGHT, Odd index → curve bows LEFT
  const bowRight = index % 2 === 0;
  const w = CONTENT_W;
  const centerX = w / 2;
  const offset = w * 0.28;

  const cp = bowRight ? centerX + offset : centerX - offset;
  const d = `M ${centerX},0 Q ${cp},${CONN_H / 2} ${centerX},${CONN_H}`;

  return (
    <View style={{ width: w, height: CONN_H, alignItems: 'center' }}>
      <Svg width={w} height={CONN_H}>
        <Path d={d} stroke={color} strokeWidth={2} fill="none" strokeDasharray="6,4" />
      </Svg>
    </View>
  );
}

// ── Bouncing blob mascot ──────────────────────────────────────────────
function BlobMascot({ color }: { color: string }) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(y, { toValue: -5, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(y, { toValue: 0,  duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ])).start();
  }, []);

  return (
    <Animated.View style={{ transform: [{ translateY: y }], alignItems: 'center' }}>
      <View style={[bS.body, { backgroundColor: color }]}>
        <View style={bS.eyes}>
          <View style={bS.eyeW}><View style={bS.pupil} /></View>
          <View style={bS.eyeW}><View style={bS.pupil} /></View>
        </View>
        <View style={bS.smileClip}>
          <View style={[bS.smile, { borderColor: 'rgba(255,255,255,0.85)' }]} />
        </View>
      </View>
      <View style={bS.feetRow}>
        <View style={[bS.foot, { backgroundColor: color }]} />
        <View style={[bS.foot, { backgroundColor: color }]} />
      </View>
    </Animated.View>
  );
}
const bS = StyleSheet.create({
  body: { width: 40, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingTop: 2 },
  eyes: { flexDirection: 'row', gap: 7, marginBottom: 2 },
  eyeW: { width: 11, height: 11, borderRadius: 6, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center' },
  pupil: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#222' },
  smileClip: { overflow: 'hidden', height: 5, width: 14 },
  smile: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderTopColor: 'transparent', borderLeftColor: 'transparent', borderRightColor: 'transparent', marginTop: -9 },
  feetRow: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: -1 },
  foot: { width: 9, height: 5, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 },
});

// ── Orbs ──────────────────────────────────────────────────────────────
const ORB = 56;

const shadow = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.12, shadowRadius: 8 },
  android: { elevation: 5 },
  web: { boxShadow: '0 3px 12px rgba(0,0,0,0.12)' } as any,
});

function CurrentOrb({ color }: { color: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  const op = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    Animated.loop(Animated.parallel([
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.2, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1,   duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(op, { toValue: 0.15, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(op, { toValue: 0.5,  duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    ])).start();
  }, []);

  return (
    <View style={{ width: ORB + 24, height: ORB + 24, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{
        position: 'absolute', width: ORB + 20, height: ORB + 20, borderRadius: (ORB + 20) / 2,
        borderWidth: 3, borderColor: '#D4A017', transform: [{ scale }], opacity: op,
      }} />
      <LinearGradient colors={[color, color + 'CC']} style={{
        width: ORB, height: ORB, borderRadius: ORB / 2,
        alignItems: 'center', justifyContent: 'center', ...shadow,
      }}>
        <Ionicons name="checkmark" size={26} color="#FFF" />
      </LinearGradient>
    </View>
  );
}

function CompletedOrb({ color }: { color: string }) {
  return (
    <View style={{ width: ORB + 24, height: ORB + 24, alignItems: 'center', justifyContent: 'center' }}>
      <LinearGradient colors={[color, color + 'CC']} style={{
        width: ORB, height: ORB, borderRadius: ORB / 2,
        alignItems: 'center', justifyContent: 'center', ...shadow,
      }}>
        <Ionicons name="checkmark" size={26} color="#FFF" />
      </LinearGradient>
    </View>
  );
}

function LockedOrb({ color }: { color: string }) {
  return (
    <View style={{ width: ORB + 24, height: ORB + 24, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{
        width: ORB, height: ORB, borderRadius: ORB / 2,
        backgroundColor: color + '15', borderWidth: 2, borderColor: color + '25',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Ionicons name="lock-closed" size={20} color={color + '55'} />
      </View>
    </View>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────
export default function LevelsScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();

  const userXP = 0;
  const currentIdx = getCurrentLevelIndex(userXP);
  const currentLevel = LEVELS[currentIdx];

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
      <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
      <TopHeader showProfile />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>

        {/* Header */}
        <View style={{ paddingTop: 12, marginBottom: 24 }}>
          <Text style={[st.title, { color: '#FFF' }]}>Your Journey</Text>
          <Text style={[st.sub, { color: theme.primary }]}>
            {userXP} XP · Level {currentLevel.id}
          </Text>
        </View>

        {/* Top progress */}
        {currentLevel.xpToNext != null && (
          <LinearGradient
            colors={['rgba(20,30,22,0.85)', 'rgba(15,25,18,0.85)']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={[st.topCard, { borderColor: 'rgba(255,255,255,0.08)' }]}
          >
            <View style={st.topRow}>
              <Text style={[st.topLabel, { color: 'rgba(255,255,255,0.7)' }]}>Progress to Level {currentLevel.id + 1}</Text>
              <Text style={[st.topVal, { color: theme.primary }]}>
                {Math.max(0, userXP - currentLevel.xpRequired)} / {currentLevel.xpToNext} XP
              </Text>
            </View>
            <View style={[st.trackBg, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <LinearGradient
                colors={[theme.primary + 'AA', theme.primary]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={[st.trackFill, {
                  width: `${Math.max(2, Math.min(((userXP - currentLevel.xpRequired) / currentLevel.xpToNext) * 100, 100))}%` as any,
                }]}
              />
            </View>
          </LinearGradient>
        )}

        {/* Journey */}
        {LEVELS.map((level, index) => {
          const done    = index < currentIdx;
          const current = index === currentIdx;
          const locked  = index > currentIdx;
          const last    = index === LEVELS.length - 1;
          const showMascot = current && !last;

          // Alternate card alignment for zigzag feel
          const isEven = index % 2 === 0;

          return (
            <View key={level.id}>
              {/* Level card row */}
              <View style={[st.levelRow, { flexDirection: isEven ? 'row' : 'row-reverse' }]}>
                {/* Card */}
                <LinearGradient
                  colors={
                    current ? ['rgba(20,30,22,0.9)', 'rgba(15,25,18,0.9)']
                    : done  ? ['rgba(20,30,22,0.8)', 'rgba(15,25,18,0.8)']
                    :         ['rgba(15,20,16,0.7)', 'rgba(10,15,12,0.7)']
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[st.card, {
                    borderColor: current ? theme.primary + '50' : done ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)',
                    ...shadow,
                  }]}
                >
                  <Text style={[st.levelTag, { color: theme.primary }]}>LEVEL {level.id}</Text>
                  <Text style={[st.levelName, { color: locked ? 'rgba(255,255,255,0.3)' : '#FFF' }]}>
                    {level.name}
                  </Text>

                  {current && level.xpToNext && (
                    <View style={{ marginTop: 8, gap: 6 }}>
                      <View style={[st.inTrack, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
                        <View style={[st.inFill, {
                          backgroundColor: theme.primary,
                          width: `${Math.max(2, Math.min(((userXP - level.xpRequired) / level.xpToNext) * 100, 100))}%` as any,
                        }]} />
                      </View>
                      <Text style={{ fontSize: 14, fontWeight: '700', color: theme.primary }}>
                        {userXP - level.xpRequired}
                        <Text style={{ color: 'rgba(255,255,255,0.5)' }}> / {level.xpRequired + level.xpToNext}</Text>
                      </Text>
                    </View>
                  )}

                  {done && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 }}>
                      <Ionicons name="checkmark-circle" size={15} color={theme.primary} />
                      <Text style={{ fontSize: 13, fontWeight: '700', color: theme.primary }}>Unlocked</Text>
                    </View>
                  )}

                  {locked && (
                    <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', fontWeight: '600', marginTop: 6 }}>
                      {level.xpRequired.toLocaleString()} XP
                    </Text>
                  )}
                </LinearGradient>

                {/* Orb */}
                {done    ? <CompletedOrb color={theme.primary} />
               : current ? <CurrentOrb   color={theme.primary} />
               :           <LockedOrb color={theme.primary} />}
              </View>

              {/* Zigzag connector */}
              {!last && (
                <View style={{ alignItems: 'center', position: 'relative' }}>
                  <ZigzagCurve index={index} color={theme.primary + '40'} />
                  {showMascot && (
                    <View style={{ position: 'absolute', top: CONN_H / 2 - 24 }}>
                      <BlobMascot color={theme.primary} />
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })}

        <View style={{ height: 48 }} />
      </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const st = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '800', marginBottom: 6 },
  sub:   { fontSize: 16, fontWeight: '700' },

  topCard: {
    borderRadius: 18, borderWidth: 1,
    padding: 16, marginBottom: 28,
  },
  topRow:   { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  topLabel: { fontSize: 13, fontWeight: '600' },
  topVal:   { fontSize: 13, fontWeight: '700' },
  trackBg:  { height: 7, borderRadius: 4, overflow: 'hidden' },
  trackFill:{ height: '100%', borderRadius: 4 },

  levelRow: { alignItems: 'center', gap: 12, marginVertical: 0 },

  card: {
    flex: 1, borderRadius: 20, borderWidth: 1.5,
    paddingHorizontal: 18, paddingVertical: 18, gap: 3,
  },
  levelTag:  { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  levelName: { fontSize: 20, fontWeight: '800' },

  inTrack: { height: 5, borderRadius: 3, overflow: 'hidden' },
  inFill:  { height: '100%', borderRadius: 3 },
});
