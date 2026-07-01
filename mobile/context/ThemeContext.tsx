import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

interface ThemeContextType {
    mode: ThemeMode;
    theme: ResolvedTheme;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
    mode: 'system',
    theme: 'light',
    toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const systemScheme = useColorScheme();
    const [mode, setMode] = useState<ThemeMode>('system');

    useEffect(() => {
        AsyncStorage.getItem('dwens-theme').then(stored => {
            if (stored === 'light' || stored === 'dark') setMode(stored);
        });
    }, []);

    const theme: ResolvedTheme =
        mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

    const toggleTheme = async () => {
        const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
        setMode(next);
        await AsyncStorage.setItem('dwens-theme', next);
    };

    return (
        <ThemeContext.Provider value={{ mode, theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => useContext(ThemeContext);

export const colors = {
    light: {
        bg: '#f3f4f6',
        card: '#ffffff',
        text: '#111827',
        subtext: '#6b7280',
        border: '#e5e7eb',
        input: '#f9fafb',
        accent: '#D4AF37',
        navBg: '#ffffff',
        sectionBg: '#ffffff',
        muted: '#9ca3af',
        imageBg: '#f9fafb',
        price: '#111827',
    },
    dark: {
        bg: '#080808',
        card: '#111111',
        text: '#f0f0f0',
        subtext: '#9a9a9a',
        border: '#272727',
        input: '#1c1c1c',
        accent: '#D4AF37',
        navBg: '#111111',
        sectionBg: '#111111',
        muted: '#555555',
        imageBg: '#1a1a1a',
        price: '#D4AF37',
    },
} as const;

export type ThemeColors = typeof colors.light;

export function useThemeColors() {
    const { theme } = useTheme();
    return colors[theme];
}
