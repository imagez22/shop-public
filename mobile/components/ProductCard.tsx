import React, { memo, useState } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { Icon } from "@/components/ui/icon";
import { Star, Heart, Share2 } from 'lucide-react-native';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useThemeColors, ThemeColors } from '../context/ThemeContext';
import { useResponsive } from '../hooks/use-responsive';
import { router } from 'expo-router';
import { formatCurrency } from '@/utils';
import { ShareModal } from './ShareModal';

interface ProductCardProps {
    product: Product;
}

const SHOP_URL = 'https://shop-5048b.web.app';

interface PresenterProps {
    product: Product;
    isWishlisted: boolean;
    wishlistLoading: boolean;
    isAuthenticated: boolean;
    tc: ThemeColors;
    onAddToCart: (product: Product) => void;
    onToggleWishlist: (productId: string) => void;
}

const ProductCardPresenter = memo(
    ({ product, isWishlisted, wishlistLoading, isAuthenticated, tc, onAddToCart, onToggleWishlist }: PresenterProps) => {
        const { isDesktop, isTablet } = useResponsive();
        const [shareOpen, setShareOpen] = useState(false);

        const handlePress = () => router.push(`/product/${product.id}`);
        const handleAddToCart = (e: any) => { e.stopPropagation(); onAddToCart(product); };
        const handleToggleWishlist = (e: any) => {
            e.stopPropagation();
            if (!isAuthenticated) {
                AsyncStorage.setItem('@wishlist_intent', product.id);
                router.push('/(auth)/login?redirect=wishlist');
                return;
            }
            onToggleWishlist(product.id);
        };
        const handleShare = (e: any) => { e.stopPropagation(); setShareOpen(true); };

        const imgHeight = isDesktop ? 220 : isTablet ? 180 : 150;
        const imgSrc = (product.images?.[0] || (product as any).image) ?? '';

        return (
            <>
                <Pressable onPress={handlePress} style={styles.wrapper}>
                    <View style={[styles.card, { backgroundColor: tc.card, borderColor: tc.border }]}>
                        <View style={[styles.imageWrap, { height: imgHeight, backgroundColor: tc.imageBg }]}>
                            <Image
                                source={imgSrc}
                                style={[styles.image, { height: imgHeight }]}
                                contentFit="cover"
                                transition={200}
                            />
                            {product.isDeal && (
                                <View style={styles.dealBadge}>
                                    <Text style={styles.dealText}>DEAL</Text>
                                </View>
                            )}
                            {((product as any).isPreOrder) && (
                                <View style={styles.preOrderBadge}>
                                    <Text style={styles.preOrderText}>Pre-Order</Text>
                                </View>
                            )}
                            <Pressable
                                style={styles.heartBtn}
                                onPress={handleToggleWishlist}
                                disabled={wishlistLoading}
                            >
                                <Icon
                                    as={Heart}
                                    size="sm"
                                    style={{ color: isWishlisted ? '#ef4444' : wishlistLoading ? '#d1d5db' : '#9ca3af' }}
                                />
                            </Pressable>
                            <Pressable style={styles.shareBtn} onPress={handleShare}>
                                <Icon as={Share2} size="sm" style={{ color: '#6b7280' }} />
                            </Pressable>
                        </View>

                        <View style={styles.info}>
                            <Text style={[styles.brand, { color: tc.muted }]} numberOfLines={1}>{product.brand}</Text>
                            <Text style={isDesktop ? [styles.name, styles.nameDesktop, { color: tc.text }] : [styles.name, { color: tc.text }]} numberOfLines={isDesktop ? 2 : 3}>
                                {product.name}
                            </Text>

                            <View style={styles.ratingRow}>
                                <Icon as={Star} size="xs" style={{ color: '#facc15' }} />
                                <Text style={[styles.ratingText, { color: tc.subtext }]}>{product.rating.toFixed(1)}</Text>
                                <Text style={[styles.ratingCount, { color: tc.muted }]}>({product.ratingCount})</Text>
                            </View>

                            <View style={styles.priceCol}>
                                <View style={styles.priceRow}>
                                    <Text style={isDesktop ? [styles.price, styles.priceDesktop, { color: tc.price }] : [styles.price, { color: tc.price }]}>
                                        {formatCurrency(product.price)}
                                    </Text>
                                    {product.originalPrice && product.originalPrice > product.price && (
                                        <View style={styles.discountBadge}>
                                            <Text style={styles.discountText}>
                                                -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                                            </Text>
                                        </View>
                                    )}
                                </View>
                                {product.originalPrice && product.originalPrice > product.price && (
                                    <Text style={[styles.originalPrice, { color: tc.muted }]}>{formatCurrency(product.originalPrice)}</Text>
                                )}
                            </View>

                            {!product.inStock && (
                                <Text style={styles.outOfStock}>Out of stock</Text>
                            )}
                        </View>
                    </View>
                </Pressable>

                <ShareModal
                    isOpen={shareOpen}
                    onClose={() => setShareOpen(false)}
                    productUrl={`${SHOP_URL}/product/${product.id}`}
                    productName={product.name}
                    productPrice={formatCurrency(product.price)}
                />
            </>
        );
    },
    (prev, next) =>
        prev.product.id === next.product.id &&
        prev.product.price === next.product.price &&
        prev.product.inStock === next.product.inStock &&
        prev.isWishlisted === next.isWishlisted &&
        prev.wishlistLoading === next.wishlistLoading &&
        prev.isAuthenticated === next.isAuthenticated &&
        prev.tc === next.tc,
);

const ProductCardInner = ({ product }: ProductCardProps) => {
    const { addToCart } = useCart();
    const { isInWishlist, toggleWishlist, isLoading: wishlistLoading } = useWishlist();
    const { isAuthenticated } = useAuth();
    const tc = useThemeColors();

    return (
        <ProductCardPresenter
            product={product}
            isWishlisted={isInWishlist(product.id)}
            wishlistLoading={wishlistLoading}
            isAuthenticated={isAuthenticated}
            tc={tc}
            onAddToCart={addToCart}
            onToggleWishlist={toggleWishlist}
        />
    );
};

export const ProductCard = memo(ProductCardInner);

const styles = StyleSheet.create({
    wrapper: { flex: 1, margin: 4 },
    card: {
        borderRadius: 10, borderWidth: 1,
        overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.07, shadowRadius: 4, elevation: 2,
    },
    imageWrap: { width: '100%', overflow: 'hidden', position: 'relative' },
    image: { width: '100%' },
    dealBadge: { position: 'absolute', top: 8, left: 8, backgroundColor: '#dc2626', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
    dealText: { color: '#fff', fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
    preOrderBadge: { position: 'absolute', top: 28, left: 8, backgroundColor: '#f59e0b', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
    preOrderText: { color: '#fff', fontSize: 9, fontWeight: '800' },
    heartBtn: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 999, padding: 5 },
    shareBtn: { position: 'absolute', top: 40, right: 8, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 999, padding: 5 },
    info: { padding: 10, gap: 3 },
    brand: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3 },
    name: { fontSize: 13, lineHeight: 18, minHeight: 54 },
    nameDesktop: { fontSize: 14, minHeight: 40 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
    ratingText: { fontSize: 11, fontWeight: '600' },
    ratingCount: { fontSize: 10 },
    priceCol: { marginTop: 4 },
    priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    price: { fontSize: 15, fontWeight: '800' },
    priceDesktop: { fontSize: 17 },
    discountBadge: { backgroundColor: '#fee2e2', borderRadius: 3, paddingHorizontal: 4, paddingVertical: 1 },
    discountText: { fontSize: 10, color: '#dc2626', fontWeight: '700' },
    originalPrice: { fontSize: 11, textDecorationLine: 'line-through', marginTop: 1 },
    outOfStock: { fontSize: 10, color: '#ef4444', fontWeight: '600', marginTop: 2 },
});
