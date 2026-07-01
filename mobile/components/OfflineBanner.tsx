import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

export function OfflineBanner() {
    const [isOffline, setIsOffline] = useState(false);
    const slideAnim = useState(new Animated.Value(-40))[0];

    useEffect(() => {
        const unsub = NetInfo.addEventListener(state => {
            const offline = !(state.isConnected && state.isInternetReachable !== false);
            setIsOffline(offline);
            Animated.spring(slideAnim, {
                toValue: offline ? 0 : -40,
                useNativeDriver: true,
                tension: 80,
                friction: 10,
            }).start();
        });
        return () => unsub();
    }, []);

    if (!isOffline) return null;

    return (
        <Animated.View style={[styles.banner, { transform: [{ translateY: slideAnim }] }]}>
            <Text style={styles.text}>📡  No internet connection</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    banner: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        backgroundColor: '#dc2626',
        paddingVertical: 8,
        alignItems: 'center',
    },
    text: { color: '#fff', fontSize: 13, fontWeight: '600' },
});
