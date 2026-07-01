import React, { createContext, useState, useContext, useEffect, useRef, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { wishlistAPI } from '../services/api';

interface WishlistContextType {
    wishlist: string[];
    isInWishlist: (productId: string) => boolean;
    toggleWishlist: (productId: string) => Promise<void>;
    isLoading: boolean;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAuth();

    const [wishlistSet, setWishlistSet] = useState<Set<string>>(new Set());
    const [wishlistArr, setWishlistArr] = useState<string[]>([]);
    const [wishlistId, setWishlistId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    // Queue a product toggle that arrived before wishlistId was ready
    const pendingToggle = useRef<string | null>(null);

    const applyWishlist = (ids: string[]) => {
        setWishlistArr(ids);
        setWishlistSet(new Set(ids));
    };

    useEffect(() => {
        if (user) {
            fetchWishlist();
        } else {
            applyWishlist([]);
            setWishlistId(null);
            setIsLoading(false);
        }
    }, [user]);

    const fetchWishlist = async () => {
        if (!user) return;
        setIsLoading(true);
        // Always use the Firebase Auth UID — it's what the Firestore security rule
        // checks (resource.data.firebaseUserId == request.auth.uid). For new users
        // id == firebaseUserId; for legacy users only firebaseUserId is the real UID.
        const firebaseUid = user.firebaseUserId || user.id;
        try {
            const res = await wishlistAPI.getByUser(firebaseUid);
            const wishlists = res.data;
            let resolvedId: string;
            let resolvedProducts: string[];

            if (wishlists.length > 0) {
                resolvedId = wishlists[0].id;
                resolvedProducts = wishlists[0].products ?? [];
            } else {
                const createRes = await wishlistAPI.create({
                    userId: user.id,
                    firebaseUserId: firebaseUid,
                    products: [],
                });
                resolvedId = createRes.data.id;
                resolvedProducts = [];
            }

            // Replay tap that arrived while loading (pendingToggle = tapped before wishlistId was ready)
            const taps = [pendingToggle.current, await AsyncStorage.getItem('@wishlist_intent')]
                .filter(Boolean) as string[];
            pendingToggle.current = null;
            await AsyncStorage.removeItem('@wishlist_intent');
            for (const pid of taps) {
                const alreadyIn = resolvedProducts.includes(pid);
                resolvedProducts = alreadyIn
                    ? resolvedProducts.filter(id => id !== pid)
                    : [...resolvedProducts, pid];
            }
            if (taps.length > 0) {
                await wishlistAPI.update(resolvedId, { products: resolvedProducts });
            }

            applyWishlist(resolvedProducts);
            setWishlistId(resolvedId);
        } catch (error) {
            console.error('Error fetching wishlist:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleWishlist = useCallback(async (productId: string) => {
        if (!user) return; // caller should redirect to login before calling this

        // Wishlist not ready yet — queue the tap and it will be replayed after fetch
        if (!wishlistId) {
            pendingToggle.current = productId;
            return;
        }

        const alreadyIn = wishlistSet.has(productId);
        const prevArr = wishlistArr;
        const newArr = alreadyIn
            ? wishlistArr.filter(id => id !== productId)
            : [...wishlistArr, productId];

        applyWishlist(newArr); // optimistic
        try {
            await wishlistAPI.update(wishlistId, { products: newArr });
        } catch (error) {
            console.error('Error updating wishlist:', error);
            applyWishlist(prevArr); // revert
        }
    }, [user, wishlistId, wishlistSet, wishlistArr]);

    const isInWishlist = useCallback(
        (productId: string) => wishlistSet.has(productId),
        [wishlistSet],
    );

    return (
        <WishlistContext.Provider value={{ wishlist: wishlistArr, isInWishlist, toggleWishlist, isLoading }}>
            {children}
        </WishlistContext.Provider>
    );
};

export const useWishlist = () => {
    const context = useContext(WishlistContext);
    if (!context) {
        throw new Error('useWishlist must be used within a WishlistProvider');
    }
    return context;
};
