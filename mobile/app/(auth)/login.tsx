import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    Platform, ScrollView, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

const GOLD = '#D4AF37';
const GOLD_DIM = '#6B4C0E';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const { redirect } = useLocalSearchParams();

    const handleLogin = async () => {
        try {
            setError('');
            if (!email || !password) { setError('Please enter your email and password'); return; }
            setLoading(true);
            await login(email, password);
            if (redirect === 'checkout') {
                router.replace('/checkout');
            } else {
                router.replace('/(tabs)');
            }
        } catch (err: any) {
            setError(err.message || 'Sign in failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.root}>
            {/* ── Dark brand header ── */}
            <View style={styles.brandSection}>
                <SafeAreaView edges={['top']}>
                    <View style={styles.brandInner}>
                        {/* Left accent */}
                        <View style={styles.accentWrap}>
                            <View style={styles.accentLine} />
                            <View style={styles.diamond} />
                        </View>

                        <View style={styles.titleBlock}>
                            <Text style={styles.brandTitle}>DWENS</Text>
                            <Text style={styles.brandTagline}>YOUR PREMIUM STORE</Text>
                        </View>

                        {/* Right accent */}
                        <View style={styles.accentWrap}>
                            <View style={styles.diamond} />
                            <View style={styles.accentLine} />
                        </View>
                    </View>
                </SafeAreaView>
            </View>

            {/* ── Form ── */}
            <ScrollView contentContainerStyle={styles.formScroll} keyboardShouldPersistTaps="handled">
                <View style={styles.formCard}>
                    <Text style={styles.formTitle}>Sign In</Text>
                    <Text style={styles.formSub}>Welcome back to DWENS</Text>

                    {error ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    ) : null}

                    <View style={styles.field}>
                        <Text style={styles.label}>Email address</Text>
                        <TextInput
                            style={styles.input}
                            value={email}
                            onChangeText={setEmail}
                            placeholder="you@example.com"
                            placeholderTextColor="#9ca3af"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            autoComplete="email"
                        />
                    </View>

                    <View style={styles.field}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            value={password}
                            onChangeText={setPassword}
                            placeholder="Your password"
                            placeholderTextColor="#9ca3af"
                            secureTextEntry
                            autoComplete="password"
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
                        onPress={handleLogin}
                        disabled={loading}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.primaryBtnText}>
                            {loading ? 'Signing in…' : 'Sign In'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.forgotBtn}
                        onPress={() => router.push('/(auth)/forgot-password')}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.forgotBtnText}>Forgot your password?</Text>
                    </TouchableOpacity>

                    <View style={styles.dividerRow}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerLabel}>New to DWENS?</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <TouchableOpacity
                        style={styles.secondaryBtn}
                        onPress={() => router.push('/(auth)/register')}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.secondaryBtnText}>Create your DWENS account</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#080808' },

    // Brand section
    brandSection: { backgroundColor: '#080808' },
    brandInner: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 28,
        paddingHorizontal: 20,
    },
    accentWrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
    accentLine: { flex: 1, height: StyleSheet.hairlineWidth * 2, backgroundColor: GOLD_DIM },
    diamond: {
        width: 6, height: 6,
        borderWidth: 1, borderColor: GOLD,
        transform: [{ rotate: '45deg' }],
        marginHorizontal: 8,
    },
    titleBlock: { alignItems: 'center', paddingHorizontal: 12 },
    brandTitle: {
        color: GOLD,
        fontSize: 32,
        fontWeight: '900',
        letterSpacing: 10,
        fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
        textShadowColor: 'rgba(212,175,55,0.8)',
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 16,
        marginLeft: 10,
    },
    brandTagline: {
        color: GOLD_DIM,
        fontSize: 9,
        letterSpacing: 4,
        fontWeight: '600',
        marginTop: 3,
    },

    // Form
    formScroll: { flexGrow: 1 },
    formCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: 24,
        paddingTop: 28,
        paddingBottom: 40,
        marginTop: 4,
    },
    formTitle: { fontSize: 22, fontWeight: '800', color: '#111827', marginBottom: 4 },
    formSub:   { fontSize: 13, color: '#6b7280', marginBottom: 20 },

    errorBox: { backgroundColor: '#fef2f2', borderRadius: 8, padding: 12, marginBottom: 16 },
    errorText: { color: '#dc2626', fontSize: 13 },

    field: { marginBottom: 16 },
    label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
    input: {
        borderWidth: 1,
        borderColor: '#d1d5db',
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: Platform.OS === 'ios' ? 14 : 10,
        fontSize: 15,
        color: '#111827',
        backgroundColor: '#f9fafb',
    },

    primaryBtn: {
        backgroundColor: '#080808',
        borderRadius: 10,
        paddingVertical: 15,
        alignItems: 'center',
        marginTop: 4,
        borderWidth: 1,
        borderColor: GOLD,
    },
    primaryBtnText: { color: GOLD, fontSize: 15, fontWeight: '700', letterSpacing: 1 },

    forgotBtn: { alignItems: 'center', marginTop: 12 },
    forgotBtnText: { color: '#6b7280', fontSize: 13, textDecorationLine: 'underline' },

    dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 10 },
    dividerLine: { flex: 1, height: 1, backgroundColor: '#e5e7eb' },
    dividerLabel: { fontSize: 12, color: '#9ca3af' },

    secondaryBtn: {
        borderRadius: 10,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: '#374151',
    },
    secondaryBtnText: { color: '#374151', fontSize: 14, fontWeight: '600' },
});
