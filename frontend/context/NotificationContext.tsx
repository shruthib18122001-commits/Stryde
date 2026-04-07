import React, { createContext, useContext, useEffect, ReactNode, useState } from 'react';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure how notifications behave when the app is in the foreground
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

interface NotificationContextType {
  schedulePreTaskReminder: (taskText: string, timeSlot: string) => Promise<string | null>;
  cancelNotification: (identifier: string) => Promise<void>;
  scheduleDailyPlanReminder: () => Promise<void>;
  scheduleDailyReview: () => Promise<void>;
  sendImmediateNotification: (title: string, body: string) => Promise<void>;
  
  // In-app Alert System
  activeAlert: { 
    title: string; 
    message: string; 
    type: 'success' | 'info';
    isInteractive?: boolean;
    primaryAction?: { label: string; onPress: () => void };
    secondaryAction?: { label: string; onPress: () => void };
  } | null;
  triggerInAppAlert: (
    title: string, 
    message: string, 
    type?: 'success' | 'info',
    options?: {
      isInteractive?: boolean;
      primaryAction?: { label: string; onPress: () => void };
      secondaryAction?: { label: string; onPress: () => void };
    }
  ) => void;
  clearAlert: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeAlert, setActiveAlert] = useState<{ 
    title: string; 
    message: string; 
    type: 'success' | 'info';
    isInteractive?: boolean;
    primaryAction?: { label: string; onPress: () => void };
    secondaryAction?: { label: string; onPress: () => void };
  } | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      registerForPushNotificationsAsync();
      scheduleDailyPlanReminder();
      scheduleDailyReview();
    }
  }, []);

  const triggerInAppAlert = (
    title: string, 
    message: string, 
    type: 'success' | 'info' = 'success',
    options?: {
      isInteractive?: boolean;
      primaryAction?: { label: string; onPress: () => void };
      secondaryAction?: { label: string; onPress: () => void };
    }
  ) => {
    setActiveAlert({ title, message, type, ...options });
  };

  const clearAlert = () => setActiveAlert(null);

  async function registerForPushNotificationsAsync() {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return;
    }
  }

  // Parses a string like "09:00 - 11:30" or "Morning" and returns a Date object
  // Specifically targeted 30 mins before the parsed time.
  const parseTimeAndSubtract30Mins = (timeSlot: string): Date | null => {
    const timeMatch = timeSlot.match(/(\d{1,2}):(\d{2})/);
    if (timeMatch) {
      let hours = parseInt(timeMatch[1], 10);
      const minutes = parseInt(timeMatch[2], 10);
      
      // Basic PM handling if PM is mentioned (12 hr format fallback)
      if (hours < 12 && timeSlot.toLowerCase().includes('pm')) {
          hours += 12;
      }

      const date = new Date();
      date.setHours(hours, minutes, 0, 0);
      
      // Subtract 30 mins
      date.setMinutes(date.getMinutes() - 30);
      
      // If time has passed today, schedule for tomorrow (optional, but good for testing)
      if (date < new Date()) {
          date.setDate(date.getDate() + 1);
      }
      return date;
    }
    return null; // Could not parse an exact time
  };

  const schedulePreTaskReminder = async (taskText: string, timeSlot: string): Promise<string | null> => {
    if (Platform.OS === 'web') return 'web-mock-id';
    
    const triggerDate = parseTimeAndSubtract30Mins(timeSlot);
    
    if (!triggerDate) return null;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Upcoming Quest ⚔️",
        body: `It's almost time for: ${taskText}. Get ready to crush it!`,
        data: { task: taskText },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
      },
    });
    return id;
  };

  const sendImmediateNotification = async (title: string, body: string) => {
    if (Platform.OS === 'web') return;
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: null, // null means trigger immediately
    });
  };

  const cancelNotification = async (identifier: string) => {
    if (Platform.OS === 'web') return;
    await Notifications.cancelScheduledNotificationAsync(identifier);
  };

  // 8:00 AM Daily Reminder to make a plan
  const scheduleDailyPlanReminder = async () => {
    if (Platform.OS === 'web') return;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Morning Briefing 🌅",
        body: "Your daily energy is reset. Tap here to set your Non-Negotiables for today.",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 8,
        minute: 0,
      },
    });
  };

  // 9:00 PM Daily Review
  const scheduleDailyReview = async () => {
    if (Platform.OS === 'web') return;
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Daily Debrief 🌙",
        body: "Did you hit your Baseline today? Review your missed quests and prep for tomorrow.",
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 21,
        minute: 0,
      },
    });
  };

  return (
    <NotificationContext.Provider value={{ 
      schedulePreTaskReminder, 
      cancelNotification,
      scheduleDailyPlanReminder,
      scheduleDailyReview,
      sendImmediateNotification,
      activeAlert,
      triggerInAppAlert,
      clearAlert
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
