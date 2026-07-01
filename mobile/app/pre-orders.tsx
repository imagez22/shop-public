import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Pressable, Image } from 'react-native';
import { router } from 'expo-router';
import { Header } from '../components';
import { useAuth } from '../context/AuthContext';
import { useThemeColors } from '../context/ThemeContext';
import { preorderAPI } from '../services/api';
import { formatCurrency } from '@/utils';
import { Clock, CheckCircle, BellRing, XCircle, PackageSearch } from 'lucide-react-native';

function parseTs(ts: any): Date | null {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate();
    if (ts.seconds) return new Date(ts.seconds * 1000);
    return new Date(ts);
}

const STATUS_COLOR: Record<string, string> = {
    pending: '#d97706',
    notified: '#2563eb',
    fulfilled: '#16a34a',
    cancelled: '#9ca3af',
};

const STATUS_LABEL: Record<string, string> = {
    pending: 'Pending',
    notified: 'Stock Alert Sent',
    fulfilled: 'Fulfilled',
    cancelled: 'Cancelled',
};

const StatusIcon = ({ status }: { status: string }) => {
    const color = STATUS_COLOR[status] || '#9ca3af';
    const size = 14;
    if (status === 'pending') return <Clock size={size} color={color} />;
    if (status === 'notified') return <BellRing size={size} color={color} />;
    if (status === 'fulfilled') return <CheckCircle size={size} color={color} />;
    return <XCircle size={size} color={color} />;
};

export default function PreOrdersScreen() {
    const { user, isAuthenticated } = useAuth();
    const tc = useThemeColors();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;
        const uid = user.firebaseUserId || user.id;
        preorderAPI.getByUser(uid)
            .then(r => setOrders(r.data || []))
            .catch(() => setOrders([]))
            .finally(() => setLoading(false));
    }, [user]);

    if (!isAuthenticated) {
        return (
            <View style={styles.container}>
                <Header />
                <View style={styles.center}>
                    <Text style={styles.emptyTitle}>Sign in to view pre-orders</Text>
                    <Pressable style={styles.btn} onPress={() => router.push('/(auth)/login' as any)}>
                        <Text style={styles.btnText}>Sign In</Text>
                    </Pressable>
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: tc.bg }]}>
            <Header />
            <View style={[styles.titleRow, { backgroundColor: tc.card, borderBottomColor: tc.border }]}>
                <Text style={[styles.pageTitle, { color: tc.text }]}>My Pre-Orders</Text>
            </View>
            {loading ? (
                <View style={styles.center}><ActivityIndicator size="large" color="#D4AF37" /></View>
            ) : orders.length === 0 ? (
                <View style={styles.center}>
                    <PackageSearch size={52} color="#d1d5db" />
                    <Text style={styles.emptyTitle}>No pre-orders yet</Text>
                    <Text style={styles.emptySub}>Reserve upcoming products before they arrive in stock.</Text>
                    <Pressable style={styles.btn} onPress={() => router.push('/' as any)}>
                        <Text style={styles.btnText}>Browse Products</Text>
                    </Pressable>
                </View>
            ) : (
                <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
                    {orders.map((order: any) => {
                        const date = parseTs(order.createdAt);
                        const color = STATUS_COLOR[order.status] || '#9ca3af';
                        return (
                            <Pressable
                                key={order.id}
                                style={[styles.card, { backgroundColor: tc.card }]}
                                onPress={() => router.push(`/product/${order.productId}` as any)}
                            >
                                <View style={styles.cardLeft}>
                                    <View style={[styles.dot, { backgroundColor: color }]} />
                                </View>
                                <View style={styles.cardBody}>
                                    <Text style={styles.productName} numberOfLines={2}>{order.productName}</Text>
                                    <Text style={styles.price}>{formatCurrency(order.productPrice)}</Text>
                                    <View style={styles.statusRow}>
                                        <StatusIcon status={order.status} />
                                        <Text style={[styles.statusText, { color }]}>
                                            {STATUS_LABEL[order.status] || order.status}
                                        </Text>
                                        {order.status === 'notified' && (
                                            <Text style={styles.notifiedNote}> — now in stock!</Text>
                                        )}
                                    </View>
                                    {date && (
                                        <Text style={styles.date}>
                                            Placed {date.toLocaleDateString('en-GH', { day: 'numeric', month: 'short', year: 'numeric' })}
                                        </Text>
                                    )}
                                </View>
                                {order.status === 'notified' && (
                                    <View style={styles.orderNowBadge}>
                                        <Text style={styles.orderNowText}>Order Now →</Text>
                                    </View>
                                )}
                            </Pressable>
                        );
                    })}
                </ScrollView>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    titleRow: { paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
    pageTitle: { fontSize: 20, fontWeight: '700' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 },
    emptyTitle: { fontSize: 17, fontWeight: '600', color: '#374151', textAlign: 'center' },
    emptySub: { fontSize: 14, color: '#9ca3af', textAlign: 'center', lineHeight: 20 },
    btn: { backgroundColor: '#D4AF37', paddingHorizontal: 24, paddingVertical: 11, borderRadius: 8, marginTop: 4 },
    btnText: { color: '#111', fontWeight: '700', fontSize: 15 },
    card: {
        borderRadius: 10, padding: 14,
        flexDirection: 'row', gap: 12,
        shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 1 }, shadowRadius: 3, elevation: 1,
    },
    cardLeft: { alignItems: 'center', paddingTop: 4 },
    dot: { width: 10, height: 10, borderRadius: 5 },
    cardBody: { flex: 1, gap: 3 },
    productName: { fontSize: 15, fontWeight: '600', color: '#111827' },
    price: { fontSize: 14, fontWeight: '700', color: '#D4AF37' },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
    statusText: { fontSize: 13, fontWeight: '600' },
    notifiedNote: { fontSize: 12, color: '#16a34a', fontStyle: 'italic' },
    date: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
    orderNowBadge: { backgroundColor: '#f0fdf4', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, alignSelf: 'center' },
    orderNowText: { fontSize: 12, color: '#16a34a', fontWeight: '700' },
});
