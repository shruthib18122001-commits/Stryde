import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  ImageBackground,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';
import { ProfileTabButton } from '@/components/ui/ProfileTabButton';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TRIBES = [
  {
    id: '1',
    name: 'Early Birds',
    members: 1240,
    interest: 'Productivity',
    icon: 'sunny-outline',
    gradient: ['#FF9500', '#FF5E00'],
  },
  {
    id: '2',
    name: 'Deep Work Elites',
    members: 850,
    interest: 'Focus',
    icon: 'brain-outline',
    gradient: ['#5856D6', '#AF52DE'],
  },
  {
    id: '3',
    name: 'Night Owls',
    members: 2100,
    interest: 'Creative',
    icon: 'moon-outline',
    gradient: ['#2C3E50', '#000000'],
  },
  {
    id: '4',
    name: 'Fitness Fanatics',
    members: 3400,
    interest: 'Health',
    icon: 'fitness-outline',
    gradient: ['#FF2D55', '#D70015'],
  },
];

export default function TribeScreen() {
  const theme = useAppTheme();
  const { user } = useAuth();

  const renderTribeCard = ({ item }: { item: typeof TRIBES[0] }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.9}>
      <LinearGradient
        colors={item.gradient as [string, string, ...string[]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cardGradient}
      >
        <View style={styles.cardHeader}>
          <View style={styles.iconContainer}>
            <Ionicons name={item.icon as any} size={24} color="#FFF" />
          </View>
          <View style={styles.memberBadge}>
            <Ionicons name="people" size={12} color="#FFF" />
            <Text style={styles.memberText}>{item.members}</Text>
          </View>
        </View>
        
        <View style={styles.cardFooter}>
          <Text style={styles.tribeName}>{item.name}</Text>
          <Text style={styles.tribeInterest}>{item.interest}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ImageBackground 
        source={user?.gender === 'male' ? require('@/assets/images/header-bg-blue.png') : require('@/assets/images/header-bg.png')} 
        style={StyleSheet.absoluteFillObject}
      />
      <LinearGradient
        colors={['rgba(20,30,22,0.4)', 'rgba(10,15,12,0.95)']}
        style={StyleSheet.absoluteFillObject}
      />
      
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Your Tribe</Text>
            <Text style={styles.subtitle}>Connect with high-performers like you</Text>
          </View>
          <ProfileTabButton />
        </View>

        <FlatList
          data={TRIBES}
          keyExtractor={item => item.id}
          renderItem={renderTribeCard}
          contentContainerStyle={styles.listContent}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={() => (
            <View style={styles.discoverySection}>
              <Text style={styles.sectionTitle}>Recommended for you</Text>
            </View>
          )}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0F0C',
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 20,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 20, // Increased padding for mobile
    paddingBottom: 120,
  },
  discoverySection: {
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 20, // Slightly larger for clarity
    fontWeight: '700',
    color: '#FFF',
    opacity: 0.95,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  card: {
    width: (SCREEN_WIDTH - 56) / 2, // Calibrated for 20px side padding and 16px gap
    height: 190, // Slightly taller for mobile
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  cardGradient: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    gap: 4,
  },
  memberText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '700',
  },
  cardFooter: {
    marginTop: 'auto',
  },
  tribeName: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 22,
  },
  tribeInterest: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
});
