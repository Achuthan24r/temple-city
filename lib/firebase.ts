import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyB11wcijqj38zXK9RM-0Je8owVNlesX1nQ",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "coffee-spark-ai-barista-d7d8c.firebaseapp.com",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "coffee-spark-ai-barista-d7d8c",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "coffee-spark-ai-barista-d7d8c.firebasestorage.app",
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "1094114951578",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "1:1094114951578:web:06711b5b4e21c393c4ba23"
};

export const isFirebaseConfigured = true; // Real credentials are now baked in

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
