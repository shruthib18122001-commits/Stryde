import { Tabs } from 'expo-router';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '@/hooks/use-app-theme';
import { useAuth } from '@/context/AuthContext';
import { Image, View } from 'react-native';

export default function TabLayout() {
  const theme = useAppTheme();
  const { user } = useAuth();
  
  const avatarSource = user?.gender === 'male' 
    ? require('@/assets/images/avatar-male.png') 
    : require('@/assets/images/avatar-female.png');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.4)',
        tabBarStyle: {
          backgroundColor: '#1E2320',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.05)',
          elevation: 0,
          shadowOpacity: 0,
          height: 68,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="scheduler"
        options={{
          title: 'Scheduler',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="levels"
        options={{
          title: 'Levels',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="trophy-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: 'Coach',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubble-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{
              width: size + 4,
              height: size + 4,
              borderRadius: (size + 4) / 2,
              borderWidth: focused ? 2 : 0,
              borderColor: theme.primary,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              opacity: focused ? 1 : 0.6
            }}>
              <Image 
                source={avatarSource} 
                style={{ width: size, height: size, borderRadius: size / 2 }} 
              />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
