import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useThemeColors } from '../context/ThemeContext';

const SkeletonBox = ({ style, boneColor }: { style: any; boneColor: string }) => {
    const opacity = useRef(new Animated.Value(0.4)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
                Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
            ])
        ).start();
    }, [opacity]);

    return <Animated.View style={[styles.bone, style, { opacity, backgroundColor: boneColor }]} />;
};

export const ProductSkeleton = () => {
    const tc = useThemeColors();
    const boneColor = tc.border;
    return (
        <View style={[styles.card, { backgroundColor: tc.card }]}>
            <SkeletonBox style={styles.image} boneColor={boneColor} />
            <View style={styles.body}>
                <SkeletonBox style={styles.lineShort} boneColor={boneColor} />
                <SkeletonBox style={styles.lineLong} boneColor={boneColor} />
                <SkeletonBox style={styles.linePrice} boneColor={boneColor} />
            </View>
        </View>
    );
};

export const ProductSkeletonGrid = ({ count = 6 }: { count?: number }) => (
    <View style={styles.grid}>
        {Array.from({ length: count }).map((_, i) => (
            <View key={i} style={styles.gridItem}>
                <ProductSkeleton />
            </View>
        ))}
    </View>
);

const styles = StyleSheet.create({
    grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8 },
    gridItem: { width: '50%', padding: 4 },
    card: { borderRadius: 8, overflow: 'hidden' },
    image: { width: '100%', height: 160, borderRadius: 0 },
    body: { padding: 10, gap: 6 },
    bone: { borderRadius: 4 },
    lineShort: { height: 10, width: '55%' },
    lineLong: { height: 10, width: '80%' },
    linePrice: { height: 14, width: '40%', marginTop: 4 },
});
