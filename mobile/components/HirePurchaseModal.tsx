import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Product, HirePurchasePlan } from '../types';
import { hirePurchaseAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency } from '@/utils';
import { X, CreditCard } from 'lucide-react-native';
import { Icon } from '@/components/ui/icon';

interface Props {
    product: Product;
    isOpen: boolean;
    onClose: () => void;
}

const PLANS: { months: HirePurchasePlan; label: string }[] = [
    { months: 1, label: '1 Month' },
    { months: 2, label: '2 Months' },
    { months: 3, label: '3 Months' },
];

export function HirePurchaseModal({ product, isOpen, onClose }: Props) {
    const { user } = useAuth();
    const [selectedPlan, setSelectedPlan] = useState<HirePurchasePlan>(1);
    const [loading, setLoading] = useState(false);
    const [applied, setApplied] = useState(false);

    const installmentAmount = Math.ceil(product.price / selectedPlan);

    const handleApply = async () => {
        if (!user) { Alert.alert('Sign in required', 'Please sign in to apply for hire purchase.'); return; }
        setLoading(true);
        try {
            await hirePurchaseAPI.apply({
                userId: user.id,
                firebaseUserId: user.firebaseUserId || user.id,
                userName: user.name,
                userEmail: user.email,
                productId: product.id,
                productName: product.name,
                productImage: product.images?.[0],
                productPrice: product.price,
                plan: selectedPlan,
                installmentAmount,
            });
            setApplied(true);
        } catch {
            Alert.alert('Error', 'Could not submit your application. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setApplied(false);
        setSelectedPlan(3);
        onClose();
    };

    return (
        <Modal visible={isOpen} transparent animationType="slide" onRequestClose={handleClose}>
            <View style={styles.overlay}>
                <View style={styles.sheet}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <Icon as={CreditCard} size="sm" style={{ color: '#d4af37' }} />
                            <Text style={styles.headerTitle}>Hire Purchase</Text>
                        </View>
                        <TouchableOpacity onPress={handleClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                            <Icon as={X} size="sm" style={{ color: '#6b7280' }} />
                        </TouchableOpacity>
                    </View>

                    {applied ? (
                        <View style={styles.success}>
                            <Text style={styles.successIcon}>✓</Text>
                            <Text style={styles.successTitle}>Application Submitted!</Text>
                            <Text style={styles.successMsg}>
                                Your hire purchase application for{' '}
                                <Text style={{ fontWeight: '700' }}>{product.name}</Text> has been received.
                                We'll notify you once it's reviewed — usually within 24 hours.
                            </Text>
                            <TouchableOpacity style={styles.doneBtn} onPress={handleClose}>
                                <Text style={styles.doneBtnText}>Done</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <>
                            <Text style={styles.productName} numberOfLines={2}>{product.name}</Text>
                            <Text style={styles.totalLabel}>
                                Total price: <Text style={styles.totalValue}>{formatCurrency(product.price)}</Text>
                            </Text>

                            {/* Plan selector */}
                            <Text style={styles.sectionLabel}>Choose a payment plan</Text>
                            <View style={styles.planRow}>
                                {PLANS.map(({ months, label }) => {
                                    const amt = Math.ceil(product.price / months);
                                    const isSelected = selectedPlan === months;
                                    return (
                                        <TouchableOpacity
                                            key={months}
                                            style={[styles.planCard, isSelected && styles.planCardSelected]}
                                            onPress={() => setSelectedPlan(months)}
                                        >
                                            <Text style={[styles.planMonths, isSelected && styles.planMonthsSelected]}>
                                                {label}
                                            </Text>
                                            <Text style={[styles.planAmount, isSelected && styles.planAmountSelected]}>
                                                {formatCurrency(amt)}/mo
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            {/* Summary */}
                            <View style={styles.summary}>
                                <View style={styles.summaryRow}>
                                    <Text style={styles.summaryKey}>Monthly installment</Text>
                                    <Text style={styles.summaryVal}>{formatCurrency(installmentAmount)}</Text>
                                </View>
                                <View style={styles.summaryRow}>
                                    <Text style={styles.summaryKey}>Duration</Text>
                                    <Text style={styles.summaryVal}>{selectedPlan} months</Text>
                                </View>
                                <View style={styles.summaryRow}>
                                    <Text style={styles.summaryKey}>Total payable</Text>
                                    <Text style={styles.summaryVal}>{formatCurrency(installmentAmount * selectedPlan)}</Text>
                                </View>
                            </View>

                            <Text style={styles.note}>
                                Admin approval required. First installment charged via Paystack upon approval. Subsequent installments auto-charged monthly.
                            </Text>

                            <TouchableOpacity
                                style={[styles.applyBtn, loading && styles.applyBtnDisabled]}
                                onPress={handleApply}
                                disabled={loading}
                            >
                                {loading
                                    ? <ActivityIndicator color="#111827" />
                                    : <Text style={styles.applyBtnText}>Apply for Hire Purchase</Text>
                                }
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    sheet: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 36 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
    productName: { fontSize: 14, color: '#374151', marginBottom: 4 },
    totalLabel: { fontSize: 13, color: '#6b7280', marginBottom: 16 },
    totalValue: { fontWeight: '700', color: '#111827' },
    sectionLabel: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 10 },
    planRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
    planCard: { flex: 1, borderWidth: 1.5, borderColor: '#e5e7eb', borderRadius: 10, padding: 12, alignItems: 'center' },
    planCardSelected: { borderColor: '#d4af37', backgroundColor: '#fefce8' },
    planMonths: { fontSize: 13, fontWeight: '700', color: '#374151', marginBottom: 4 },
    planMonthsSelected: { color: '#92400e' },
    planAmount: { fontSize: 12, color: '#6b7280' },
    planAmountSelected: { color: '#92400e', fontWeight: '600' },
    summary: { backgroundColor: '#f9fafb', borderRadius: 10, padding: 14, gap: 8, marginBottom: 12 },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
    summaryKey: { fontSize: 13, color: '#6b7280' },
    summaryVal: { fontSize: 13, fontWeight: '700', color: '#111827' },
    note: { fontSize: 11, color: '#9ca3af', lineHeight: 16, marginBottom: 16 },
    applyBtn: { backgroundColor: '#facc15', borderRadius: 999, height: 50, justifyContent: 'center', alignItems: 'center' },
    applyBtnDisabled: { opacity: 0.6 },
    applyBtnText: { fontSize: 15, fontWeight: '700', color: '#111827' },
    // Success state
    success: { alignItems: 'center', paddingVertical: 24 },
    successIcon: { fontSize: 48, color: '#16a34a', marginBottom: 12 },
    successTitle: { fontSize: 20, fontWeight: '800', color: '#111827', marginBottom: 8 },
    successMsg: { fontSize: 14, color: '#6b7280', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
    doneBtn: { backgroundColor: '#111827', borderRadius: 999, paddingHorizontal: 40, paddingVertical: 14 },
    doneBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
