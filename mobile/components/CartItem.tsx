import React from 'react';
import { View } from 'react-native';
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { Image } from "@/components/ui/image";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";
import { Button, ButtonText } from "@/components/ui/button";
import { Pressable } from "@/components/ui/pressable";
import { Icon } from "@/components/ui/icon";
import { Minus, Plus } from 'lucide-react-native';
import { CartItem as CartItemType } from '../types';
import { useCart, CartVariantOptions } from '../context/CartContext';
import { useThemeColors } from '../context/ThemeContext';
import { formatCurrency } from '@/utils';

interface CartItemProps {
    item: CartItemType;
}

export const CartItem = ({ item }: CartItemProps) => {
    const { updateQuantity, removeFromCart } = useCart();
    const tc = useThemeColors();
    const { product, quantity, selectedSize, selectedColor, selectedVariant } = item;

    if (!product) return null;

    const opts: CartVariantOptions = { selectedSize, selectedColor, selectedVariant };
    const unitPrice = selectedVariant?.price ?? product.price;

    const variantTags = [
        selectedVariant && selectedVariant.label,
        selectedSize && `Size: ${selectedSize}`,
        selectedColor && `Color: ${selectedColor}`,
    ].filter(Boolean);

    return (
        <Box className="bg-white dark:bg-zinc-900 p-4 mb-2 rounded-md">
            <HStack className="gap-4">
                <Image
                    source={{ uri: product.images[0] }}
                    alt={product.name}
                    className="h-20 w-20 rounded-sm"
                    resizeMode="contain"
                />

                <VStack className="flex-1 justify-between">
                    <VStack>
                        <Text numberOfLines={2} className="text-sm font-medium dark:text-gray-100">{product.name}</Text>
                        {variantTags.length > 0 && (
                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
                                {variantTags.map((tag, i) => (
                                    <View key={i} style={{ backgroundColor: tc.imageBg, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 }}>
                                        <Text className="text-xs text-gray-600 dark:text-gray-400">{tag}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                        <Text className="font-bold text-md mt-1 dark:text-yellow-400">{formatCurrency(unitPrice)}</Text>
                        {product.inStock ? (
                            <Text className="text-xs text-green-600">In Stock</Text>
                        ) : (
                            <Text className="text-xs text-red-600">Out of Stock</Text>
                        )}
                    </VStack>

                    <HStack className="justify-between items-center mt-2">
                        <HStack className="items-center bg-gray-100 dark:bg-zinc-800 rounded-md">
                            <Pressable
                                className={`p-2 ${quantity <= 1 ? 'opacity-50' : ''}`}
                                onPress={() => updateQuantity(product.id, quantity - 1, opts)}
                                disabled={quantity <= 1}
                            >
                                <Icon as={Minus} className="w-4 h-4 dark:text-gray-300" />
                            </Pressable>
                            <Text className="px-2 font-medium dark:text-gray-100">{quantity}</Text>
                            <Pressable
                                className="p-2"
                                onPress={() => updateQuantity(product.id, quantity + 1, opts)}
                            >
                                <Icon as={Plus} className="w-4 h-4 dark:text-gray-300" />
                            </Pressable>
                        </HStack>

                        <Button
                            variant="link"
                            size="sm"
                            onPress={() => removeFromCart(product.id, opts)}
                        >
                            <ButtonText className="text-red-500">Delete</ButtonText>
                        </Button>
                    </HStack>
                </VStack>
            </HStack>
        </Box>
    );
};
