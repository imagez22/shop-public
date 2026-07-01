import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Box } from '@/components/ui/box';
import { Header, BackBar } from '../../components';
import { hirePurchaseAPI } from '../../services/api';
import { ProductSkeletonGrid } from '../../components';
import { HirePurchase } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { functions } from '../../firebaseConfig';
import { httpsCallable } from 'firebase/functions';
import { formatCurrency } from '@/utils';
import { router } from 'expo-router';
import { CreditCard } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';
import { Platform } from 'react-native';

const STATUS_COLOR: Record<string, string> = {
    pending: '#f59e0b',
    approved: '#3b82f6',
    rejected: '#ef4444',
    active: '#16a34a',
    completed: '#6b7280',
    defaulted: '#dc2626',
};

const STATUS_LABEL: Record<string, string> = {
    pending: 'Pending Review',
    approved: 'Approved — Pay 1st Installment',
    rejected: 'Rejected',
    active: 'Active',
    completed: 'Completed',
    defaulted: 'Payment Failed',
};

export default function HirePurchaseScreen() {
    const { user, isAuthenticated } = useAuth();
    const [applications, setApplications] = useState<HirePurchase[]>([]);
    const [loading, setLoading] = useState(true);
    const [payingId, setPayingId] = useState<string | null>(null);

    useEffect(() => {
        if (!isAuthenticated || !user) { setLoading(false); return; }
        hirePurchaseAPI.getByUser(user.firebaseUserId || user.id)
            .then(r => setApplications(r.data))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [user, isAuthenticated]);

    const handlePayFirstInstallment = async (hp: HirePurchase) => {
        if (Platform.OS !== 'web') {
            alert('Payment is available on the web app. Please open DWENS on a browser.');
            return;
        }
        setPayingId(hp.id);
        try {
            const PaystackPop = (await import('@paystack/inline-js')).default;
            const popup = new PaystackPop();
            const reference = `HP-${hp.id}-1-${Date.now()}`;

            popup.newTransaction({
                key: process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY!,
                email: hp.userEmail,
                amount: Math.round(hp.installmentAmount * 100),
                reference,
                onSuccess: async (transaction: any) => {
                    try {
                        const verifyFn = httpsCallable(functions, 'verifyAndActivateHirePurchase');
                        await verifyFn({ hirePurchaseId: hp.id, reference: transaction.reference });
                        // Refresh list
                        if (user) {
                            const r = await hirePurchaseAPI.getByUser(user.firebaseUserId || user.id);
                            setApplications(r.data);
                        }
                        alert('First installment paid! Your hire purchase plan is now active.');
                    } catch {
                        alert('Payment received but activation failed. Please contact support.');
                    }
                },
                onCancel: () => {},
            });
        } catch {
            alert('Could not open payment. Please try again.');
        } finally {
            setPayingId(null);
        }
    };

    if (!isAuthenticated) {
        return (
            <Box className="flex-1 bg-white">
                <Header />
                <BackBar title="Hire Purchase" />
                <View style={styles.empty}>
                    <Icon as={CreditCard} size="xl" style={{ color: '#d1d5db', marginBottom: 12 }} />
                    <Text style={styles.emptyTitle}>Sign in to view your plans</Text>
                    <TouchableOpacity style={styles.signInBtn} onPress={() => router.push('/(auth)/login')}>
                        <Text style={styles.signInBtnText}>Sign In</Text>
                    </TouchableOpacity>
                </View>
            </Box>
        );
    }

    return (
        <Box className="flex-1 bg-gray-100">
            <Header />
            <BackBar title="My Hire Purchase" />
            <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
                {loading ? (
                    <ProductSkeletonGrid count={3} />
                ) : applications.length === 0 ? (
                    <View style={styles.empty}>
                        <Icon as={CreditCard} size="xl" style={{ color: '#d1d5db', marginBottom: 12 }} />
                        <Text style={styles.emptyTitle}>No hire purchase plans yet</Text>
                        <Text style={styles.emptyMsg}>Browse products marked "Buy on Hire Purchase" to get started.</Text>
                    </View>
                ) : (
                    applications.map(hp => (
                        <View key={hp.id} style={styles.card}>
                            {/* Status badge */}
                            <View style={[styles.statusBadge, { backgroundColor: STATUS_COLOR[hp.status] + '1a' }]}>
                                <View style={[styles.statusDot, { backgroundColor: STATUS_COLOR[hp.status] }]} />
                                <Text style={[styles.statusText, { color: STATUS_COLOR[hp.status] }]}>
                                    {STATUS_LABEL[hp.status]}
                                </Text>
                            </View>

                            <Text style={styles.productName}>{hp.productName}</Text>
                            <Text style={styles.planSummary}>
                                {formatCurrency(hp.installmentAmount)}/month × {hp.plan} months
                            </Text>

                            {/* Progress bar */}
                            {(hp.status === 'active' || hp.status === 'completed') && (
                                <View style={styles.progressWrap}>
                                    <View style={styles.progressTrack}>
                                        <View style={[styles.progressFill, { width: `${(hp.paidInstallments / hp.plan) * 100}%` }]} />
                                    </View>
                                    <Text style={styles.progressLabel}>
                                        {hp.paidInstallments}/{hp.plan} paid
                                    </Text>
                                </View>
                            )}

                            {hp.nextPaymentDate && hp.status === 'active' && (
                                <Text style={styles.nextDate}>
                                    Next charge: {new Date(hp.nextPaymentDate).toLocaleDateString('en-GH', { day: 'numeric', month: 'long', year: 'numeric' })}
                                </Text>
                            )}

                            {hp.status === 'rejected' && hp.rejectionReason && (
                                <Text style={styles.rejectionReason}>Reason: {hp.rejectionReason}</Text>
                            )}

                            {/* Pay first installment */}
                            {hp.status === 'approved' && (
                                <TouchableOpacity
                                    style={[styles.payBtn, payingId === hp.id && styles.payBtnDisabled]}
                                    onPress={() => handlePayFirstInstallment(hp)}
                                    disabled={payingId === hp.id}
                                >
                                    {payingId === hp.id
                                        ? <ActivityIndicator color="#111827" />
                                        : <Text style={styles.payBtnText}>Pay First Installment — {formatCurrency(hp.installmentAmount)}</Text>
                                    }
                                </TouchableOpacity>
                            )}

                            {/* Payment history */}
                            {hp.payments.length > 0 && (
                                <View style={styles.paymentsSection}>
                                    <Text style={styles.paymentsTitle}>Payment History</Text>
                                    {hp.payments.map(p => (
                                        <View key={p.index} style={styles.paymentRow}>
                                            <Text style={styles.paymentIndex}>#{p.index}</Text>
                                            <Text style={styles.paymentDue}>{new Date(p.dueDate).toLocaleDateString()}</Text>
                                            <View style={[styles.paymentStatus, { backgroundColor: p.status === 'paid' ? '#dcfce7' : p.status === 'failed' ? '#fee2e2' : '#f3f4f6' }]}>
                                                <Text style={{ fontSize: 10, fontWeight: '700', color: p.status === 'paid' ? '#16a34a' : p.status === 'failed' ? '#dc2626' : '#6b7280' }}>
                                                    {p.status.toUpperCase()}
                                                </Text>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </View>
                    ))
                )}
            </ScrollView>
        </Box>
    );
}

const styles = StyleSheet.create({
    empty: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 32 },
    emptyTitle: { fontSize: 17, fontWeight: '700', color: '#374151', marginBottom: 8, textAlign: 'center' },
    emptyMsg: { fontSize: 13, color: '#9ca3af', textAlign: 'center', lineHeight: 20 },
    signInBtn: { marginTop: 16, backgroundColor: '#facc15', borderRadius: 999, paddingHorizontal: 32, paddingVertical: 12 },
    signInBtnText: { fontWeight: '700', color: '#111827' },
    card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e5e7eb', gap: 10, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, elevation: 1 },
    statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
    statusDot: { width: 6, height: 6, borderRadius: 99 },
    statusText: { fontSize: 12, fontWeight: '700' },
    productName: { fontSize: 15, fontWeight: '700', color: '#111827' },
    planSummary: { fontSize: 13, color: '#6b7280' },
    progressWrap: { gap: 4 },
    progressTrack: { height: 6, backgroundColor: '#e5e7eb', borderRadius: 99, overflow: 'hidden' },
    progressFill: { height: 6, backgroundColor: '#16a34a', borderRadius: 99 },
    progressLabel: { fontSize: 11, color: '#6b7280' },
    nextDate: { fontSize: 12, color: '#3b82f6', fontWeight: '500' },
    rejectionReason: { fontSize: 12, color: '#ef4444' },
    payBtn: { backgroundColor: '#facc15', borderRadius: 999, height: 46, justifyContent: 'center', alignItems: 'center' },
    payBtnDisabled: { opacity: 0.6 },
    payBtnText: { fontWeight: '700', color: '#111827', fontSize: 14 },
    paymentsSection: { borderTopWidth: 1, borderTopColor: '#f3f4f6', paddingTop: 10, gap: 6 },
    paymentsTitle: { fontSize: 12, fontWeight: '700', color: '#374151', marginBottom: 4 },
    paymentRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    paymentIndex: { width: 20, fontSize: 11, color: '#9ca3af', fontWeight: '600' },
    paymentDue: { flex: 1, fontSize: 11, color: '#374151' },
    paymentStatus: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
});
