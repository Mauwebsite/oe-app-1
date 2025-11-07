import { useEffect } from 'react';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { app } from '@/firebase'; // Correctly import the initialized app
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';

export const useFirebaseMessaging = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const setupMessaging = async () => {
      if (typeof window === 'undefined' || !('serviceWorker' in navigator) || !user) {
        return;
      }

      const messaging = getMessaging(app);

      // Request permission and get token
      try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          // IMPORTANT: Replace with your VAPID key from Firebase project settings
          const currentToken = await getToken(messaging, { vapidKey: 'BBGkyzLNdtkpM7Kz8bAefuw_S7lLrD6MOhmyqSYADXZkj4OtPlcIeIXB-T9JIYwqozDmVakWlVZmTl4_Ohr0cgA' });
          
          if (currentToken) {
            // Save the token to Supabase
            const { error } = await supabase
              .from('device_tokens')
              .upsert({ 
                user_id: user.id, 
                token: currentToken,
                provider: 'fcm'
              }, { onConflict: 'token' });

            if (error) {
              console.error('Error saving FCM token:', error);
            }
          } else {
            console.log('No registration token available. Request permission to generate one.');
          }
        } else {
          console.log('Unable to get permission to notify.');
        }
      } catch (error) {
        console.error('An error occurred while retrieving token. ', error);
      }

      // Handle incoming messages when the app is in the foreground
      onMessage(messaging, (payload) => {
        console.log('Message received. ', payload);
        toast({
          title: payload.notification.title,
          description: payload.notification.body,
        });
        // Optionally play a sound here
        const sound = new Audio('https://soundbible.com/mp3/glass_ping-Go445-1207030150.mp3');
        sound.play();
      });
    };

    setupMessaging();
  }, [user, toast]);
};

export async function registerPushNotifications(user) {
  try {
    const messaging = getMessaging();
    const currentToken = await getToken(messaging, {
      vapidKey: 'BBGkyzLNdtkpM7Kz8bAefuw_S7lLrD6MOhmyqSYADXZkj4OtPlcIeIXB-T9JIYwqozDmVakWlVZmTl4_Ohr0cgA'
    });

    if (currentToken) {
      // Guardar el token en Supabase
      const { error } = await supabase
        .from('device_tokens')
        .upsert({
          user_id: user.id,
          token: currentToken,
          device_type: 'web', // o 'ios'/'android' si es app móvil
          last_used: new Date().toISOString()
        }, {
          onConflict: 'token',
          ignoreDuplicates: false
        });

      if (error) {
        console.error('Error saving token:', error);
      }
    }
  } catch (error) {
    console.error('Error getting token:', error);
  }
}