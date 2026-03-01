'use client';

import { useState, useEffect, createContext, useContext } from 'react';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    User,
    AuthError
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase';

// ----- Mock user store for demo mode -----
type MockUser = { name: string; email: string; age?: string; role: 'citizen' | 'industry'; points: number };
let mockUsers: Record<string, MockUser> = {};
let mockCurrentUser: MockUser | null = null;

// ----- Auth Context -----
interface AuthContextType {
    user: User | MockUser | null;
    loading: boolean;
    isDemo: boolean;
    signUp: (email: string, password: string, name: string, age: string, role: 'citizen' | 'industry') => Promise<void>;
    logIn: (email: string, password: string) => Promise<void>;
    logOut: () => Promise<void>;
    error: string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | MockUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const isDemo = !isFirebaseConfigured;

    useEffect(() => {
        if (isDemo) {
            // Demo mode: restore from sessionStorage
            const saved = sessionStorage.getItem('tc_demo_user');
            if (saved) {
                mockCurrentUser = JSON.parse(saved);
                setUser(mockCurrentUser);
            }
            setLoading(false);
            return;
        }

        // Real Firebase mode
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setUser(firebaseUser);
            setLoading(false);
        });
        return () => unsubscribe();
    }, [isDemo]);

    const signUp = async (email: string, password: string, name: string, age: string, role: 'citizen' | 'industry') => {
        setError(null);
        try {
            if (isDemo) {
                // Demo sign up
                if (password.length < 6) throw new Error('Password must be at least 6 characters.');
                if (mockUsers[email]) throw new Error('Email already in use.');
                const newUser: MockUser = { name, email, age, role, points: 0 };
                mockUsers[email] = newUser;
                mockCurrentUser = newUser;
                sessionStorage.setItem('tc_demo_user', JSON.stringify(newUser));
                setUser(newUser);
                return;
            }
            // Real Firebase sign up
            const cred = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(cred.user, { displayName: name });
            await setDoc(doc(db, 'users', cred.user.uid), {
                name, email, age, role, points: 0,
                createdAt: serverTimestamp()
            });
            setUser(cred.user);
        } catch (err: any) {
            const msg = parseAuthError(err);
            setError(msg);
            throw new Error(msg);
        }
    };

    const logIn = async (email: string, password: string) => {
        setError(null);
        try {
            if (isDemo) {
                // Demo login
                const u = mockUsers[email];
                if (!u) throw new Error('No account found with this email. Please sign up first.');
                if (password.length < 6) throw new Error('Incorrect password.');
                mockCurrentUser = u;
                sessionStorage.setItem('tc_demo_user', JSON.stringify(u));
                setUser(u);
                return;
            }
            // Real Firebase login
            const cred = await signInWithEmailAndPassword(auth, email, password);
            setUser(cred.user);
        } catch (err: any) {
            const msg = parseAuthError(err);
            setError(msg);
            throw new Error(msg);
        }
    };

    const logOut = async () => {
        if (isDemo) {
            mockCurrentUser = null;
            sessionStorage.removeItem('tc_demo_user');
            setUser(null);
            return;
        }
        await signOut(auth);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, isDemo, signUp, logIn, logOut, error }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}

function parseAuthError(err: any): string {
    const code = err?.code || '';
    const map: Record<string, string> = {
        'auth/configuration-not-found': 'Email/Password sign-in is not enabled. Go to Firebase Console → Authentication → Sign-in method → Enable Email/Password.',
        'auth/email-already-in-use': 'This email is already registered. Try logging in instead.',
        'auth/weak-password': 'Password must be at least 6 characters.',
        'auth/user-not-found': 'No account found with this email. Please sign up first.',
        'auth/wrong-password': 'Incorrect password. Please try again.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
        'auth/network-request-failed': 'Network error. Check your connection.',
        'auth/invalid-credential': 'Invalid email or password. Please try again.',
        'auth/operation-not-allowed': 'Email/Password sign-in is not enabled in Firebase Console.',
    };
    return map[code] || err?.message || 'Something went wrong. Please try again.';
}
