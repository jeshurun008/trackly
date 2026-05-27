import { useEffect } from 'react';
import api from '../lib/api';
import { useRole } from '../context/RoleContext';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const rawData = atob(base64);
  return new Uint8Array([...rawData].map((c) => c.charCodeAt(0)));
}

export function usePushNotifications() {
  const { token } = useRole();

  useEffect(() => {
    console.log('Push hook fired, token:', token);
    if (!token) return; // wait until logged in
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;

    const register = async () => {
        console.log('Registering service worker...');
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js');

        const permission = await Notification.requestPermission();
        if (permission !== 'granted') return;

        const { data } = await api.get('/push/vapid-public-key');
        const applicationServerKey = urlBase64ToUint8Array(data.publicKey);

        const subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey,
        });

        await api.post('/push/subscribe', subscription.toJSON());
      } catch (err) {
        console.error('Push registration failed:', err);
      }
    };

    register();
  }, [token]); // runs when token is available
}