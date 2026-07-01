import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';

const GOLD = '#D4AF37';
const GOLD_DIM = '#6B4C0E';

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');
    const { resetPassword } = useAuth();

    const handleSend = async () => {
        if (!email.trim()) { setError('Please enter your email address'); return; }
        setError('');
        setLoading(true);
        try {
            await resetPassword(email.trim());
            setSent(true);
        } catch (err: any) {
            const msg = err?.code === 'auth/user-not-found'
                ? 'No account found with that email.'
                : err?.code === 'auth/invalid-email'
                ? 'Please enter a valid email address.'
                : 'Failed to send reset email. Please try again.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.root}>
            {/* Brand header */}
            <View style={styles.brandSection}>
                <SafeAreaView edges={['top']}>
                    <View style={styles.brandInner}>
                        <View style={styles.accentWrap}>
                            <View style={styles.accentLine} />
                            <View style={styles.diamond} />
                        </View>
                        <View style={styles.titleBlock}>
                            <Text style={styles.brandTitle}>DWENS</Text>
                            <Text style={styles.brandTagline}>YOUR PREMIUM STORE</Text>
                        </View>
                        <View style={styles.accentWrap}>
                            <View style={styles.diamond} />
                            <View style={styles.accentLine} />
                        </View>
                    </View>
                </SafeAreaView>
            </View>

            <ScrollView contentContainerStyle={styles.formScroll} keyboardShouldPersistTaps="handled">
                <View style={styles.formCard}>
                    <Text style={styles.formTitle}>Reset Password</Text>
                    <Text style={styles.formSub}>
                        {sent
                            ? "Check your inbox! We've sent a password reset link."
                            : "Enter your email and we'll send you a reset link."}
                    </Text>

                    {error ? (
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    ) : null}

                    {sent ? (
                        <>
                            <View style={styles.successBox}>
                                <Text style={styles.successText}>✅  Reset email sent to {email}</Text>
                                <Text style={styles.successSub}>Check your spam folder if you don't see it.</Text>
                            </View>
                            <TouchableOpacity style={styles.primaryBtn} onPress={() => router.replace('/(auth)/login')} activeOpacity={0.85}>
                                <Text style={styles.primaryBtnText}>Back to Sign In</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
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
                                    autoFocus
                                />
                            </View>

                            <TouchableOpacity
                                style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
                                onPress={handleSend}
                                disabled={loading}
                                activeOpacity={0.85}
                            >
                                <Text style={styles.primaryBtnText}>
                                    {loading ? 'Sending…' : 'Send Reset Link'}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.8}>
                                <Text style={styles.backBtnText}>← Back to Sign In</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, backgroundColor: '#080808' },
    brandSection: { backgroundColor: '#080808' },
    brandInner: { flexDirection: 'row', alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20 },
    accentWrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
    accentLine: { flex: 1, height: StyleSheet.hairlineWidth * 2, backgroundColor: GOLD_DIM },
    diamond: { width: 6, height: 6, borderWidth: 1, borderColor: GOLD, transform: [{ rotate: '45deg' }], marginHorizontal: 8 },
    titleBlock: { alignItems: 'center', paddingHorizontal: 12 },
    brandTitle: {
        color: GOLD, fontSize: 32, fontWeight: '900', letterSpacing: 10,
        fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
        textShadowColor: 'rgba(212,175,55,0.8)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 16, marginLeft: 10,
    },
    brandTagline: { color: GOLD_DIM, fontSize: 9, letterSpacing: 4, fontWeight: '600', marginTop: 3 },

    formScroll: { flexGrow: 1 },
    formCard: { flex: 1, backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 24, paddingTop: 28, paddingBottom: 40, marginTop: 4 },
    formTitle: { fontSize: 22, fontWeight: '800', color: '#111827', marginBottom: 4 },
    formSub: { fontSize: 13, color: '#6b7280', marginBottom: 20 },

    errorBox: { backgroundColor: '#fef2f2', borderRadius: 8, padding: 12, marginBottom: 16 },
    errorText: { color: '#dc2626', fontSize: 13 },

    successBox: { backgroundColor: '#f0fdf4', borderRadius: 8, padding: 16, marginBottom: 20 },
    successText: { color: '#16a34a', fontSize: 14, fontWeight: '600' },
    successSub: { color: '#4ade80', fontSize: 12, marginTop: 4 },

    field: { marginBottom: 16 },
    label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6 },
    input: {
        borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10,
        paddingHorizontal: 14, paddingVertical: Platform.OS === 'ios' ? 14 : 10,
        fontSize: 15, color: '#111827', backgroundColor: '#f9fafb',
    },

    primaryBtn: { backgroundColor: '#080808', borderRadius: 10, paddingVertical: 15, alignItems: 'center', marginTop: 4, borderWidth: 1, borderColor: GOLD },
    primaryBtnText: { color: GOLD, fontSize: 15, fontWeight: '700', letterSpacing: 1 },

    backBtn: { marginTop: 16, alignItems: 'center' },
    backBtnText: { color: '#6b7280', fontSize: 13 },
});
