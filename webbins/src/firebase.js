import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
const firebaseConfig = {
  apiKey: "AIzaSyAUQyAXx-kYoTYYQGHA_2XousgXUhMW61w", authDomain: "webbins-3a31c.firebaseapp.com",
  projectId: "webbins-3a31c", storageBucket: "webbins-3a31c.firebasestorage.app",
  messagingSenderId: "328915702910", appId: "1:328915702910:web:467dd17a8b3dd65cef742f", measurementId: "G-M3EWGERW3E"
};
export const app = initializeApp(firebaseConfig);
isSupported().then(ok => ok && getAnalytics(app)).catch(() => {});
export const auth = getAuth(app), db = getFirestore(app);
export const OWNER_EMAIL = "patacjustinekeo@gmail.com";
