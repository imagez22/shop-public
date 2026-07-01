import React, { useEffect, useState } from 'react';
import { ScrollView, Linking, Platform } from 'react-native';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { VStack } from '@/components/ui/vstack';
import { Button, ButtonText } from '@/components/ui/button';
import { HStack } from '@/components/ui/hstack';
import { Header, CartItem, EmptyState } from '../../components';
import { useCart } from '../../context/CartContext';
import { ShoppingCart } from 'lucide-react-native';
import { router } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '@/utils';
import { db } from '../../firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';

const FALLBACK_WHATSAPP = '233246880607';

export default function CartScreen() {
    const { items, totalAmount, itemCount } = useCart();
    const { isAuthenticated } = useAuth();
    const [whatsappNumber, setWhatsappNumber] = useState(FALLBACK_WHATSAPP);

    // Load WhatsApp number from Firestore settings so it can be changed from admin without a code deploy
    useEffect(() => {
        getDoc(doc(db, 'settings', 'store'))
            .then(snap => {
                const num = snap.data()?.whatsapp as string | undefined;
                if (num) setWhatsappNumber(num.replace(/[^0-9]/g, ''));
            })
            .catch(() => {}); // silently fall back to hardcoded value
    }, []);

    const openWhatsApp = (message: string) => {
        const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
        if (Platform.OS === 'web') {
            window.open(url, '_blank');
        } else {
            Linking.openURL(url);
        }
    };

    const handleWhatsAppOrder = () => {
        const itemLines = items.map(item =>
            `• ${item.product?.name ?? 'Product'} x${item.quantity} — ${formatCurrency((item.product?.price ?? 0) * item.quantity)}`
        ).join('\n');
        openWhatsApp(
            `🛍️ *New Order — DWENS Shop*\n\n*Items:*\n${itemLines}\n\n*Total: ${formatCurrency(totalAmount)}*\n\nPlease confirm my order. Thank you!`
        );
    };

    const handleContactSupport = () => {
        openWhatsApp('Hi, I need help with my order on DWENS Shop');
    };

    if (items.length === 0) {
        return (
            <Box className="flex-1 bg-white dark:bg-zinc-950">
                <Header />
                <EmptyState
                    icon={ShoppingCart}
                    title="Your DWENS Cart is empty"
                    message={isAuthenticated ? "Shop today's deals" : "Sign in to sync your cart"}
                    actionLabel={!isAuthenticated ? "Sign In" : undefined}
                    onAction={!isAuthenticated ? () => router.push('/(auth)/login?redirect=checkout') : undefined}
                />
            </Box>
        );
    }

    return (
        <Box className="flex-1 bg-gray-100 dark:bg-zinc-950">
            <Header />
            <ScrollView>
                <VStack className="gap-2 p-4">
                    <Box className="bg-white dark:bg-zinc-900 p-4 rounded-md">
                        <HStack className="justify-between items-center mb-3">
                            <Text className="text-lg dark:text-gray-100">Subtotal ({itemCount} items):</Text>
                            <Text className="text-xl font-bold dark:text-yellow-400">{formatCurrency(totalAmount)}</Text>
                        </HStack>

                        {isAuthenticated ? (
                            <Button className="bg-yellow-400 mb-2" onPress={() => router.push('/checkout')} size="lg">
                                <ButtonText className="text-black font-bold">Proceed to Checkout</ButtonText>
                            </Button>
                        ) : (
                            <Button className="bg-yellow-400 mb-2" onPress={() => router.push('/(auth)/login?redirect=checkout')} size="lg">
                                <ButtonText className="text-black font-bold">Sign In to Checkout</ButtonText>
                            </Button>
                        )}

                        <Button className="mb-2" style={{ backgroundColor: '#25D366' }} onPress={handleWhatsAppOrder} size="lg">
                            <HStack className="items-center gap-2">
                                <Text style={{ fontSize: 18 }}>💬</Text>
                                <ButtonText className="text-white font-bold">Order via WhatsApp</ButtonText>
                            </HStack>
                        </Button>

                        <Button variant="outline" className="border-gray-300" onPress={handleContactSupport} size="sm">
                            <HStack className="items-center gap-2">
                                <Text style={{ fontSize: 14 }}>📞</Text>
                                <ButtonText className="text-gray-600 text-xs">Need help? Chat with us</ButtonText>
                            </HStack>
                        </Button>
                    </Box>

                    <VStack className="gap-1">
                        {items.map((item) => (
                            <CartItem key={item.productId} item={item} />
                        ))}
                    </VStack>
                </VStack>
            </ScrollView>
        </Box>
    );
}
