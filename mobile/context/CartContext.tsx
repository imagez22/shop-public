import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem, Product } from '../types';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';

const CART_STORAGE_KEY = '@cart_items';

export type CartVariantOptions = {
    selectedSize?: string;
    selectedColor?: string;
    selectedVariant?: { label: string; price: number };
};

function cartItemKey(productId: string, opts?: CartVariantOptions): string {
    return `${productId}|${opts?.selectedVariant?.label ?? ''}|${opts?.selectedSize ?? ''}|${opts?.selectedColor ?? ''}`;
}

interface CartContextType {
    items: CartItem[];
    totalAmount: number;
    itemCount: number;
    addToCart: (product: Product, quantity?: number, opts?: CartVariantOptions) => Promise<void>;
    removeFromCart: (productId: string, opts?: CartVariantOptions) => Promise<void>;
    updateQuantity: (productId: string, quantity: number, opts?: CartVariantOptions) => Promise<void>;
    clearCart: () => Promise<void>;
    isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAuth();
    const [items, setItems] = useState<CartItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [cartId, setCartId] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            fetchCart();
        } else {
            loadLocalCart();
            setCartId(null);
        }
    }, [user]);

    // Load cart from AsyncStorage for unauthenticated users
    const loadLocalCart = async () => {
        try {
            const storedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);
            if (storedCart) {
                const parsedCart = JSON.parse(storedCart);
                setItems(parsedCart);
            } else {
                setItems([]);
            }
        } catch (error) {
            console.error('Error loading local cart:', error);
            setItems([]);
        }
    };

    // Save cart to AsyncStorage for unauthenticated users
    const saveLocalCart = async (cartItems: CartItem[]) => {
        try {
            await AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
        } catch (error) {
            console.error('Error saving local cart:', error);
        }
    };

    // Sync local cart to backend after login
    const syncLocalCartToBackend = async (backendCartId: string) => {
        try {
            const storedCart = await AsyncStorage.getItem(CART_STORAGE_KEY);
            if (storedCart) {
                const localItems: CartItem[] = JSON.parse(storedCart);
                if (localItems.length > 0) {
                    // One-pass sum for the sync payload
                    let syncTotal = 0;
                    for (const item of localItems) syncTotal += (item.product?.price ?? 0) * item.quantity;

                    await cartAPI.updateCart(backendCartId, { items: localItems, totalAmount: syncTotal });
                    setItems(localItems);

                    // Clear local storage after successful sync
                    await AsyncStorage.removeItem(CART_STORAGE_KEY);
                }
            }
        } catch (error) {
            console.error('Error syncing local cart to backend:', error);
        }
    };

    const fetchCart = async () => {
        if (!user) return;
        setIsLoading(true);
        const firebaseUid = user.firebaseUserId || user.id;
        try {
            const response = await cartAPI.getCart(firebaseUid);
            const carts = response.data;
            if (carts.length > 0) {
                const cart = carts[0];
                const localCartStr = await AsyncStorage.getItem(CART_STORAGE_KEY);
                const localItems: CartItem[] = localCartStr ? JSON.parse(localCartStr) : [];
                if (cart.items.length === 0) {
                    setCartId(cart.id);
                    await syncLocalCartToBackend(cart.id);
                } else if (localItems.length > 0) {
                    // Merge: add local-only items into the remote cart, sum quantities for duplicates
                    const merged = [...cart.items];
                    for (const li of localItems) {
                        const idx = merged.findIndex(i => i.productId === li.productId);
                        if (idx >= 0) {
                            merged[idx] = { ...merged[idx], quantity: merged[idx].quantity + li.quantity };
                        } else {
                            merged.push(li);
                        }
                    }
                    let syncTotal = 0;
                    for (const item of merged) syncTotal += (item.product?.price ?? 0) * item.quantity;
                    await cartAPI.updateCart(cart.id, { items: merged, totalAmount: syncTotal });
                    setItems(merged);
                    setCartId(cart.id);
                    await AsyncStorage.removeItem(CART_STORAGE_KEY);
                } else {
                    setItems(cart.items);
                    setCartId(cart.id);
                    await AsyncStorage.removeItem(CART_STORAGE_KEY);
                }
            } else {
                // Create a new cart for the user
                const newCart = { userId: user.id, firebaseUserId: firebaseUid, items: [], totalAmount: 0 };
                const createResponse = await cartAPI.addToCart(newCart);
                setCartId(createResponse.data.id);
                await syncLocalCartToBackend(createResponse.data.id);
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const syncCart = async (newItems: CartItem[]) => {
        if (!user) {
            // Save to local storage for unauthenticated users
            await saveLocalCart(newItems);
            return;
        }

        if (!cartId) return;

        // Inline total for the Firestore write — computed once per mutation,
        // not stored in state (the useMemo in the provider handles the reactive total).
        let syncTotal = 0;
        for (const item of newItems) syncTotal += (item.product?.price ?? 0) * item.quantity;

        try {
            await cartAPI.updateCart(cartId, { items: newItems, totalAmount: syncTotal });
        } catch (error) {
            console.error('Error syncing cart:', error);
        }
    };

    const addToCart = async (product: Product, quantity = 1, opts?: CartVariantOptions) => {
        const key = cartItemKey(product.id, opts);
        const existingItemIndex = items.findIndex(item => cartItemKey(item.productId, item) === key);
        let newItems = [...items];

        if (existingItemIndex >= 0) {
            newItems[existingItemIndex] = { ...newItems[existingItemIndex], quantity: newItems[existingItemIndex].quantity + quantity };
        } else {
            newItems.push({
                productId: product.id,
                quantity,
                product,
                ...(opts?.selectedSize ? { selectedSize: opts.selectedSize } : {}),
                ...(opts?.selectedColor ? { selectedColor: opts.selectedColor } : {}),
                ...(opts?.selectedVariant ? { selectedVariant: opts.selectedVariant } : {}),
            });
        }

        setItems(newItems);
        await syncCart(newItems);
    };

    const removeFromCart = async (productId: string, opts?: CartVariantOptions) => {
        const key = cartItemKey(productId, opts);
        const newItems = opts
            ? items.filter(item => cartItemKey(item.productId, item) !== key)
            : items.filter(item => item.productId !== productId);
        setItems(newItems);
        await syncCart(newItems);
    };

    const updateQuantity = async (productId: string, quantity: number, opts?: CartVariantOptions) => {
        if (quantity <= 0) {
            await removeFromCart(productId, opts);
            return;
        }
        const key = cartItemKey(productId, opts);
        const newItems = items.map(item =>
            (opts ? cartItemKey(item.productId, item) === key : item.productId === productId)
                ? { ...item, quantity }
                : item
        );
        setItems(newItems);
        await syncCart(newItems);
    };

    const clearCart = async () => {
        setItems([]);
        await syncCart([]);
    };

    // Single O(n) pass instead of two separate reduce() calls.
    // useMemo ensures this only recomputes when `items` changes, not on every render.
    const { totalAmount, itemCount } = useMemo(() => {
        let total = 0;
        let count = 0;
        for (const item of items) {
            count += item.quantity;
            const unitPrice = item.selectedVariant?.price ?? item.product?.price ?? 0;
            total += unitPrice * item.quantity;
        }
        return { totalAmount: total, itemCount: count };
    }, [items]);

    return (
        <CartContext.Provider value={{
            items,
            totalAmount,
            itemCount,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            isLoading
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
