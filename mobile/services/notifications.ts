import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { db } from '../firebaseConfig';
import { doc, updateDoc } from 'firebase/firestore';

// Show alerts while app is in foreground
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
    }),
});

/**
 * Register for push notifications and save the Expo push token to the user's
 * Firestore document so Cloud Functions can send targeted notifications.
 */
export async function registerPushToken(firebaseUserId: string): Promise<void> {
    // Push notifications don't work on web or simulators without credentials
    if (Platform.OS === 'web') return;

    try {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        if (finalStatus !== 'granted') return; // user declined — don't nag

        const token = (await Notifications.getExpoPushTokenAsync()).data;

        // Persist token on the user document so Cloud Functions can look it up
        await updateDoc(doc(db, 'users', firebaseUserId), { expoPushToken: token });

        // Android channel setup
        if (Platform.OS === 'android') {
            await Notifications.setNotificationChannelAsync('orders', {
                name: 'Order Updates',
                importance: Notifications.AndroidImportance.HIGH,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#D4AF37',
            });
        }
    } catch (err) {
        // Non-fatal — app works fine without push tokens
        console.warn('Push token registration failed:', err);
    }
}

/** Show a local notification (useful for testing without a server). */
export async function showLocalNotification(title: string, body: string) {
    await Notifications.scheduleNotificationAsync({
        content: { title, body, sound: true },
        trigger: null, // show immediately
    });
}
