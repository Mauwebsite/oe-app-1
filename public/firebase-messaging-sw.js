// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getMessaging, onBackgroundMessage } from "firebase/messaging";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBKWDZlYfSN3j6bDIAoDaUOMFYYBxjIfGQ",
  authDomain: "oe-app-79c7f.firebaseapp.com",
  projectId: "oe-app-79c7f",
  storageBucket: "oe-app-79c7f.firebasestorage.app",
  messagingSenderId: "808413477803",
  appId: "1:808413477803:web:1bb182f7898c0f40ddb0ee",
  measurementId: "G-HMX48KVZ5F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

// Handle background messages
onBackgroundMessage(messaging, (payload) => {
  console.log('Received background message ', payload);
  // Customize notification here
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/firebase-logo.png' // Change this to your icon path
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});