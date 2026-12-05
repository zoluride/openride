import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { supabase } from './supabase';

/**
 * Push notifications module for the driver app.
 * Handles:
 * - Requesting push notification permissions
 * - Obtaining the Expo push token
 * - Storing the token in Supabase for server-side notifications
 * - Listening for incoming notifications (when foreground)
 * 
 * Note: Push tokens require a dev build. Expo Go will gracefully handle token errors.
 */

/**
 * Configure notification behavior when app is in foreground.
 */
export function configureNotifications(): void {
  // Set notification handler (called when notification arrives while app is foregrounded)
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  // Platform-specific Android channel configuration
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0F4D3A',
    });
  }
}

/**
 * Request push notification permissions and get the Expo push token.
 * Returns the token if successful, null if permissions denied.
 */
export async function getPushNotificationToken(): Promise<string | null> {
  try {
    // Request notification permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('[push-notifications] Permission denied');
      return null;
    }

    // Get the Expo push token
    const token = await Notifications.getExpoPushTokenAsync();
    console.warn('[push-notifications] Got push token:', token.data);
    return token.data;
  } catch (err) {
    // Gracefully handle errors - push tokens may not be available in Expo Go
    console.warn('[push-notifications] Failed to get push token:', (err as Error).message);
    return null;
  }
}

/**
 * Save the push notification token to Supabase.
 * Currently stores the token in user metadata since the devices table doesn't exist yet.
 * Future: Create a dedicated devices table for multi-device support.
 */
export async function savePushTokenToSupabase(userId: string, token: string): Promise<void> {
  try {
    // For now, store in user metadata
    // TODO: When devices table is created, upsert there instead
    const { error } = await supabase.auth.updateUser({
      data: {
        push_token: token,
        push_token_platform: Platform.OS,
        push_token_updated_at: new Date().toISOString(),
      },
    });

    if (error) {
      throw error;
    }

    console.warn('[push-notifications] Token saved to Supabase');
  } catch (err) {
    console.error('[push-notifications] Failed to save token:', err);
    throw err;
  }
}

/**
 * Register for push notifications by requesting permissions,
 * getting the token, and saving it to Supabase.
 */
export async function registerForPushNotifications(userId: string): Promise<string | null> {
  try {
    const token = await getPushNotificationToken();
    if (token) {
      await savePushTokenToSupabase(userId, token);
      return token;
    }
    return null;
  } catch (err) {
    console.error('[push-notifications] Registration failed:', err);
    return null;
  }
}

/**
 * Listen for incoming push notifications when app is foregrounded.
 * Returns an unsubscribe function that should be called on cleanup.
 */
export function listenForPushNotifications(
  onNotification: (notification: Notifications.Notification) => void,
): () => void {
  const subscription = Notifications.addNotificationReceivedListener((notification) => {
    onNotification(notification);
  });

  return () => subscription.remove();
}

/**
 * Listen for push notification responses (user taps on notification).
 * Returns an unsubscribe function that should be called on cleanup.
 */
export function listenForPushResponses(
  onResponse: (response: Notifications.NotificationResponse) => void,
): () => void {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    onResponse(response);
  });

  return () => subscription.remove();
}
