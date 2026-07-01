import React, { useEffect, useRef, useState } from 'react';
import {
    ScrollView, View, Text as RNText, StyleSheet,
    Image as RNImage, TouchableOpacity, Pressable, Platform,
} from 'react-native';
import { Box } from "@/components/ui/box";
import { Spinner } from "@/components/ui/spinner";
import { Icon } from "@/components/ui/icon";
import { Button, ButtonText } from "@/components/ui/button";
import { useLocalSearchParams, router } from 'expo-router';
import { Header, ReviewList, AddReviewModal, ShareModal, ProductCard, HirePurchaseModal } from '../../../components';
import { productAPI, reviewAPI, preorderAPI } from '../../../services/api';
import { Product, Review } from '../../../types';
import { useCart } from '../../../context/CartContext';
import { Star, Heart, Share2 } from 'lucide-react-native';
import { useWishlist } from '../../../context/WishlistContext';
import { useAuth } from '../../../context/AuthContext';
import { useTheme, useThemeColors } from '../../../context/ThemeContext';
import { formatCurrency } from '@/utils';
import { useResponsive } from '../../../hooks/use-responsive';
import { db } from '../../../firebaseConfig';

const CAT_NAMES: Record<string, string> = { "1":"Electronics","2":"Fashion","3":"Home","4":"Books","5":"Health & Beauty" };
const SUB_NAMES: Record<string, string> = {
    "1-1":"Smartphones","1-2":"Laptops","1-3":"Audio","1-4":"Accessories",
    "2-1":"Men","2-2":"Women","2-3":"Kids","2-4":"Accessories","2-5":"Shoes",
    "3-1":"Kitchen","3-2":"Furniture","3-3":"Decor","3-4":"Bedding","3-5":"Sports",
    "4-1":"Fiction","4-2":"Non-Fiction","4-3":"Sci-Fi","4-4":"Biography",
    "5-1":"Skincare","5-2":"Makeup","5-3":"Haircare","5-4":"Fragrance",
};
import { collection, addDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore';

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams();
    const [product, setProduct] = useState<Product | null>(null);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [youMightLikeProducts, setYouMightLikeProducts] = useState<Product[]>([]);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isHirePurchaseOpen, setIsHirePurchaseOpen] = useState(false);
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(0);
    const [imageColWidth, setImageColWidth] = useState(0);
    const scrollRef = useRef<ScrollView>(null);
    const autoScrollTimer = useRef<ReturnType<typeof setInterval> | null>(null);

    const [preOrderDone, setPreOrderDone] = useState(false);
    const [selectedSize, setSelectedSize] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const [selectedVariant, setSelectedVariant] = useState<{ label: string; price: number } | null>(null);
    const { addToCart } = useCart();
    const { isInWishlist, toggleWishlist, isLoading: wishlistLoading } = useWishlist();
    const { user } = useAuth();
    const { theme } = useTheme();
    const tc = useThemeColors();
    const isDark = theme === 'dark';

    const handlePreOrder = async () => {
        if (!user) { alert('Please sign in to pre-order'); return; }
        if (!product) return;
        setPreOrderDone(true);
        try {
            addToCart(product, 1, {
                selectedSize: selectedSize ?? undefined,
                selectedColor: selectedColor ?? undefined,
                selectedVariant: selectedVariant ?? undefined,
            });
            await preorderAPI.create({
                userId: user.id,
                firebaseUserId: user.firebaseUserId || user.id,
                productId: product.id,
                productName: product.name,
                productPrice: selectedVariant?.price ?? product.price,
            });
            router.push('/(tabs)/cart');
        } catch {
            setPreOrderDone(false);
            alert('Failed to add pre-order. Please try again.');
        }
    };
    const { width, isDesktop, columns } = useResponsive();
    const relatedCardWidth = `${(100 / Math.min(columns, 4)).toFixed(2)}%` as any;

    const startAutoScroll = (images: string[], colWidth: number) => {
        if (isDesktop || images.length <= 1 || Platform.OS === 'web') return;
        if (autoScrollTimer.current) clearInterval(autoScrollTimer.current);
        autoScrollTimer.current = setInterval(() => {
            setActiveImage(prev => {
                const next = (prev + 1) % images.length;
                scrollRef.current?.scrollTo({ x: next * colWidth, animated: true });
                return next;
            });
        }, 3000);
    };

    useEffect(() => {
        return () => { if (autoScrollTimer.current) clearInterval(autoScrollTimer.current); };
    }, []);

    useEffect(() => {
        setProduct(null);
        setReviews([]);
        setRelatedProducts([]);
        setYouMightLikeProducts([]);
        setLoading(true);
        setActiveImage(0);
        setPreOrderDone(false);
        setSelectedSize(null);
        setSelectedColor(null);
        setSelectedVariant(null);
        if (autoScrollTimer.current) {
            clearInterval(autoScrollTimer.current);
            autoScrollTimer.current = null;
        }
        const load = async () => {
            try {
                const productPromise = productAPI.getById(id.toString());
                const reviewsPromise = reviewAPI.getByProduct(id.toString());

                const productRes = await productPromise;
                setProduct(productRes.data);

                const [reviewsRes, catRes] = await Promise.all([
                    reviewsPromise,
                    productRes.data
                        ? productAPI.getByCategory(productRes.data.categoryId)
                        : Promise.resolve({ data: [] as Product[] }),
                ]);
                setReviews(reviewsRes.data);

                if (productRes.data && catRes.data.length > 0) {
                    const related: Product[] = [];
                    const youMightLike: Product[] = [];
                    const subCat = productRes.data.subCategoryId;
                    const currentId = productRes.data.id;
                    for (const p of catRes.data) {
                        if (p.id === currentId) continue;
                        if (p.subCategoryId === subCat) related.push(p);
                        else youMightLike.push(p);
                    }
                    setRelatedProducts(related);
                    setYouMightLikeProducts(youMightLike);
                }
            } catch (e) {
                console.error('Error fetching product:', e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const handleAddReview = async (rating: number, comment: string) => {
        if (!user) { alert('Please login to write a review'); return; }
        setIsSubmittingReview(true);
        try {
            const newReview = { productId: id.toString(), userId: user.id, firebaseUserId: user.firebaseUserId || user.id, userName: user.name || 'Anonymous', rating, comment };
            const res = await reviewAPI.create(newReview);
            setReviews(prev => [res.data as Review, ...prev]);
            setIsReviewModalOpen(false);
        } catch { alert('Failed to submit review'); }
        finally { setIsSubmittingReview(false); }
    };

    const handleReportReview = async (reviewId: string) => {
        if (!user) return;
        const reportDocId = `${user.firebaseUserId}_${reviewId}`;
        await setDoc(doc(db, 'reports', reportDocId), {
            reviewId,
            productId: id.toString(),
            reportedBy: user.firebaseUserId,
            reason: 'inappropriate',
            createdAt: serverTimestamp(),
        });
    };

    const userHasReviewed = !!user && reviews.some(r => r.userId === user.id);

    // Theme-driven active pill styles (gold in dark, dark-fill in light)
    const pillActiveStyle = { borderColor: isDark ? tc.accent : '#111827', backgroundColor: isDark ? tc.accent : '#111827' };
    const pillActiveTextStyle = { color: isDark ? '#111' : '#fff' };
    const pillActivePriceStyle = { color: isDark ? '#111' : tc.accent };

    if (loading) {
        return (
            <Box className="flex-1 justify-center items-center" style={{ backgroundColor: tc.bg }}>
                <Spinner size="large" />
            </Box>
        );
    }
    if (!product) {
        return (
            <Box className="flex-1 justify-center items-center" style={{ backgroundColor: tc.bg }}>
                <RNText style={{ fontSize: 16, color: tc.subtext }}>Product not found</RNText>
            </Box>
        );
    }

    const isWishlisted = isInWishlist(product.id);
    const imageHeight = isDesktop ? 480 : 300;
    const images = product.images?.length ? product.images : [(product as any).image].filter(Boolean);

    // ── Image gallery ──
    const ImageGallery = (
        <View
            style={[styles.galleryWrap, { backgroundColor: tc.imageBg }]}
            onLayout={e => {
                const w = e.nativeEvent.layout.width;
                setImageColWidth(w);
                startAutoScroll(images, w);
            }}
        >
            {isDesktop ? (
                <View>
                    <View style={{ height: imageHeight, backgroundColor: tc.imageBg, justifyContent: 'center', alignItems: 'center' }}>
                        <RNImage
                            source={{ uri: images[activeImage] }}
                            style={{ width: '100%' as any, height: imageHeight }}
                            resizeMode="contain"
                        />
                    </View>
                    {images.length > 1 && (
                        <View style={styles.radioRow}>
                            {images.map((_: any, i: number) => (
                                <TouchableOpacity
                                    key={i}
                                    onPress={() => setActiveImage(i)}
                                    style={styles.radioWrap}
                                    activeOpacity={0.7}
                                >
                                    <View style={[
                                        styles.radioOuter,
                                        { borderColor: tc.border },
                                        i === activeImage && { borderColor: tc.text },
                                    ]}>
                                        {i === activeImage && <View style={[styles.radioDot, { backgroundColor: tc.text }]} />}
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>
            ) : (
                <>
                    <ScrollView
                        ref={scrollRef}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        scrollEventThrottle={16}
                        onMomentumScrollEnd={e => {
                            if (imageColWidth > 0) {
                                const idx = Math.round(e.nativeEvent.contentOffset.x / imageColWidth);
                                setActiveImage(idx);
                                startAutoScroll(images, imageColWidth);
                            }
                        }}
                    >
                        {images.map((img: string, i: number) => (
                            <View key={i} style={{ width: imageColWidth || width, height: imageHeight, backgroundColor: tc.imageBg, justifyContent: 'center', alignItems: 'center' }}>
                                <RNImage
                                    source={{ uri: img }}
                                    style={{ width: imageColWidth || width, height: imageHeight }}
                                    resizeMode="contain"
                                />
                            </View>
                        ))}
                    </ScrollView>

                    {images.length > 1 && (
                        <View style={styles.dots}>
                            {images.map((_: any, i: number) => (
                                <View key={i} style={[
                                    styles.dot,
                                    { backgroundColor: tc.border },
                                    i === activeImage && { backgroundColor: tc.text, width: 18 },
                                ]} />
                            ))}
                        </View>
                    )}
                </>
            )}

            <View style={styles.shareBtn}>
                <TouchableOpacity onPress={() => setIsShareModalOpen(true)} style={styles.shareBtnInner}>
                    <Icon as={Share2} size="sm" style={{ color: '#6b7280' }} />
                </TouchableOpacity>
            </View>
        </View>
    );

    // ── Purchase panel ──
    const PurchasePanel = (
        <View style={isDesktop ? styles.purchasePanelDesktop : styles.purchasePanel}>
            <RNText style={[styles.productName, { color: tc.text }]}>{product.name}</RNText>

            <View style={styles.ratingRow}>
                <RNText style={[styles.ratingNum, { color: tc.subtext }]}>{product.rating.toFixed(1)}</RNText>
                {[1, 2, 3, 4, 5].map(s => (
                    <Icon key={s} as={Star} size="xs" style={{ color: s <= Math.round(product.rating) ? '#facc15' : isDark ? '#333' : '#d1d5db' }} />
                ))}
                <RNText style={[styles.ratingCount, { color: tc.muted }]}>({product.ratingCount})</RNText>
            </View>

            <View style={[styles.divider, { backgroundColor: tc.border }]} />

            <RNText style={[styles.priceText, { color: tc.price }]}>
                {formatCurrency(selectedVariant?.price ?? product.price)}
            </RNText>
            {!selectedVariant && product.originalPrice && product.originalPrice > product.price && (
                <RNText style={[styles.originalPrice, { color: tc.muted }]}>List: {formatCurrency(product.originalPrice)}</RNText>
            )}
            {selectedVariant && (
                <RNText style={[styles.originalPrice, { color: tc.muted }]}>Base: {formatCurrency(product.price)}</RNText>
            )}

            <RNText style={product.inStock ? styles.inStock : (product.isPreOrder ? styles.preOrderStatus : styles.outOfStock)}>
                {product.inStock ? 'In Stock' : product.isPreOrder ? 'Available for Pre-Order' : 'Currently Unavailable'}
            </RNText>

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
                <View style={styles.pickerSection}>
                    <RNText style={[styles.pickerLabel, { color: tc.text }]}>
                        Storage / Memory:{selectedVariant ? ` ${selectedVariant.label}` : ''}
                    </RNText>
                    <View style={styles.variantRow}>
                        {product.variants.map(v => {
                            const isActive = selectedVariant?.label === v.label;
                            return (
                                <TouchableOpacity
                                    key={v.label}
                                    onPress={() => setSelectedVariant(isActive ? null : v)}
                                    style={[styles.variantPill, { borderColor: tc.border }, isActive && pillActiveStyle]}
                                >
                                    <RNText style={[styles.variantPillText, { color: tc.text }, isActive && pillActiveTextStyle]}>
                                        {v.label}
                                    </RNText>
                                    <RNText style={[styles.variantPrice, { color: tc.muted }, isActive && pillActivePriceStyle]}>
                                        {formatCurrency(v.price)}
                                    </RNText>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            )}

            {/* Size picker */}
            {product.sizes && product.sizes.length > 0 && (
                <View style={styles.pickerSection}>
                    <RNText style={[styles.pickerLabel, { color: tc.text }]}>
                        Size:{selectedSize ? ` ${selectedSize}` : ' — select one'}
                    </RNText>
                    <View style={styles.sizeRow}>
                        {product.sizes.map(s => {
                            const isActive = selectedSize === s;
                            return (
                                <TouchableOpacity
                                    key={s}
                                    onPress={() => setSelectedSize(isActive ? null : s)}
                                    style={[styles.sizePill, { borderColor: tc.border }, isActive && pillActiveStyle]}
                                >
                                    <RNText style={[styles.sizePillText, { color: tc.text }, isActive && pillActiveTextStyle]}>
                                        {s}
                                    </RNText>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            )}

            {/* Color picker */}
            {product.colors && product.colors.length > 0 && (
                <View style={styles.pickerSection}>
                    <RNText style={[styles.pickerLabel, { color: tc.text }]}>
                        Color:{selectedColor ? ` ${selectedColor}` : ' — select one'}
                    </RNText>
                    <View style={styles.colorRow}>
                        {product.colors.map(c => {
                            const isHex = /^#([0-9A-Fa-f]{3}){1,2}$/.test(c);
                            const isActive = selectedColor === c;
                            return (
                                <TouchableOpacity
                                    key={c}
                                    onPress={() => setSelectedColor(isActive ? null : c)}
                                    style={isHex
                                        ? [styles.colorSwatch, { borderColor: isActive ? tc.accent : 'transparent', backgroundColor: c }]
                                        : [styles.colorPill, { borderColor: tc.border }, isActive && pillActiveStyle]}
                                >
                                    {!isHex && (
                                        <RNText style={[styles.colorPillText, { color: tc.text }, isActive && pillActiveTextStyle]}>{c}</RNText>
                                    )}
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            )}

            <View style={styles.metaRow}>
                <RNText style={[styles.metaLabel, { color: tc.subtext }]}>Brand: </RNText>
                <TouchableOpacity onPress={() => router.push({ pathname: '/(tabs)/search', params: { brand: product.brand } })}>
                    <RNText style={styles.metaLink}>{product.brand}</RNText>
                </TouchableOpacity>
            </View>

            <View style={styles.metaRow}>
                <RNText style={[styles.metaLabel, { color: tc.subtext }]}>Category: </RNText>
                <TouchableOpacity onPress={() => router.push({ pathname: '/(tabs)/search', params: { categoryId: product.categoryId, subCategoryId: product.subCategoryId } })}>
                    <RNText style={styles.metaLink}>
                        {(CAT_NAMES[product.categoryId] ?? product.categoryId ?? '—').toUpperCase()}
                        {product.subCategoryId ? ` / ${(SUB_NAMES[product.subCategoryId] ?? product.subCategoryId).toUpperCase()}` : ''}
                    </RNText>
                </TouchableOpacity>
            </View>

            <View style={styles.actionCol}>
                {product.isPreOrder && !product.inStock ? (
                    <>
                        <TouchableOpacity
                            style={[styles.btnPreOrder, preOrderDone && styles.btnPreOrderDone]}
                            onPress={handlePreOrder}
                            disabled={preOrderDone}
                        >
                            <RNText style={styles.btnPreOrderText}>
                                {preOrderDone ? 'Adding to Cart...' : 'Pre-Order Now'}
                            </RNText>
                        </TouchableOpacity>
                        <View style={[styles.preOrderNotice, isDark && styles.preOrderNoticeDark]}>
                            <RNText style={[styles.preOrderNoticeText, isDark && { color: '#a78bfa' }]}>⏱ Estimated delivery: <RNText style={{ fontWeight: '700' }}>30–90 days</RNText></RNText>
                            <RNText style={[styles.preOrderNoticeText, isDark && { color: '#a78bfa' }]}>✈ Overseas shipping is already included in the price</RNText>
                        </View>
                    </>
                ) : (
                    <>
                        <TouchableOpacity style={styles.btnAddCart} onPress={() => {
                            if (product.variants?.length && !selectedVariant) { alert('Please select a storage / memory option.'); return; }
                            if (product.sizes?.length && !selectedSize) { alert('Please select a size.'); return; }
                            if (product.colors?.length && !selectedColor) { alert('Please select a color.'); return; }
                            addToCart(product, 1, { selectedSize: selectedSize ?? undefined, selectedColor: selectedColor ?? undefined, selectedVariant: selectedVariant ?? undefined });
                        }}>
                            <RNText style={styles.btnAddCartText}>Add to Cart</RNText>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.btnBuyNow} onPress={() => {
                            if (product.variants?.length && !selectedVariant) { alert('Please select a storage / memory option.'); return; }
                            if (product.sizes?.length && !selectedSize) { alert('Please select a size.'); return; }
                            if (product.colors?.length && !selectedColor) { alert('Please select a color.'); return; }
                            addToCart(product, 1, { selectedSize: selectedSize ?? undefined, selectedColor: selectedColor ?? undefined, selectedVariant: selectedVariant ?? undefined });
                            router.push('/(tabs)/cart');
                        }}>
                            <RNText style={styles.btnBuyNowText}>Buy Now</RNText>
                        </TouchableOpacity>
                    </>
                )}
                <TouchableOpacity
                    style={[styles.btnWishlist, { borderColor: tc.border }, wishlistLoading && { opacity: 0.5 }]}
                    onPress={() => {
                        if (!user) { router.push('/(auth)/login?redirect=wishlist'); return; }
                        toggleWishlist(product.id);
                    }}
                    disabled={wishlistLoading}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Icon as={Heart} size="sm" style={{ color: isWishlisted ? '#ef4444' : '#6b7280' }} />
                        <RNText style={[styles.btnWishlistText, { color: tc.text }]}>
                            {isWishlisted ? 'Remove from Wish List' : 'Add to Wish List'}
                        </RNText>
                    </View>
                </TouchableOpacity>
                {product.isHirePurchase && (
                    <TouchableOpacity style={styles.btnHirePurchase} onPress={() => setIsHirePurchaseOpen(true)}>
                        <RNText style={styles.btnHirePurchaseText}>💳  Buy on Hire Purchase</RNText>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    return (
        <Box className="flex-1" style={{ backgroundColor: tc.bg }}>
            <Header />
            <ScrollView>
                <View style={isDesktop ? styles.pageDesktop : styles.page}>

                    {isDesktop ? (
                        <View style={styles.desktopRow}>
                            <View style={styles.desktopLeft}>{ImageGallery}</View>
                            <View style={styles.desktopRight}>{PurchasePanel}</View>
                        </View>
                    ) : (
                        <>{ImageGallery}{PurchasePanel}</>
                    )}

                    {/* Description */}
                    <View style={[styles.descSection, { borderTopColor: tc.border }]}>
                        <View style={[styles.divider, { backgroundColor: tc.border }]} />
                        <RNText style={[styles.sectionTitle, { color: tc.text }]}>About this item</RNText>
                        <RNText style={[styles.descText, { color: tc.subtext }]}>
                            {product.description || 'No description available for this product.'}
                        </RNText>

                        <View style={[styles.divider, { backgroundColor: tc.border }]} />

                        {relatedProducts.length > 0 && (
                            <View style={styles.relatedSection}>
                                <RNText style={[styles.sectionTitle, { color: tc.text }]}>Related Products</RNText>
                                {isDesktop ? (
                                    <View style={styles.relatedGrid}>
                                        {relatedProducts.slice(0, 8).map(item => (
                                            <View key={item.id} style={{ width: relatedCardWidth }}>
                                                <ProductCard product={item} />
                                            </View>
                                        ))}
                                    </View>
                                ) : (
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                        {relatedProducts.map(item => (
                                            <View key={item.id} style={{ width: 190, marginRight: 4 }}>
                                                <ProductCard product={item} />
                                            </View>
                                        ))}
                                    </ScrollView>
                                )}
                            </View>
                        )}

                        {youMightLikeProducts.length > 0 && (
                            <View style={styles.relatedSection}>
                                <RNText style={[styles.sectionTitle, { color: tc.text }]}>You Might Also Like</RNText>
                                {isDesktop ? (
                                    <View style={styles.relatedGrid}>
                                        {youMightLikeProducts.slice(0, 8).map(item => (
                                            <View key={item.id} style={{ width: relatedCardWidth }}>
                                                <ProductCard product={item} />
                                            </View>
                                        ))}
                                    </View>
                                ) : (
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                        {youMightLikeProducts.map(item => (
                                            <View key={item.id} style={{ width: 190, marginRight: 4 }}>
                                                <ProductCard product={item} />
                                            </View>
                                        ))}
                                    </ScrollView>
                                )}
                            </View>
                        )}

                        <View style={styles.reviewHeader}>
                            <RNText style={[styles.sectionTitle, { color: tc.text }]}>Customer Reviews</RNText>
                            {!userHasReviewed && (
                                <TouchableOpacity style={[styles.writeReviewBtn, { borderColor: tc.border }]} onPress={() => setIsReviewModalOpen(true)}>
                                    <RNText style={[styles.writeReviewText, { color: tc.text }]}>Write a Review</RNText>
                                </TouchableOpacity>
                            )}
                        </View>

                        <ReviewList
                            reviews={reviews}
                            currentUserId={user?.id}
                            onReport={handleReportReview}
                        />
                    </View>
                </View>
            </ScrollView>

            <AddReviewModal
                isOpen={isReviewModalOpen}
                onClose={() => setIsReviewModalOpen(false)}
                onSubmit={handleAddReview}
                isSubmitting={isSubmittingReview}
            />
            <ShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                productUrl={`https://dwensgh.com/product/${id}`}
                productName={product.name}
            />
            {product.isHirePurchase && (
                <HirePurchaseModal
                    product={product}
                    isOpen={isHirePurchaseOpen}
                    onClose={() => setIsHirePurchaseOpen(false)}
                />
            )}
        </Box>
    );
}

const styles = StyleSheet.create({
    page: { paddingBottom: 32, width: '100%' },
    pageDesktop: { paddingBottom: 32, width: '100%', maxWidth: 1280, alignSelf: 'center' },

    desktopRow: { flexDirection: 'row', alignItems: 'flex-start', padding: 24, gap: 40 },
    desktopLeft: { flex: 9, minWidth: 320 },
    desktopRight: { flex: 11, minWidth: 340 },

    galleryWrap: { position: 'relative', borderRadius: 10, overflow: 'hidden' },
    dots: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 10, gap: 6 },
    dot: { width: 7, height: 7, borderRadius: 99 },

    radioRow: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 14, gap: 10 },
    radioWrap: { padding: 4 },
    radioOuter: { width: 18, height: 18, borderRadius: 99, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
    radioDot: { width: 8, height: 8, borderRadius: 99 },
    shareBtn: { position: 'absolute', top: 8, right: 8 },
    shareBtnInner: { backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 999, padding: 8 },

    purchasePanel: { padding: 16, gap: 8 },
    purchasePanelDesktop: { paddingTop: 0, paddingHorizontal: 0, paddingBottom: 16, gap: 8 },

    productName: { fontSize: 20, fontWeight: '700', lineHeight: 28 },
    ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
    ratingNum: { fontSize: 14, fontWeight: '700' },
    ratingCount: { fontSize: 13, marginLeft: 2 },

    divider: { height: 1, marginVertical: 12 },

    priceText: { fontSize: 30, fontWeight: '800' },
    originalPrice: { fontSize: 14, textDecorationLine: 'line-through', marginTop: 2 },

    inStock: { fontSize: 16, fontWeight: '700', color: '#16a34a', marginTop: 6 },
    outOfStock: { fontSize: 16, fontWeight: '700', color: '#dc2626', marginTop: 6 },
    preOrderStatus: { fontSize: 16, fontWeight: '700', color: '#7c3aed', marginTop: 6 },
    preOrderNotice: { backgroundColor: '#f5f3ff', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8, marginTop: 8, gap: 3, borderLeftWidth: 2, borderLeftColor: '#7c3aed' },
    preOrderNoticeDark: { backgroundColor: 'rgba(124,58,237,0.12)', borderLeftColor: '#a78bfa' },
    preOrderNoticeText: { fontSize: 11, color: '#6b7280', lineHeight: 16 },
    btnPreOrder: {
        backgroundColor: '#7c3aed',
        borderRadius: 8,
        height: 52,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#7c3aed',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 4,
    },
    btnPreOrderDone: { backgroundColor: '#16a34a' },
    btnPreOrderText: { color: '#fff', fontSize: 16, fontWeight: '800', letterSpacing: 0.5 },

    metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 4 },
    metaLabel: { fontSize: 14 },
    metaLink: { fontSize: 14, color: '#2563eb', fontWeight: '500' },

    actionCol: { gap: 10, marginTop: 16 },
    btnAddCart: { backgroundColor: '#facc15', borderRadius: 999, height: 48, justifyContent: 'center', alignItems: 'center' },
    btnAddCartText: { color: '#111827', fontWeight: '700', fontSize: 15 },
    btnBuyNow: { backgroundColor: '#f97316', borderRadius: 999, height: 48, justifyContent: 'center', alignItems: 'center' },
    btnBuyNowText: { color: '#111827', fontWeight: '700', fontSize: 15 },
    btnWishlist: { borderWidth: 1, borderRadius: 8, height: 48, justifyContent: 'center', alignItems: 'center' },
    btnWishlistText: { fontSize: 14, fontWeight: '500' },
    btnHirePurchase: { borderWidth: 1.5, borderColor: '#d4af37', borderRadius: 8, height: 48, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fefce8' },
    btnHirePurchaseText: { fontSize: 14, color: '#92400e', fontWeight: '700' },

    // Variant / size / color pickers
    pickerSection: { marginTop: 12 },
    pickerLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8 },

    variantRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    variantPill: { borderWidth: 1.5, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, alignItems: 'center', minWidth: 72 },
    variantPillText: { fontSize: 13, fontWeight: '600' },
    variantPrice: { fontSize: 11, marginTop: 2 },

    sizeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    sizePill: { borderWidth: 1.5, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 7, minWidth: 44, alignItems: 'center' },
    sizePillText: { fontSize: 13, fontWeight: '600' },

    colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    colorSwatch: { width: 30, height: 30, borderRadius: 99, borderWidth: 3 },
    colorPill: { borderWidth: 1.5, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 },
    colorPillText: { fontSize: 12, fontWeight: '600' },

    descSection: { paddingHorizontal: 16, paddingBottom: 32 },
    sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
    descText: { fontSize: 14, lineHeight: 22 },
    relatedSection: { marginBottom: 24 },
    relatedGrid: { flexDirection: 'row', flexWrap: 'wrap' },
    reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    writeReviewBtn: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 12, paddingVertical: 6 },
    writeReviewText: { fontSize: 12 },
});
