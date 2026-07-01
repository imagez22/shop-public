import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';
import { auth, db } from '../firebaseConfig';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { registerPushToken } from '../services/notifications';

const USER_CACHE_KEY = '@user_profile';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password?: string) => Promise<void>;
    register: (userData: Partial<User>) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (data: Partial<User>) => Promise<void>;
    resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // 1. Serve cached profile instantly — unblocks the UI before Firestore responds.
                const cached = await AsyncStorage.getItem(USER_CACHE_KEY);
                if (cached) {
                    setUser(JSON.parse(cached));
                    setIsLoading(false);
                }

                // 2. Refresh from Firestore in background; update cache on success.
                const directSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
                if (directSnap.exists()) {
                    const u = { id: directSnap.id, ...directSnap.data() } as User;
                    setUser(u);
                    AsyncStorage.setItem(USER_CACHE_KEY, JSON.stringify(u));
                    registerPushToken(firebaseUser.uid);
                } else {
                    // Legacy fallback: doc ID was auto-incremented string
                    const q = query(collection(db, 'users'), where('firebaseUserId', '==', firebaseUser.uid));
                    const snap = await getDocs(q);
                    if (!snap.empty) {
                        const d = snap.docs[0];
                        const u = { id: d.id, ...d.data() } as User;
                        setUser(u);
                        AsyncStorage.setItem(USER_CACHE_KEY, JSON.stringify(u));
                    } else {
                        setUser({
                            id: firebaseUser.uid,
                            email: firebaseUser.email!,
                            name: firebaseUser.displayName || 'User',
                            addresses: [],
                            firebaseUserId: firebaseUser.uid,
                        } as any);
                    }
                }
            } else {
                setUser(null);
                AsyncStorage.removeItem(USER_CACHE_KEY);
            }
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const login = async (email: string, password?: string) => {
        if (!password) throw new Error('Password is required');
        if (email.trim().toLowerCase() === 'admin@dwensgh.com') {
            throw new Error('This account is for admin use only. Please use the admin panel.');
        }
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (error: any) {
            throw error;
        }
    };

    const register = async (userData: Partial<User>) => {
        if (!userData.email || !userData.password) throw new Error('Email and password required');

        const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
        const firebaseUser = userCredential.user;

        // Use Firebase UID as document ID — no collection scan needed
        const newUser: User = {
            id: firebaseUser.uid,
            email: userData.email,
            name: userData.name || 'User',
            phone: userData.phone || null,
            addresses: [],
            firebaseUserId: firebaseUser.uid,
        } as any;

        await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
        setUser(newUser);
    };

    const logout = async () => {
        await AsyncStorage.removeItem(USER_CACHE_KEY);
        await signOut(auth);
    };

    const updateUser = async (data: Partial<User>) => {
        if (!user) return;
        await setDoc(doc(db, 'users', user.id), data, { merge: true });
        const updated = { ...user, ...data };
        setUser(updated);
        await AsyncStorage.setItem(USER_CACHE_KEY, JSON.stringify(updated));
    };

    const resetPassword = async (email: string) => {
        await sendPasswordResetEmail(auth, email);
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, register, logout, updateUser, resetPassword }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
