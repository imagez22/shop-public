import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, View, Pressable, Dimensions, StyleSheet, Linking } from 'react-native';
import { Image as RNImage } from 'react-native';
import { Banner } from '../types';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

interface BannerCarouselProps {
    banners: Banner[];
}

export const BannerCarousel = ({ banners }: BannerCarouselProps) => {
    const scrollRef = useRef<ScrollView>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const indexRef = useRef(0);

    useEffect(() => {
        if (banners.length < 2) return;
        const timer = setInterval(() => {
            indexRef.current = (indexRef.current + 1) % banners.length;
            setActiveIndex(indexRef.current);
            scrollRef.current?.scrollTo({ x: width * indexRef.current, animated: true });
        }, 3000);
        return () => clearInterval(timer);
    }, [banners.length]);

    const resolveLink = (link: string): string => {
        if (!link) return '';
        // Remap Firestore legacy paths to real Expo Router paths
        const categoryMatch = link.match(/^\/category(?:\/(.+))?$/);
        if (categoryMatch) {
            const id = categoryMatch[1];
            return id ? `/(tabs)/search?categoryId=${id}` : '/(tabs)/categories';
        }
        const productMatch = link.match(/^\/product(?:\/(.+))?$/);
        if (productMatch) {
            const id = productMatch[1];
            return id ? `/(tabs)/product/${id}` : '/(tabs)/';
        }
        if (link.match(/^\/search/)) return `/(tabs)/search${link.slice(7)}`;
        if (link === '/cart') return '/(tabs)/cart';
        if (link === '/') return '/(tabs)/';
        return link;
    };

    const handlePress = (link: string) => {
        if (!link) return;
        const resolved = resolveLink(link);
        if (!resolved) return;
        if (resolved.startsWith('http')) {
            Linking.openURL(resolved);
        } else {
            router.push(resolved as any);
        }
    };

    if (banners.length === 0) return null;

    return (
        <View style={styles.wrapper}>
            <ScrollView
                ref={scrollRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={e => {
                    const idx = Math.round(e.nativeEvent.contentOffset.x / width);
                    indexRef.current = idx;
                    setActiveIndex(idx);
                }}
            >
                {banners.map(banner => (
                    <Pressable
                        key={banner.id}
                        onPress={() => handlePress(banner.link)}
                        style={{ width, height: 200 }}
                    >
                        <RNImage
                            source={{ uri: banner.image }}
                            style={styles.image}
                            resizeMode="cover"
                        />
                    </Pressable>
                ))}
            </ScrollView>

            {banners.length > 1 && (
                <View style={styles.dots}>
                    {banners.map((_, i) => (
                        <View key={i} style={i === activeIndex ? [styles.dot, styles.dotActive] : styles.dot} />
                    ))}
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: { position: 'relative' },
    image: { width: '100%', height: 200 },
    dots: {
        position: 'absolute', bottom: 8, left: 0, right: 0,
        flexDirection: 'row', justifyContent: 'center', gap: 6,
    },
    dot: { width: 7, height: 7, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.5)' },
    dotActive: { width: 18, backgroundColor: '#fff' },
});
