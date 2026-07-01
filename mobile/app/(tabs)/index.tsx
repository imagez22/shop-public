import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, View, StyleSheet, Text, Image as RNImage, Pressable, ActivityIndicator } from 'react-native';
import { Box } from "@/components/ui/box";
import { Spinner } from "@/components/ui/spinner";
import { Header, BannerCarousel, CategoryList, ProductCard, AIChatWidget, ProductSkeletonGrid } from '../../components';
import { productAPI, orderAPI } from '../../services/api';
import { Product, Category, Banner } from '../../types';
import { useResponsive } from '../../hooks/use-responsive';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useThemeColors } from '../../context/ThemeContext';
import { router } from 'expo-router';
import { formatCurrency } from '@/utils';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';

export default function HomeScreen() {
    const [recommended, setRecommended] = useState<Product[]>([]);
    const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const [deals, setDeals] = useState<Product[]>([]);
    const [bestsellers, setBestsellers] = useState<Product[]>([]);
    const [highPurchase, setHighPurchase] = useState<Product[]>([]);
    const [preOrderProducts, setPreOrderProducts] = useState<Product[]>([]);

    const [categories, setCategories] = useState<Category[]>([]);
    const [banners, setBanners] = useState<Banner[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isNewUser, setIsNewUser] = useState(true);
    const [forYouProducts, setForYouProducts] = useState<Product[]>([]);

    const { columns, isDesktop } = useResponsive();
    const { user, isAuthenticated } = useAuth();
    const { items: cartItems } = useCart();
    const tc = useThemeColors();
    const cardWidth = `${(100 / columns).toFixed(2)}%` as any;

    const fetchData = async () => {
        try {
            const [dealsRes, bestsellersRes, hpRes, preRes, catRes, bannerRes, pageRes] = await Promise.all([
                productAPI.getDeals(),
                productAPI.getBestsellers(),
                productAPI.getHighPurchase(),
                productAPI.getPreOrders(),
                productAPI.getCategories(),
                productAPI.getBanners(),
                productAPI.getPaginated(),
            ]);
            setDeals(dealsRes.data);
            setBestsellers(bestsellersRes.data);
            setHighPurchase(hpRes.data);
            setPreOrderProducts(preRes.data);
            setCategories(catRes.data);
            setBanners(bannerRes.data);
            setRecommended(pageRes.data);
            setLastDoc(pageRes.lastDoc);
            setHasMore(pageRes.hasMore);
        } catch (error) {
            console.error('Error fetching home data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const loadMoreRecommended = useCallback(async () => {
        if (!hasMore || loadingMore || !lastDoc) return;
        setLoadingMore(true);
        try {
            const pageRes = await productAPI.getPaginated(lastDoc);
            setRecommended(prev => [...prev, ...pageRes.data]);
            setLastDoc(pageRes.lastDoc);
            setHasMore(pageRes.hasMore);
        } catch (e) {
            console.error('Load more failed:', e);
        } finally {
            setLoadingMore(false);
        }
    }, [hasMore, loadingMore, lastDoc]);

    // limit(1) check — fetches at most 1 doc instead of all orders
    useEffect(() => {
        const checkNewUser = async () => {
            if (!isAuthenticated || !user) { setIsNewUser(true); return; }
            try {
                const has = await orderAPI.hasOrders(user.firebaseUserId || user.id);
                setIsNewUser(!has);
            } catch {
                setIsNewUser(true);
            }
        };
        checkNewUser();
    }, [isAuthenticated, user?.id]);

    // Build "For You" picks from recommended page
    useEffect(() => {
        if (recommended.length === 0) return;
        if (isNewUser) {
            const inStock = recommended.filter(p => p.inStock !== false);
            const shuffled = [...inStock].sort(() => Math.random() - 0.5);
            setForYouProducts(shuffled.slice(0, 5));
        } else {
            const cartCats = new Set(cartItems.map(i => i.product?.category).filter(Boolean));
            const related = recommended.filter(p => cartCats.has(p.category) && p.inStock !== false);
            const others = recommended.filter(p => !cartCats.has(p.category) && p.inStock !== false);
            setForYouProducts([...related, ...others].sort(() => Math.random() - 0.5).slice(0, 8));
        }
    }, [recommended.length, isNewUser, cartItems.length]);

    useEffect(() => { fetchData(); }, []);

    const onRefresh = () => { setRefreshing(true); fetchData(); };

    // Must be defined before any early return — Rules of Hooks.
    const ListHeader = useMemo(() => (
        <View>
            <BannerCarousel banners={banners} />

            {forYouProducts.length > 0 && (
                <View style={[styles.forYouSection, { backgroundColor: tc.card }]}>
                    <View style={styles.forYouHeader}>
                        <Text style={[styles.forYouTitle, { color: tc.text }]}>
                            {isNewUser ? '🎉 Welcome! Special First-Order Picks' : '✨ Picked For You'}
                        </Text>
                        {isNewUser && (
                            <View style={styles.discountBadge}>
                                <Text style={styles.discountBadgeText}>5% OFF</Text>
                            </View>
                        )}
                    </View>
                    {isNewUser && (
                        <Text style={[styles.forYouSub, { color: tc.subtext }]}>
                            Use code <Text style={{ fontWeight: '800', color: '#d97706' }}>WELCOME5</Text> at checkout · 5% off your first order
                        </Text>
                    )}
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={forYouProducts}
                        keyExtractor={p => p.id}
                        style={{ marginTop: 10 }}
                        renderItem={({ item: product }) => {
                            const imgUri = product.images?.[0] || (product as any).image;
                            const discountedPrice = (product.price * 0.95).toFixed(2);
                            return (
                                <Pressable
                                    style={[styles.forYouCard, { backgroundColor: tc.card, borderColor: tc.border }]}
                                    onPress={() => router.push(`/product/${product.id}` as any)}
                                >
                                    <View style={[styles.forYouImgWrap, { backgroundColor: tc.imageBg }]}>
                                        <RNImage source={{ uri: imgUri }} style={styles.forYouImg} resizeMode="cover" />
                                        {isNewUser && (
                                            <View style={styles.offBadge}>
                                                <Text style={styles.offBadgeText}>5% OFF</Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text style={[styles.forYouName, { color: tc.text }]} numberOfLines={2}>{product.name}</Text>
                                    <View style={styles.forYouPriceRow}>
                                        <Text style={[styles.forYouPrice, { color: tc.price }]}>
                                            GH₵{isNewUser ? discountedPrice : product.price}
                                        </Text>
                                        {isNewUser && (
                                            <Text style={[styles.forYouOldPrice, { color: tc.muted }]}>GH₵{product.price}</Text>
                                        )}
                                    </View>
                                </Pressable>
                            );
                        }}
                    />
                </View>
            )}

            <View style={[styles.sections, { backgroundColor: tc.bg }]}>
                <CategoryList categories={categories} />

                {deals.length > 0 && (
                    <View style={[styles.sectionBlock, { backgroundColor: tc.card }]}>
                        <Text style={[styles.sectionBlockTitle, { color: tc.text }]}>Deals of the Day</Text>
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={deals}
                            keyExtractor={p => p.id}
                            renderItem={({ item: product }) => (
                                <View style={{ width: isDesktop ? 240 : 180 }}>
                                    <ProductCard product={product} />
                                </View>
                            )}
                        />
                    </View>
                )}

                {bestsellers.length > 0 && (
                    <View style={[styles.sectionBlock, { backgroundColor: tc.card }]}>
                        <Text style={[styles.sectionBlockTitle, { color: tc.text }]}>Best Sellers</Text>
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={bestsellers}
                            keyExtractor={p => p.id}
                            renderItem={({ item: product }) => (
                                <View style={{ width: isDesktop ? 240 : 180 }}>
                                    <ProductCard product={product} />
                                </View>
                            )}
                        />
                    </View>
                )}

                {highPurchase.length > 0 && (
                    <View style={[styles.hpSection, { backgroundColor: tc.card }]}>
                        <View style={styles.hpHeader}>
                            <View style={[styles.hpFire, { backgroundColor: tc.imageBg }]}><Text style={styles.hpFireText}>🔥</Text></View>
                            <View>
                                <Text style={[styles.hpTitle, { color: tc.text }]}>Most Purchased</Text>
                                <Text style={[styles.hpSub, { color: tc.subtext }]}>Loved by thousands of shoppers</Text>
                            </View>
                        </View>
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={highPurchase}
                            keyExtractor={p => p.id}
                            style={{ marginTop: 10 }}
                            renderItem={({ item: product, index: idx }) => {
                                const imgUri = product.images?.[0] || (product as any).image;
                                return (
                                    <Pressable
                                        style={[styles.hpCard, { backgroundColor: tc.card, borderColor: tc.border }]}
                                        onPress={() => router.push(`/product/${product.id}` as any)}
                                    >
                                        <View style={styles.hpRankBadge}>
                                            <Text style={styles.hpRank}>#{idx + 1}</Text>
                                        </View>
                                        <RNImage source={{ uri: imgUri }} style={styles.hpImg} resizeMode="cover" />
                                        <Text style={[styles.hpName, { color: tc.text }]} numberOfLines={2}>{product.name}</Text>
                                        <Text style={[styles.hpPrice, { color: tc.price }]}>{formatCurrency(product.price)}</Text>
                                        <View style={styles.hpRatingRow}>
                                            <Text style={styles.hpStar}>★</Text>
                                            <Text style={[styles.hpRating, { color: tc.subtext }]}>{product.rating.toFixed(1)}</Text>
                                            <Text style={[styles.hpCount, { color: tc.muted }]}>({product.ratingCount})</Text>
                                        </View>
                                    </Pressable>
                                );
                            }}
                        />
                    </View>
                )}

                {preOrderProducts.length > 0 && (
                    <View style={styles.poSection}>
                        <View style={styles.poHeader}>
                            <View style={styles.poBadge}><Text style={styles.poBadgeText}>PRE-ORDER</Text></View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.poTitle}>Coming Soon</Text>
                                <Text style={styles.poSub}>Reserve yours before stock arrives</Text>
                            </View>
                            <Pressable
                                onPress={() => router.push('/(tabs)/search' as any)}
                                style={styles.poToggleBtn}
                            >
                                <Text style={styles.poToggleText}>In Stock →</Text>
                            </Pressable>
                        </View>
                        <View style={styles.poShippingNotice}>
                            <Text style={styles.poShippingText}>✈ Overseas shipping cost is already included in all pre-order prices.</Text>
                        </View>
                        <FlatList
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            data={preOrderProducts}
                            keyExtractor={p => p.id}
                            style={{ marginTop: 10 }}
                            renderItem={({ item: product }) => {
                                const imgUri = product.images?.[0] || (product as any).image;
                                return (
                                    <Pressable
                                        style={styles.poCard}
                                        onPress={() => router.push(`/product/${product.id}` as any)}
                                    >
                                        <View style={styles.poImgWrap}>
                                            <RNImage source={{ uri: imgUri }} style={styles.poImg} resizeMode="cover" />
                                            <View style={styles.poOverlay}>
                                                <Text style={styles.poOverlayText}>Pre-Order</Text>
                                            </View>
                                        </View>
                                        <Text style={styles.poName} numberOfLines={2}>{product.name}</Text>
                                        <Text style={styles.poPrice}>{formatCurrency(product.price)}</Text>
                                    </Pressable>
                                );
                            }}
                        />
                    </View>
                )}
            </View>

            {/* Recommended section heading — items rendered by the outer FlatList */}
            <View style={[styles.recommendedHeader, { backgroundColor: tc.card }]}>
                <Text style={[styles.recommendedTitle, { color: tc.text }]}>Recommended for You</Text>
            </View>
        </View>
    // eslint-disable-next-line react-hooks/exhaustive-deps
    ), [banners, forYouProducts, isNewUser, categories, deals, bestsellers, highPurchase, preOrderProducts, isDesktop, tc]);

    if (loading) {
        return (
            <Box className="flex-1" style={{ backgroundColor: tc.bg }}>
                <Header />
                <ProductSkeletonGrid count={columns * 3} />
            </Box>
        );
    }

    return (
        <Box className="flex-1" style={{ backgroundColor: tc.bg }}>
            <Header />
            <FlatList
                key={String(columns)}
                data={recommended}
                numColumns={columns}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <View style={{ flex: 1, maxWidth: cardWidth }}>
                        <ProductCard product={item} />
                    </View>
                )}
                ListHeaderComponent={ListHeader}
                ListFooterComponent={
                    <View style={styles.listFooter}>
                        {loadingMore && <ActivityIndicator size="small" color="#D4AF37" />}
                    </View>
                }
                onEndReached={loadMoreRecommended}
                onEndReachedThreshold={0.4}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#007185" />}
                contentContainerStyle={{ paddingBottom: 24, backgroundColor: tc.bg }}
                columnWrapperStyle={columns > 1 ? { backgroundColor: tc.bg } : undefined}
            />

            <AIChatWidget />
        </Box>
    );
}

const styles = StyleSheet.create({
    sections: { gap: 4 },
    recommendedHeader: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8, marginTop: 8 },
    recommendedTitle: { fontSize: 16, fontWeight: '700' },
    listFooter: { height: 40, justifyContent: 'center', alignItems: 'center' },

    // Generic section block (Deals / Bestsellers)
    sectionBlock: { padding: 16, marginTop: 4 },
    sectionBlockTitle: { fontSize: 15, fontWeight: '700', marginBottom: 8 },

    // For You section
    forYouSection: { borderTopWidth: 3, borderTopColor: '#f59e0b', padding: 14, marginBottom: 4 },
    forYouHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    forYouTitle: { fontSize: 15, fontWeight: '700', flex: 1 },
    discountBadge: { backgroundColor: '#16a34a', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
    discountBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
    forYouSub: { fontSize: 12, marginTop: 4 },

    // High Purchase section
    hpSection: { borderTopWidth: 3, borderTopColor: '#f97316', padding: 14, marginTop: 4 },
    hpHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    hpFire: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
    hpFireText: { fontSize: 18 },
    hpTitle: { fontSize: 15, fontWeight: '800' },
    hpSub: { fontSize: 11, marginTop: 1 },
    hpCard: {
        width: 130, marginRight: 10, borderRadius: 10,
        borderWidth: 1, overflow: 'hidden',
        shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3, elevation: 2,
    },
    hpRankBadge: { position: 'absolute', top: 6, left: 6, zIndex: 1, backgroundColor: '#f97316', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
    hpRank: { color: '#fff', fontSize: 10, fontWeight: '800' },
    hpImg: { width: 130, height: 110 },
    hpName: { fontSize: 11, padding: 6, paddingBottom: 2, lineHeight: 15 },
    hpPrice: { fontSize: 13, fontWeight: '800', paddingHorizontal: 6, paddingBottom: 4 },
    hpRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 6, paddingBottom: 8 },
    hpStar: { color: '#facc15', fontSize: 11 },
    hpRating: { fontSize: 10, fontWeight: '700' },
    hpCount: { fontSize: 9 },

    // Pre-Order section
    poSection: { backgroundColor: '#0f172a', padding: 14, marginTop: 4 },
    poHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    poBadge: { backgroundColor: '#7c3aed', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 5 },
    poBadgeText: { color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 1.5 },
    poTitle: { fontSize: 15, fontWeight: '800', color: '#f1f5f9' },
    poSub: { fontSize: 11, color: '#94a3b8', marginTop: 1 },
    poToggleBtn: { backgroundColor: '#1e293b', borderRadius: 6, paddingHorizontal: 9, paddingVertical: 5, borderWidth: 1, borderColor: '#334155' },
    poToggleText: { color: '#a78bfa', fontSize: 10, fontWeight: '700' },
    poShippingNotice: { backgroundColor: '#1e293b', borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6, marginTop: 8, borderLeftWidth: 2, borderLeftColor: '#7c3aed' },
    poShippingText: { color: '#94a3b8', fontSize: 10, lineHeight: 14 },
    poCard: { width: 140, marginRight: 10, backgroundColor: '#1e293b', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#334155' },
    poImgWrap: { width: 140, height: 120, position: 'relative' },
    poImg: { width: 140, height: 120 },
    poOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(124,58,237,0.85)', paddingVertical: 4, alignItems: 'center' },
    poOverlayText: { color: '#fff', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
    poName: { fontSize: 11, color: '#e2e8f0', padding: 8, paddingBottom: 2, lineHeight: 15 },
    poPrice: { fontSize: 13, fontWeight: '800', color: '#a78bfa', paddingHorizontal: 8, paddingBottom: 10 },

    // For You card
    forYouCard: { width: 140, marginRight: 10, borderRadius: 10, borderWidth: 1, overflow: 'hidden' },
    forYouImgWrap: { width: 140, height: 120, position: 'relative' },
    forYouImg: { width: 140, height: 120 },
    offBadge: { position: 'absolute', top: 6, left: 6, backgroundColor: '#dc2626', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2 },
    offBadgeText: { color: '#fff', fontSize: 9, fontWeight: '800' },
    forYouName: { fontSize: 11, padding: 6, paddingBottom: 2, lineHeight: 15 },
    forYouPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingBottom: 8 },
    forYouPrice: { fontSize: 13, fontWeight: '800' },
    forYouOldPrice: { fontSize: 10, textDecorationLine: 'line-through' },
});
