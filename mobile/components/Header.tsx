import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    Platform,
    Pressable,
} from 'react-native';
import { Input, InputField, InputSlot, InputIcon } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import {
    Search, Camera, ArrowLeft,
    Grid3X3, ShoppingCart, User, Package, Heart, Lock,
    Sun, Moon,
} from 'lucide-react-native';
import { router, usePathname, useLocalSearchParams } from 'expo-router';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { showAlert } from '@/utils';

const GOLD = '#D4AF37';
const GOLD_DIM = '#6B4C0E';

// ── Per-page palette ────────────────────────────────────────────────────────
const PALETTES = {
    home:       { bg: '#080808', searchBg: '#ff6200', accent: GOLD, dimAccent: GOLD_DIM },
    categories: { bg: '#0d1b40', searchBg: null,      accent: '#4fc3f7', dimAccent: '#1a3a6a' },
    search:     { bg: '#1a0a3d', searchBg: '#7c3aed', accent: GOLD, dimAccent: '#3b1f7a' },
    cart:       { bg: '#0a2218', searchBg: null,       accent: '#4ade80', dimAccent: '#0f3d24' },
    profile:    { bg: '#111111', searchBg: null,       accent: GOLD, dimAccent: '#2a2a2a' },
    orders:     { bg: '#071829', searchBg: null,       accent: '#60a5fa', dimAccent: '#0f2a46' },
    wishlist:   { bg: '#2a0811', searchBg: null,       accent: '#f472b6', dimAccent: '#4a1020' },
    checkout:   { bg: '#0e0e0e', searchBg: null,       accent: GOLD, dimAccent: '#1f1f1f' },
    product:    { bg: '#080808', searchBg: null,       accent: GOLD, dimAccent: GOLD_DIM },
} as const;

type Variant = keyof typeof PALETTES;

const PAGE_META: Record<Variant, { subtitle: string; icon: React.FC<any> | null }> = {
    home:       { subtitle: '',                icon: null },
    categories: { subtitle: 'CATEGORIES',      icon: Grid3X3 },
    search:     { subtitle: 'FIND ANYTHING',   icon: null },
    cart:       { subtitle: 'MY CART',         icon: ShoppingCart },
    profile:    { subtitle: 'MY ACCOUNT',      icon: User },
    orders:     { subtitle: 'MY ORDERS',       icon: Package },
    wishlist:   { subtitle: 'WISHLIST',        icon: Heart },
    checkout:   { subtitle: 'SECURE CHECKOUT', icon: Lock },
    product:    { subtitle: '',                icon: null },
};

function getVariant(pathname: string): Variant {
    if (pathname.includes('/categories'))      return 'categories';
    if (pathname.includes('/search'))          return 'search';
    if (pathname.includes('/cart'))            return 'cart';
    if (pathname.includes('/profile'))         return 'profile';
    if (pathname.includes('/orders'))          return 'orders';
    if (pathname.includes('/wishlist'))        return 'wishlist';
    if (pathname.includes('/checkout'))        return 'checkout';
    if (pathname.includes('/product/'))        return 'product';
    return 'home';
}

export const Header = () => {
    const pathname = usePathname();
    const { itemCount } = useCart();
    const { user } = useAuth();
    const { q } = useLocalSearchParams();
    const [query, setQuery] = useState((q as string) || '');
    const { theme, toggleTheme } = useTheme();

    const variant = getVariant(pathname);
    const palette = PALETTES[variant];
    const meta    = PAGE_META[variant];
    const isRoot  = pathname === '/' || pathname === '/(tabs)' || pathname === '';
    const showBack = !isRoot && variant !== 'home';

    // shimmer for gold DWENS text
    const shimmer = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(shimmer, { toValue: 1, duration: 2400, useNativeDriver: true }),
                Animated.timing(shimmer, { toValue: 0, duration: 2400, useNativeDriver: true }),
            ])
        ).start();
    }, []);
    const titleOpacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] });

    const handleSearch = () => {
        if (query.trim()) router.push({ pathname: '/(tabs)/search', params: { q: query } });
    };

    const accentColor = palette.accent;
    const dimColor    = palette.dimAccent;

    // ── Brand band ───────────────────────────────────────────────────────────
    const BrandBand = (
        <View style={{ backgroundColor: palette.bg }}>
            <SafeAreaView edges={['top']}>
                <View style={styles.bandRow}>

                    {/* Back button */}
                    {showBack && (
                        <Pressable onPress={() => router.back()} style={styles.backBtn}>
                            <Icon as={ArrowLeft} size="xl" color={accentColor} style={{ width: 24, height: 24 }} />
                        </Pressable>
                    )}

                    {/* Left accent */}
                    <View style={styles.accentWrap}>
                        <View style={[styles.accentLine, { backgroundColor: dimColor }]} />
                        <View style={[styles.diamond, { borderColor: accentColor }]} />
                    </View>

                    {/* Title block */}
                    <View style={styles.titleBlock}>
                        <Pressable onPress={() => router.push('/(tabs)')} hitSlop={8}>
                            <Animated.Text style={[
                                styles.brandTitle,
                                { color: accentColor, opacity: titleOpacity,
                                  textShadowColor: `${accentColor}99` }
                            ]}>
                                DWENS
                            </Animated.Text>
                        </Pressable>

                        {meta.subtitle ? (
                            <View style={styles.subtitleRow}>
                                {meta.icon && (
                                    <Icon
                                        as={meta.icon}
                                        size="xs"
                                        style={{ color: accentColor, width: 11, height: 11, marginRight: 4 }}
                                    />
                                )}
                                <Text style={[styles.subtitle, { color: accentColor }]}>
                                    {meta.subtitle}
                                </Text>
                                {/* Cart badge */}
                                {variant === 'cart' && itemCount > 0 && (
                                    <View style={[styles.badge, { backgroundColor: accentColor }]}>
                                        <Text style={styles.badgeText}>{itemCount}</Text>
                                    </View>
                                )}
                                {/* Profile greeting */}
                                {variant === 'profile' && user?.name && (
                                    <Text style={[styles.greeting, { color: accentColor }]}>
                                        {' '}· {user.name.split(' ')[0]}
                                    </Text>
                                )}
                            </View>
                        ) : null}
                    </View>

                    {/* Right accent */}
                    <View style={styles.accentWrap}>
                        <View style={[styles.diamond, { borderColor: accentColor }]} />
                        <View style={[styles.accentLine, { backgroundColor: dimColor }]} />
                    </View>

                    {/* Theme toggle */}
                    <Pressable onPress={toggleTheme} hitSlop={8} style={styles.themeBtn}>
                        {theme === 'dark'
                            ? <Sun size={15} color={accentColor} />
                            : <Moon size={15} color={accentColor} />
                        }
                    </Pressable>
                </View>

                {/* Separator */}
                <View style={[styles.separator, { backgroundColor: dimColor }]} />
            </SafeAreaView>
        </View>
    );

    // ── Search band (home + search pages only) ───────────────────────────────
    const SearchBand = palette.searchBg ? (
        <View style={[styles.searchBand, { backgroundColor: palette.searchBg }]}>
            <View style={styles.searchRow}>
                {/* Home: no back; search page: back already in brand band */}
                <Input style={styles.searchInput}>
                    <InputSlot className="ps-3">
                        <InputIcon as={Search} className="text-gray-500" />
                    </InputSlot>
                    <InputField
                        placeholder={variant === 'search' ? 'Search DWENS…' : 'Search or ask a question'}
                        className="text-black"
                        value={query}
                        onChangeText={setQuery}
                        onSubmitEditing={handleSearch}
                        returnKeyType="search"
                    />
                    <InputSlot className="pe-3">
                        <Pressable onPress={() => showAlert('Find it with an image')}>
                            <InputIcon as={Camera} className="text-gray-500" />
                        </Pressable>
                    </InputSlot>
                </Input>
            </View>
        </View>
    ) : null;

    return (
        <View>
            {BrandBand}
            {SearchBand}
        </View>
    );
};

const styles = StyleSheet.create({
    bandRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 11,
        paddingHorizontal: 14,
        gap: 6,
    },
    backBtn: {
        padding: 2,
        marginRight: 2,
    },
    accentWrap: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    accentLine: {
        flex: 1,
        height: StyleSheet.hairlineWidth * 2,
    },
    diamond: {
        width: 5,
        height: 5,
        borderWidth: 1,
        transform: [{ rotate: '45deg' }],
        marginHorizontal: 5,
    },
    titleBlock: {
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    brandTitle: {
        fontSize: 24,
        fontWeight: '900',
        letterSpacing: 9,
        fontFamily: Platform.select({
            ios: 'Georgia',
            android: 'serif',
            web: 'Cinzel, Georgia, serif',
            default: 'serif',
        }),
        textShadowOffset: { width: 0, height: 0 },
        textShadowRadius: 12,
        marginLeft: 9,
    },
    subtitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    subtitle: {
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 3,
    },
    badge: {
        borderRadius: 999,
        minWidth: 16,
        height: 16,
        paddingHorizontal: 4,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 5,
    },
    badgeText: {
        color: '#000',
        fontSize: 9,
        fontWeight: '800',
    },
    greeting: {
        fontSize: 9,
        fontWeight: '600',
        letterSpacing: 1,
    },
    separator: {
        height: 1,
    },
    searchBand: {
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    searchInput: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 999,
        height: 44,
    },
    themeBtn: {
        padding: 4,
        marginLeft: 2,
    },
});
