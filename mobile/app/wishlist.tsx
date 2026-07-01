import React, { useEffect, useState } from 'react';
import { ScrollView, View, StyleSheet } from 'react-native';
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { Heading } from "@/components/ui/heading";
import { Spinner } from "@/components/ui/spinner";
import { Header, ProductCard, EmptyState, BackBar } from '../components';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { productAPI } from '../services/api';
import { Product } from '../types';
import { useResponsive } from '../hooks/use-responsive';
import { router } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { Button, ButtonText } from '@/components/ui/button';

export default function WishlistScreen() {
    const { wishlist } = useWishlist();
    const { isAuthenticated } = useAuth();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const { columns } = useResponsive();
    const cardWidth = `${(100 / columns).toFixed(2)}%` as any;

    useEffect(() => {
        if (!isAuthenticated) {
            setLoading(false);
            return;
        }
        const load = async () => {
            setLoading(true);
            try {
                const results = await Promise.all(
                    wishlist.map(id =>
                        productAPI.getById(id).then(r => r.data).catch(() => null)
                    )
                );
                setProducts(results.filter(Boolean) as Product[]);
            } catch (err) {
                console.error('Error loading wishlist products:', err);
            } finally {
                setLoading(false);
            }
        };
        if (wishlist.length > 0) {
            load();
        } else {
            setProducts([]);
            setLoading(false);
        }
    }, [wishlist, isAuthenticated]);

    if (!isAuthenticated) {
        return (
            <Box className="flex-1 bg-white dark:bg-zinc-950">
                <Header />
                <BackBar title="Wish List" />
                <EmptyState
                    icon={Heart}
                    title="Sign in to view your Wish List"
                    message="Save items you love and access them from any device"
                    actionLabel="Sign In"
                    onAction={() => router.push('/(auth)/login')}
                />
            </Box>
        );
    }

    return (
        <Box className="flex-1 bg-gray-100 dark:bg-zinc-950">
            <Header />
            <BackBar title="Wish List" />
            <ScrollView>
                <Box className="p-4">
                    <Heading className="text-xl mb-4 dark:text-gray-100">
                        Your Wish List {products.length > 0 && `(${products.length})`}
                    </Heading>

                    {loading ? (
                        <Box className="py-16 items-center">
                            <Spinner size="large" />
                        </Box>
                    ) : products.length === 0 ? (
                        <EmptyState
                            icon={Heart}
                            title="Your Wish List is empty"
                            message="Browse products and tap the heart icon to save items here"
                        />
                    ) : (
                        <View style={styles.grid}>
                            {products.map(product => (
                                <View key={product.id} style={{ width: cardWidth }}>
                                    <ProductCard product={product} />
                                </View>
                            ))}
                        </View>
                    )}
                </Box>
            </ScrollView>
        </Box>
    );
}

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
});
