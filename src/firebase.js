import { initializeApp } from 'firebase/app';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import $ from 'jquery';
import 'jquery-confirm';
import { baseApiURL } from './Utils/urls';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

export const isPushNotificationConfigured = () => Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.messagingSenderId && firebaseConfig.appId && vapidKey,
);

let messaging = null;

const getMessagingInstance = async () => {
  if (!isPushNotificationConfigured()) {
    return null;
  }
  if (!(await isSupported())) {
    return null;
  }
  if (!messaging) {
    const app = initializeApp(firebaseConfig);
    messaging = getMessaging(app);
  }
  return messaging;
};

const saveToken = (token) => {
  const storedData = localStorage.getItem('persist:root');
  if (storedData) {
    const data = JSON.parse(storedData);
    const obj = JSON.parse(data['adminUser']);
    const userId = obj['adminUser']['userId'];
    const requestBody = {
      userId,
      devicetoken: token,
    };
    if (userId && token) {
      const API_URL = `${baseApiURL}/api/v1/auth/user/updateDeviceToken`;
      fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })
        .then((response) => response.json())
        .then((responseData) => console.log('Device token updated:', responseData))
        .catch((error) => console.error('Error:', error));
    }
  }
};

function showAlert(title, message) {
  const audio = new Audio('/assets/sound/notification.mp3');
  audio.play().catch(() => undefined);
  if (typeof $.alert === 'function') {
    $.alert({
      title: '<img src="/assets/img/logo-black.png" style="width:50%" alt="Logo" class="img-fluid"><br/><br/>' + title,
      content: message,
      type: 'blue',
      theme: 'modern',
      closeIcon: true,
      animation: 'scale',
      closeAnimation: 'scale',
      draggable: true,
      columnClass: 'custom-alert',
      onOpenBefore: function () {
        $('.custom-alert .title').css('font-size', '18px');
        $('.custom-alert .content').css('font-size', '16px');
      },
    });
  }
}

export const foreGroundMessage = async () => {
  const instance = await getMessagingInstance();
  if (!instance) {
    return;
  }
  onMessage(instance, (payload) => {
    const notificationTitle = payload.notification?.title || 'Notification';
    const notificationBody = payload.notification?.body || '';
    showAlert('New Notification Received: ' + notificationTitle, notificationBody);
  });
};

export const requestForToken = async () => {
  const instance = await getMessagingInstance();
  if (!instance) {
    return;
  }
  try {
    const currentToken = await getToken(instance, { vapidKey });
    if (currentToken) {
      saveToken(currentToken);
    }
  } catch (err) {
    console.warn('Push notifications are not available:', err);
  }
};
