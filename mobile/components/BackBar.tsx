import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { useThemeColors } from '../context/ThemeContext';

interface BackBarProps {
    title?: string;
    fallback?: string;
}

export function BackBar({ title, fallback = '/(tabs)/' }: BackBarProps) {
    const tc = useThemeColors();

    const handleBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace(fallback as any);
        }
    };

    return (
        <View style={[styles.bar, { backgroundColor: tc.card, borderBottomColor: tc.border }]}>
            <TouchableOpacity onPress={handleBack} style={styles.btn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Icon as={ChevronLeft} size="md" style={{ color: tc.text }} />
                <Text style={[styles.backText, { color: tc.text }]}>Back</Text>
            </TouchableOpacity>
            {title && <Text style={[styles.title, { color: tc.text }]}>{title}</Text>}
            {title && <View style={styles.spacer} />}
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
    },
    btn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    backText: { fontSize: 15, fontWeight: '500' },
    title: { flex: 1, textAlign: 'center', fontSize: 16, fontWeight: '700' },
    spacer: { width: 60 },
});
