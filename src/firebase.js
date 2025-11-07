// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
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
export const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);